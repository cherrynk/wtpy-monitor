import { useState, useMemo } from 'react'
import { StrategyTabs } from './StrategyTabs'
import styles from './StrategyDetail.module.css'

type SortKey = 'strategy' | 'variety' | 'qty' | 'floatingPnl' | 'openTime' | 'openPrice' | 'maxFloatingPnl' | 'maxFloatingLoss' | 'tag'
type SortDir = 'asc' | 'desc'

interface PositionRow {
  strategy: string
  variety: string
  qty: number
  floatingPnl: number
  openTime: string
  openPrice: number
  maxFloatingPnl: number
  maxFloatingLoss: number
  tag: string
}

const MOCK_POSITIONS: PositionRow[] = [
  { strategy: 'pydt_CF', variety: 'CZCE.CF.HOT', qty: -1, floatingPnl: -125.0, openTime: '26.02.26 11:27', openPrice: 15460, maxFloatingPnl: 0.0, maxFloatingLoss: -150.0, tag: '' },
  { strategy: 'pydt_IC', variety: 'CFFEX.IC.HOT', qty: 1, floatingPnl: 5200.0, openTime: '26.02.26 11:27', openPrice: 8534.2, maxFloatingPnl: 6760.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_IF', variety: 'CFFEX.IF.HOT', qty: -1, floatingPnl: -360.0, openTime: '26.02.26 11:27', openPrice: 4523.0, maxFloatingPnl: 0.0, maxFloatingLoss: -520.0, tag: '' },
  { strategy: 'pydt_TA', variety: 'CZCE.TA.HOT', qty: 1, floatingPnl: 290.0, openTime: '26.02.26 11:28', openPrice: 5892, maxFloatingPnl: 180.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_a', variety: 'DCE.a.HOT', qty: -1, floatingPnl: 0.0, openTime: '26.02.26 11:28', openPrice: 4120, maxFloatingPnl: 0.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_al', variety: 'SHFE.al.HOT', qty: 1, floatingPnl: 1850.0, openTime: '26.02.26 11:29', openPrice: 19820, maxFloatingPnl: 2100.0, maxFloatingLoss: -80.0, tag: '' },
  { strategy: 'pydt_au', variety: 'SHFE.au.HOT', qty: -1, floatingPnl: -420.0, openTime: '26.02.26 11:29', openPrice: 512, maxFloatingPnl: 0.0, maxFloatingLoss: -420.0, tag: '' },
  { strategy: 'pydt_c', variety: 'DCE.c.HOT', qty: 1, floatingPnl: 680.0, openTime: '26.02.26 11:30', openPrice: 2850, maxFloatingPnl: 720.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_MA', variety: 'CZCE.MA.HOT', qty: -1, floatingPnl: 1560.0, openTime: '26.02.26 11:30', openPrice: 2450, maxFloatingPnl: 1600.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_ru', variety: 'SHFE.ru.HOT', qty: 1, floatingPnl: -200.0, openTime: '26.02.26 11:31', openPrice: 13200, maxFloatingPnl: 100.0, maxFloatingLoss: -200.0, tag: '' },
  { strategy: 'pydt_sr', variety: 'CZCE.sr.HOT', qty: -1, floatingPnl: 410.0, openTime: '26.02.26 11:31', openPrice: 6120, maxFloatingPnl: 450.0, maxFloatingLoss: 0.0, tag: '' },
  { strategy: 'pydt_ag', variety: 'SHFE.ag.HOT', qty: 1, floatingPnl: 1220.0, openTime: '26.02.26 11:32', openPrice: 6850, maxFloatingPnl: 1300.0, maxFloatingLoss: 0.0, tag: '' },
]

function NumCell({ value }: { value: number }) {
  if (value > 0) return <span className={styles.numPositive}>{value}</span>
  if (value < 0) return <span className={styles.numNegative}>{value}</span>
  return <span className={styles.numZero}>{value}</span>
}

export function PositionDetailsPage() {
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [strategyFilter, setStrategyFilter] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sortedRows = useMemo(() => {
    if (!sortKey) return MOCK_POSITIONS
    return [...MOCK_POSITIONS].sort((a, b) => {
      const aVal = a[sortKey] as string | number
      const bVal = b[sortKey] as string | number
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      }
      const sa = String(aVal)
      const sb = String(bVal)
      return sortDir === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa)
    })
  }, [sortKey, sortDir])

  const totalFloatingPnl = useMemo(() => sortedRows.reduce((s, r) => s + r.floatingPnl, 0), [sortedRows])
  const totalLots = useMemo(() => sortedRows.reduce((s, r) => s + Math.abs(r.qty), 0), [sortedRows])

  const SortHeader = ({ label, sortKey: sk }: { label: string; sortKey: SortKey }) => (
    <th
      className={styles.thSort}
      onClick={() => handleSort(sk)}
    >
      {label}
      <span className={styles.sortIcon}>{sortKey === sk ? (sortDir === 'asc' ? '▲' : '▼') : '▲▼'}</span>
    </th>
  )

  return (
    <div className={styles.wrapper}>
      <header className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>策略管理</h2>
      </header>
      <StrategyTabs />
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
          <option value="all">全部策略</option>
          <option value="pydt_CF">pydt_CF</option>
          <option value="pydt_IC">pydt_IC</option>
        </select>
        <button type="button" className={styles.refreshBtn}>
          <RefreshIcon />
          刷新
        </button>
      </div>
      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="策略" sortKey="strategy" />
                <SortHeader label="品种" sortKey="variety" />
                <SortHeader label="数量" sortKey="qty" />
                <SortHeader label="浮盈" sortKey="floatingPnl" />
                <th>开仓时间</th>
                <th>开仓价格</th>
                <SortHeader label="最大浮盈" sortKey="maxFloatingPnl" />
                <SortHeader label="最大浮亏" sortKey="maxFloatingLoss" />
                <SortHeader label="标记" sortKey="tag" />
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row, i) => (
                <tr key={i}>
                  <td>{row.strategy}</td>
                  <td>{row.variety}</td>
                  <td><NumCell value={row.qty} /></td>
                  <td><NumCell value={row.floatingPnl} /></td>
                  <td>{row.openTime}</td>
                  <td>{row.openPrice}</td>
                  <td><NumCell value={row.maxFloatingPnl} /></td>
                  <td><NumCell value={row.maxFloatingLoss} /></td>
                  <td>{row.tag || '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className={styles.summaryRow}>
                <td colSpan={2}>本页小计</td>
                <td>{sortedRows.length}笔</td>
                <td>{totalLots}手</td>
                <td colSpan={2} />
                <td>{totalFloatingPnl.toFixed(1)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  )
}
