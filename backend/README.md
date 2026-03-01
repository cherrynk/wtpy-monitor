# WtMonSvr 监控服务后端

本目录用于安装并运行 [WonderTrader](https://github.com/wondertrader/wondertrader) 的 **WtMonSvr** 监控服务，作为控制台的 HTTP/WebSocket 后端。

- 官方文档：[WtMonSvr监控服务](https://wtdocs.readthedocs.io/zh/latest/docs/console/wtmonsvr.html)

## 环境要求

- Python 3.7+
- 建议使用虚拟环境：`python -m venv .venv` 后激活

## 安装

```bash
cd backend
pip install -r requirements.txt
```

或直接安装 wtpy：`pip install wtpy`。**注意**：wtpy 依赖平台原生库，官方主要支持 Linux；在 macOS 上可能因缺少 darwin 版 .so/.dylib 而无法启动，建议在 Linux 或 Docker 中运行。

## 运行

```bash
cd backend
python3 run_wtmonsvr.py
```

> **说明**：若在 **macOS** 上运行出现 `dlopen(...libWtMsgQue.so... slice is not valid mach-o file`，是因为当前 PyPI 的 wtpy 自带的是 Linux 原生库（.so），在 macOS 上无法加载。可在 **Linux** 环境（本机双系统/虚拟机、云主机、或 Docker）中运行 WtMonSvr，或使用官方支持的运行环境。

默认监听 **8099** 端口。环境变量（可选）：

| 变量 | 说明 | 默认 |
|------|------|------|
| `WTMONSVR_PORT` | 服务端口 | `8099` |
| `WTMONSVR_DEPLOY_DIR` | 策略组合部署根目录 | `./deploy` |

示例：

```bash
WTMONSVR_PORT=8099 python run_wtmonsvr.py
```

启动后：

- PC 控制台（内置页）：<http://127.0.0.1:8099/console>
- 移动控制台：<http://127.0.0.1:8099/mobile>

## 与本仓库 React 控制台对接

本仓库前端的 `wt-console` 通过环境变量指定后端地址。**本地联调**时：

1. 在项目根目录复制 `wt-console/.env.example` 为 `wt-console/.env`。
2. 将 API 和 WebSocket 改为本机 WtMonSvr 地址，例如：

   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8099
   VITE_WS_URL=ws://127.0.0.1:8099/ws
   ```

3. 先启动 WtMonSvr（本目录 `python run_wtmonsvr.py`），再启动前端：

   ```bash
   cd wt-console && npm run dev
   ```

4. 浏览器访问前端开发地址（如 http://localhost:5173），即可请求本机 8099 上的监控服务。

## 服务组件说明

WtMonSvr 整合了以下组件（见官方文档）：

- **WtMonSvr**：核心入口，提供 HTTP 接口
- **DataMgr**：数据管理，读取交易组合数据
- **WatchDog**：调度管理，自动调度与监控组合运行
- **PushSvr**：推送服务，将日志、交易回报等实时推到 Web 端
- **WtBtMon**（可选）：回测管理
- **EventReceiver**：通过 WtMsgQue 接收组合推送并转发到 Web

## 可选：在线回测

若需启用在线回测，需配置 WtDtServo 并取消 `run_wtmonsvr.py` 中相关注释，详见脚本内说明与官方文档。
