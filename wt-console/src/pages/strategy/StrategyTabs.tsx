import { Link, useLocation } from 'react-router-dom'
import styles from './StrategyDetail.module.css'

const TABS = [
  { path: '/strategy/positions', label: '持仓明细' },
  { path: '/strategy/trades', label: '成交明细' },
  { path: '/strategy/signals', label: '信号明细' },
  { path: '/strategy/rounds', label: '回合明细' },
  { path: '/strategy/daily', label: '每日绩效' },
] as const

export function StrategyTabs() {
  const location = useLocation()
  return (
    <div className={styles.tabs}>
      {TABS.map((tab) => (
        <Link
          key={tab.path}
          to={tab.path}
          className={location.pathname === tab.path ? styles.tabActive : styles.tab}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  )
}
