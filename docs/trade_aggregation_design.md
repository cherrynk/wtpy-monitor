# C++17 高性能多线程成交聚合系统 — 模块划分与设计

## 目标

- **百万级并发**：每秒百万级成交写入与聚合
- **低延迟**：写入路径无全局锁、尽量无阻塞
- **避免锁竞争**：锁无关（lock-free）或分片隔离

## 核心思路

1. **按 key 分片**：按合约/品种等分片，每片独立聚合，天然隔离写竞争。
2. **每片单写或 lock-free**：每分片单线程写，或使用无锁队列 + 单消费者聚合。
3. **批量提交**：网络/IO 层批量收包，再按分片派发，减少原子操作与缓存失效。
4. **读多写少用原子/无锁**：聚合结果用原子或 RCU 风格发布，查询无锁。

---

## 模块划分

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Trade Aggregation System                         │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Ingress    │  │  Dispatcher  │  │  Aggregator  │  │   Query /    │  │
│  │   Module     │──│   Module     │──│   Module     │  │   Snapshot   │  │
│  │ (IO/Decode)  │  │ (Shard Key)  │  │ (Per-Shard)  │  │   Module     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                   │                  │                  │       │
│         ▼                   ▼                  ▼                  ▼       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Mem Pool / │  │  Shard Map    │  │  Per-Shard   │  │  Atomic      │  │
│  │  Allocator  │  │  (Concurrent) │  │  Structures │  │  Snapshot    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1. Ingress Module（接入层）

- **职责**：网络/总线接收原始成交、解码、批量放入内部队列。
- **并发**：多线程收包可做，但写入下一阶段宜用**每线程一个 SPSC 队列**，避免锁。
- **输出**：`Trade` 结构体流，带 `instrument_id`、`price`、`qty`、`side`、`timestamp` 等。

### 2. Dispatcher Module（分片派发）

- **职责**：根据 `instrument_id`（或 品种+合约）计算 `shard_id = hash(instrument_id) % N`，将 `Trade` 投递到对应分片的队列。
- **无锁要点**：每个分片一个 **SPSC** 或 **MPMC 无锁队列**；若多生产者，用 MPMC lock-free queue（如 boost lockfree 或自实现）。
- **输出**：按 shard 维度的 trade 流，供 Aggregator 消费。

### 3. Aggregator Module（聚合核心）

- **职责**：每个分片 1 个或多个专用线程，从该分片队列取 trade，更新**该分片内**的聚合状态（按合约/品种的成交量、成交额、笔数等）。
- **无锁要点**：
  - **单写**：每分片单线程消费队列并写聚合表，无需加锁。
  - 聚合表为分片内 **map/inline 结构**，或预分配数组按 `instrument_id` 映射。
- **输出**：分片内聚合结果（可周期刷到 Snapshot 或直接更新原子引用）。

### 4. Query / Snapshot Module（查询与快照）

- **职责**：对外提供当前聚合结果查询、按合约/品种汇总、或全量快照。
- **无锁要点**：
  - **双缓冲 / 原子指针**：聚合结果用 `std::atomic<Snapshot*>` 发布，写线程完成新快照后一次 `store`，读端无锁。
  - 或 **RCU 风格**：读多写少时，写端新副本更新后替换指针，旧副本延迟回收。
- **输出**：只读视图，支持高并发读。

### 5. Shard Map（分片路由表）

- **职责**：维护 `shard_id -> queue` 或 `shard_id -> aggregator` 的映射；分片数固定时可用数组，否则用 concurrent map（如分片锁的 map 或 lock-free 结构）。
- **并发**：初始化后以读为主，变更少，可用 `std::shared_mutex` 或原子指针切换配置。

### 6. Mem Pool / Allocator（内存池）

- **职责**：为 `Trade`、队列节点、聚合桶提供 per-thread 或 per-shard 内存池，减少 `malloc` 竞争与碎片。
- **实现**：每线程一个 pool，或每分片一个 pool；C++17 可用 `std::optional`、预分配 vector 复用。

---

## 数据流（无锁路径）

```
[Network] → Ingress (batch) → per-thread queue → Dispatcher (hash → shard)
    → per-shard lock-free queue → Aggregator (single writer) → per-shard state
    → atomic publish → Snapshot (lock-free read)
```

- **写路径**：Ingress → Dispatcher → Shard Queue → Aggregator，无全局 mutex；仅 Dispatcher 多线程投递时可能用 MPMC 无锁队列。
- **读路径**：Query 读 `atomic<Snapshot*>`，无锁。

---

## 关键 C++17 要点

- **无锁队列**：`std::atomic` + 自旋或 wait-free 的 next 指针；或第三方 `boost::lockfree::spsc_queue` / `mpmc_queue`。
- **原子快照**：`std::atomic<std::shared_ptr<Snapshot>>` 或 `atomic<Snapshot*>` + 引用计数/延迟回收。
- **分片数**：建议 2 的幂（如 64、128、256），便于 `hash % N` 用位运算。
- **缓存行**：聚合状态按分片隔离，避免 false sharing（每分片或每线程结构对齐到 cache line）。
- **C++17**：`std::optional`、`std::shared_mutex`（若需）、`std::atomic_ref`（C++20 可替代部分场景）。

---

## 文件/目录建议

```
trade_aggregation/
├── include/
│   ├── ingress.hpp        # 接入与解码
│   ├── dispatcher.hpp     # 分片与投递
│   ├── aggregator.hpp     # 分片内聚合
│   ├── snapshot.hpp       # 快照与查询
│   ├── shard_map.hpp      # 分片路由
│   ├── lockfree_queue.hpp # SPSC/MPMC 无锁队列
│   └── types.hpp          # Trade, AggrResult 等
├── src/
│   ├── ingress.cpp
│   ├── dispatcher.cpp
│   ├── aggregator.cpp
│   ├── snapshot.cpp
│   └── main.cpp           # 线程拉取与组装
├── alloc/
│   └── pool_allocator.hpp # 每线程/每分片内存池
└── CMakeLists.txt
```

以上模块划分可在保持**百万并发、避免锁竞争**的前提下，实现可扩展的成交聚合系统；扩展时主要增加分片数或聚合线程数即可。
