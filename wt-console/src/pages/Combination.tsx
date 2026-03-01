import { useMemo, useState } from 'react'
import type { ScheduleSettingsForm } from '@/types/schedule'
import styles from './Combination.module.css'

type TabKey = 'holdings' | 'risk' | 'trades' | 'rounds' | 'perf'

type Portfolio = {
  id: string
  name: string
  pnl: number
}

type HoldingRow = {
  variety: string
  qty: number
  direction: 'long' | 'short'
  floatingPnl: number
  openTime: string
  openPrice: number
  maxFloatingPnl: number
}

const INITIAL_PORTFOLIOS: Portfolio[] = []

const LOG_LINES: string[] = [
  '[2026.02.27 14:51:48] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:51:18] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:50:48] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:50:18] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:49:48] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:49:18] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:48:48] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:48:18] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:47:48] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
  '[2026.02.27 14:47:18] - info - [RiskControl] Current Balance Ratio: 102.56%, Current UPL: 12745.6',
]

const HOLDINGS: HoldingRow[] = [
  {
    variety: 'CFFEX.IF.HOT',
    qty: 1,
    direction: 'long',
    floatingPnl: 2340.0,
    openTime: '26.02.27 14:45',
    openPrice: 4726.0,
    maxFloatingPnl: 2880.0,
  },
  {
    variety: '沪铝',
    qty: 1,
    direction: 'short',
    floatingPnl: -2340.0,
    openTime: '26.02.27 14:45',
    openPrice: 2340.0,
    maxFloatingPnl: -1280.0,
  },
]

function ScrollableLog({ lines }: { lines: string[] }) {
  return (
    <>
      <div className={styles.logHeader}>滚动日志</div>
      <div className={styles.logList}>
        {lines.map((line, idx) => (
          <div key={idx} className={styles.logItem}>
            {line}
          </div>
        ))}
      </div>
    </>
  )
}

function NumCell({ value }: { value: number }) {
  if (value > 0) return <span className={styles.numPositive}>{value}</span>
  if (value < 0) return <span className={styles.numNegative}>{value}</span>
  return <span className={styles.numZero}>{value}</span>
}

export function Combination() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>(INITIAL_PORTFOLIOS)
  const [activePortfolioId, setActivePortfolioId] = useState(
    INITIAL_PORTFOLIOS[0]?.id ?? '',
  )
  const [activeTab, setActiveTab] = useState<TabKey>('holdings')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [strategyFilter, setStrategyFilter] = useState('pydt_IF')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newId, setNewId] = useState('')
  const [newName, setNewName] = useState('')
  const [newPath, setNewPath] = useState('')
  const [newType, setNewType] = useState<'CTA' | 'HFT' | 'SEL'>('CTA')
  const [dataMode, setDataMode] = useState<'auto' | 'manual'>('manual')
  const [msgAddr, setMsgAddr] = useState('')
  const [env, setEnv] = useState<'prod' | 'test'>('prod')
  const [desc, setDesc] = useState('')
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(
    null,
  )
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [scheduleForm, setScheduleForm] = useState<ScheduleSettingsForm>({
    taskId: '',
    params: 'run.py',
    path: '/home/ubuntu/miniconda3/envs/wtrade/bin/python',
    directory: '/home/ubuntu/wt_trade/run_strategy',
    messageUrl: 'ipc://wtpy/wt_cat_fut.ipc',
    processGuard: true,
    detectionInterval: 3,
    scheduledTask: true,
    weekdays: [true, true, true, true, true, true, false],
    slots: [
      { enabled: true, time: '08:50', action: 'start' },
      { enabled: true, time: '15:45', action: 'stop' },
      { enabled: true, time: '20:50', action: 'start' },
      { enabled: true, time: '03:30', action: 'stop' },
      { enabled: false, time: '00:00', action: 'start' },
      { enabled: false, time: '00:00', action: 'start' },
    ],
  })

  const activePortfolio = useMemo(
    () =>
      portfolios.find((p) => p.id === activePortfolioId) ??
      portfolios[0] ?? { id: '', name: '', pnl: 0 },
    [activePortfolioId, portfolios],
  )

  const totalLots = useMemo(
    () => HOLDINGS.reduce((s, r) => s + Math.abs(r.qty), 0),
    [],
  )
  const totalFloating = useMemo(
    () => HOLDINGS.reduce((s, r) => s + r.floatingPnl, 0),
    [],
  )

  const tabLabel: Record<TabKey, string> = {
    holdings: '持仓明细',
    risk: '组合风控',
    trades: '组合成交',
    rounds: '组合回合',
    perf: '组合绩效',
  }

  return (
    <div className={styles.wrapper}>
      <header className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>组合管理</h2>
      </header>
      <div className={styles.layout}>
        {/* 左侧组合列表 */}
        <section className={styles.portfolioPanel}>
          <div className={styles.portfolioHeader}>
            <span className={styles.portfolioHeaderTitle}>组合列表</span>
            <div className={styles.portfolioHeaderActions}>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => {
                  setShowAddModal(true)
                }}
                title="新增组合"
              >
                +
              </button>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => {
                  // 预留：刷新组合列表
                  // eslint-disable-next-line no-console
                  console.log('refresh portfolios')
                }}
                title="刷新"
              >
                ⟳
              </button>
            </div>
          </div>
          <ul className={styles.portfolioList}>
            {portfolios.map((p) => (
              <li
                key={p.id}
                className={
                  p.id === activePortfolioId
                    ? styles.portfolioItemActive
                    : styles.portfolioItem
                }
              >
                <div
                  className={styles.portfolioMain}
                  onClick={() => setActivePortfolioId(p.id)}
                >
                  <div className={styles.portfolioInfo}>
                    <div className={styles.portfolioIcon} />
                    <div className={styles.portfolioText}>
                      <div className={styles.portfolioName}>{p.name}</div>
                    </div>
                  </div>
                  <div className={styles.portfolioPnl}>
                    {p.pnl.toLocaleString('zh-CN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
                <div className={styles.portfolioActions}>
                  <button
                    type="button"
                    className={styles.startBtn}
                    onClick={() => {
                      // 预留：启动组合
                      // eslint-disable-next-line no-console
                      console.log('start portfolio', p.id)
                    }}
                  >
                    ⏻ 启动
                  </button>
                  <div className={styles.iconGroup}>
                    <button
                      type="button"
                      className={styles.smallIconBtn}
                      title="组合调度设置"
                      onClick={() => {
                        setScheduleForm((f) => ({
                          ...f,
                          taskId: p.name || p.id,
                        }))
                        setShowScheduleModal(true)
                      }}
                    >
                      ⚙
                    </button>
                    <button
                      type="button"
                      className={styles.smallIconBtn}
                      title="修改组合"
                      onClick={() => {
                        setEditingPortfolioId(p.id)
                        setNewId(p.id)
                        setNewName(p.name)
                        setNewPath('')
                        setMsgAddr('')
                        setDesc('')
                        setNewType('CTA')
                        setDataMode('manual')
                        setEnv('prod')
                        setShowAddModal(true)
                      }}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className={styles.smallIconBtn}
                      title="删除组合"
                      onClick={() => {
                        if (
                          window.confirm(
                            `确定要删除组合「${p.name || p.id}」吗？此操作不可恢复。`,
                          )
                        ) {
                          setPortfolios((prev) =>
                            prev.filter((x) => x.id !== p.id),
                          )
                          setActivePortfolioId((current) => {
                            if (current !== p.id) return current
                            const rest = portfolios.filter((x) => x.id !== p.id)
                            return rest[0]?.id ?? ''
                          })
                        }
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 中间滚动日志 */}
        <section className={styles.logPanel}>
          <ScrollableLog lines={LOG_LINES} />
        </section>

        {/* 右侧组合明细 */}
        <section className={styles.rightPanel}>
          <div className={styles.rightHeader}>
            <h3 className={styles.rightTitle}>策略管理</h3>
          </div>
          <div className={styles.tabs} role="tablist">
            {(Object.keys(tabLabel) as TabKey[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                className={activeTab === key ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab(key)}
                aria-selected={activeTab === key}
              >
                {tabLabel[key]}
              </button>
            ))}
          </div>

          {activeTab === 'holdings' ? (
            <>
              <div className={styles.toolbar}>
                <label className={styles.autoRefresh}>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                  />
                  自动刷新
                </label>
                <select
                  className={styles.strategySelect}
                  value={strategyFilter}
                  onChange={(e) => setStrategyFilter(e.target.value)}
                >
                  <option value="pydt_IF">pydt_IF</option>
                  <option value="pydt_IC">pydt_IC</option>
                  <option value="pydt_TA">pydt_TA</option>
                </select>
                <button
                  type="button"
                  className={styles.refreshBtn}
                  onClick={() => {
                    // 预留：接入真实接口时触发刷新
                    void strategyFilter
                  }}
                >
                  <svg
                    className={styles.refreshIcon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M23 4v6h-6" />
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                  </svg>
                  刷新
                </button>
              </div>

              <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>品种</th>
                        <th>数量</th>
                        <th>方向</th>
                        <th>浮盈</th>
                        <th>开仓时间</th>
                        <th>开仓价格</th>
                        <th>最大浮盈</th>
                      </tr>
                    </thead>
                    <tbody>
                      {HOLDINGS.map((row, idx) => (
                        <tr key={idx}>
                          <td>{row.variety}</td>
                          <td>{row.qty}</td>
                          <td>{row.direction === 'long' ? '多' : '空'}</td>
                          <td>
                            <NumCell value={row.floatingPnl} />
                          </td>
                          <td>{row.openTime}</td>
                          <td>{row.openPrice}</td>
                          <td>
                            <NumCell value={row.maxFloatingPnl} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}>本页小计</td>
                        <td>{HOLDINGS.length} 笔</td>
                        <td>
                          <NumCell value={totalFloating} />
                        </td>
                        <td colSpan={3}>共 {totalLots} 手</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                <div className={styles.tableFooter}>
                  <span className={styles.dataRefreshTime}>
                    数据刷新时间：2026.02.27 15:21:00
                  </span>
                  <div className={styles.pagination}>
                    <span className={styles.paginationInfo}>共 2 条</span>
                    <div className={styles.paginationNav}>
                      <button
                        type="button"
                        className={styles.pageBtn}
                        disabled
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className={`${styles.pageBtn} ${styles.pageBtnActive}`}
                      >
                        1
                      </button>
                      <button
                        type="button"
                        className={styles.pageBtn}
                        disabled
                      >
                        ›
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.placeholderCard}>
              {tabLabel[activeTab]}（占位）
            </div>
          )}
        </section>
      </div>
      {showAddModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingPortfolioId ? '修改组合' : '添加组合'}
              </h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setShowAddModal(false)}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合 ID：</label>
                <input
                  className={styles.formInput}
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  placeholder="请输入组合 ID"
                />
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合名称：</label>
                <input
                  className={styles.formInput}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="请输入组合名称"
                />
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合路径：</label>
                <div className={styles.formInputWithBtn}>
                  <input
                    className={styles.formInput}
                    value={newPath}
                    onChange={(e) => setNewPath(e.target.value)}
                    placeholder="请输入组合路径"
                  />
                  <button
                    type="button"
                    className={styles.smallBtn}
                    // 预留：选择本地路径
                    onClick={() => void 0}
                  >
                    📂
                  </button>
                </div>
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合类型：</label>
                <div className={styles.radioGroup}>
                  <label>
                    <input
                      type="radio"
                      checked={newType === 'CTA'}
                      onChange={() => setNewType('CTA')}
                    />
                    CTA 组合
                  </label>
                  <label>
                    <input
                      type="radio"
                      checked={newType === 'HFT'}
                      onChange={() => setNewType('HFT')}
                    />
                    HFT 组合
                  </label>
                  <label>
                    <input
                      type="radio"
                      checked={newType === 'SEL'}
                      onChange={() => setNewType('SEL')}
                    />
                    SEL 组合
                  </label>
                </div>
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>数据模式：</label>
                <div className={styles.radioGroup}>
                  <label>
                    <input
                      type="radio"
                      checked={dataMode === 'auto'}
                      onChange={() => setDataMode('auto')}
                    />
                    自动
                  </label>
                  <label>
                    <input
                      type="radio"
                      checked={dataMode === 'manual'}
                      onChange={() => setDataMode('manual')}
                    />
                    手动
                  </label>
                </div>
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>消息地址：</label>
                <input
                  className={styles.formInput}
                  value={msgAddr}
                  onChange={(e) => setMsgAddr(e.target.value)}
                  placeholder="请输入消息队列的订阅地址"
                />
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合环境：</label>
                <div className={styles.radioGroup}>
                  <label>
                    <input
                      type="radio"
                      checked={env === 'prod'}
                      onChange={() => setEnv('prod')}
                    />
                    生产环境
                  </label>
                  <label>
                    <input
                      type="radio"
                      checked={env === 'test'}
                      onChange={() => setEnv('test')}
                    />
                    回测环境
                  </label>
                </div>
              </div>
              <div className={styles.formRow}>
                <label className={styles.formLabel}>组合介绍：</label>
                <textarea
                  className={`${styles.formInput} ${styles.textarea}`}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  rows={3}
                  placeholder="请输入组合介绍"
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  setShowAddModal(false)
                  setEditingPortfolioId(null)
                }}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  if (!newId || !newName) {
                    // 简单校验：必须有 ID 和名称
                    return
                  }
                  if (editingPortfolioId) {
                    setPortfolios((prev) =>
                      prev.map((p) =>
                        p.id === editingPortfolioId
                          ? { ...p, id: newId, name: newName }
                          : p,
                      ),
                    )
                    setActivePortfolioId(newId)
                  } else {
                    const next: Portfolio = {
                      id: newId,
                      name: newName,
                      pnl: 0,
                    }
                    setPortfolios((prev) => [...prev, next])
                    setActivePortfolioId(newId)
                  }
                  setShowAddModal(false)
                  setNewId('')
                  setNewName('')
                  setNewPath('')
                  setMsgAddr('')
                  setDesc('')
                  setNewType('CTA')
                  setDataMode('manual')
                  setEnv('prod')
                  setEditingPortfolioId(null)
                }}
              >
                提交
              </button>
            </div>
          </div>
        </div>
      )}
      {showScheduleModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.scheduleModal}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>调度设置</h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setShowScheduleModal(false)}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formBlock}>
                <h4 className={styles.formBlockTitle}>任务信息</h4>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>任务ID：</label>
                  <input
                    className={styles.formInput}
                    value={scheduleForm.taskId}
                    onChange={(e) =>
                      setScheduleForm((f) => ({ ...f, taskId: e.target.value }))
                    }
                  />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>启动参数：</label>
                  <input
                    className={styles.formInput}
                    value={scheduleForm.params}
                    onChange={(e) =>
                      setScheduleForm((f) => ({ ...f, params: e.target.value }))
                    }
                  />
                </div>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>执行程序：</label>
                  <div className={styles.formInputWithBtn}>
                    <input
                      className={styles.formInput}
                      value={scheduleForm.path}
                      onChange={(e) =>
                        setScheduleForm((f) => ({ ...f, path: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      className={styles.smallBtn}
                      onClick={() => void 0}
                    >
                      📁
                    </button>
                  </div>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>工作目录：</label>
                  <div className={styles.formInputWithBtn}>
                    <input
                      className={styles.formInput}
                      value={scheduleForm.directory}
                      onChange={(e) =>
                        setScheduleForm((f) => ({
                          ...f,
                          directory: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      className={styles.smallBtn}
                      onClick={() => void 0}
                    >
                      📂
                    </button>
                  </div>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>消息地址：</label>
                  <input
                    className={styles.formInput}
                    value={scheduleForm.messageUrl}
                    onChange={(e) =>
                      setScheduleForm((f) => ({
                        ...f,
                        messageUrl: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className={styles.formBlock}>
                <h4 className={styles.formBlockTitle}>监控设置</h4>
                <div className={styles.formRow}>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={scheduleForm.processGuard}
                      onChange={(e) =>
                        setScheduleForm((f) => ({
                          ...f,
                          processGuard: e.target.checked,
                        }))
                      }
                    />
                    <span>进程守护</span>
                  </label>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>检测间隔：</label>
                  <div className={styles.intervalWrap}>
                    <input
                      type="number"
                      className={styles.inputNum}
                      min={1}
                      value={scheduleForm.detectionInterval}
                      onChange={(e) =>
                        setScheduleForm((f) => ({
                          ...f,
                          detectionInterval: Number(e.target.value) || 0,
                        }))
                      }
                    />
                    <span className={styles.unit}>s</span>
                  </div>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={scheduleForm.scheduledTask}
                      onChange={(e) =>
                        setScheduleForm((f) => ({
                          ...f,
                          scheduledTask: e.target.checked,
                        }))
                      }
                    />
                    <span>计划任务</span>
                  </label>
                </div>
              </div>

              <div className={styles.formBlock}>
                <h4 className={styles.formBlockTitle}>计划任务</h4>
                <div className={styles.weekdayRow}>
                  {['周日', '周一', '周二', '周三', '周四', '周五', '周六'].map(
                    (w, i) => (
                      <label key={w} className={styles.weekdayLabel}>
                        <input
                          type="checkbox"
                          checked={scheduleForm.weekdays[i]}
                          onChange={(e) =>
                            setScheduleForm((f) => ({
                              ...f,
                              weekdays: f.weekdays.map((v, j) =>
                                j === i ? e.target.checked : v,
                              ),
                            }))
                          }
                        />
                        <span>{w}</span>
                      </label>
                    ),
                  )}
                </div>
                <div className={styles.slotsTable}>
                  {scheduleForm.slots.map((slot, i) => (
                    <div key={i} className={styles.slotRow}>
                      <label className={styles.slotCheck}>
                        <input
                          type="checkbox"
                          checked={slot.enabled}
                          onChange={(e) =>
                            setScheduleForm((f) => ({
                              ...f,
                              slots: f.slots.map((s, j) =>
                                j === i
                                  ? { ...s, enabled: e.target.checked }
                                  : s,
                              ),
                            }))
                          }
                        />
                        <span>{`任务${'一二三四五六'[i]}`}</span>
                      </label>
                      <input
                        type="time"
                        className={styles.timeInput}
                        value={slot.time}
                        onChange={(e) =>
                          setScheduleForm((f) => ({
                            ...f,
                            slots: f.slots.map((s, j) =>
                              j === i ? { ...s, time: e.target.value } : s,
                            ),
                          }))
                        }
                      />
                      <select
                        className={styles.actionSelect}
                        value={slot.action}
                        onChange={(e) =>
                          setScheduleForm((f) => ({
                            ...f,
                            slots: f.slots.map((s, j) =>
                              j === i
                                ? {
                                    ...s,
                                    action: e.target.value as 'start' | 'stop',
                                  }
                                : s,
                            ),
                          }))
                        }
                      >
                        <option value="start">启动</option>
                        <option value="stop">停止</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setShowScheduleModal(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  // 预留：提交调度设置
                  // eslint-disable-next-line no-console
                  console.log('submit schedule settings', scheduleForm)
                  setShowScheduleModal(false)
                }}
              >
                提交设置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

