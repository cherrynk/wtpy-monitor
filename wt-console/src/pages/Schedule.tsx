import { Link, useLocation, Outlet } from 'react-router-dom'
import styles from './Schedule.module.css'

const tabs = [
  { path: '/schedule/list', label: '调度列表' },
  { path: '/schedule/logs', label: '调度日志' },
]

export function Schedule() {
  const location = useLocation()

  return (
    <div className={styles.wrapper}>
      <header className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>调度中心</h2>
      </header>

      <div className={styles.tabs}>
        {tabs.map((t) => (
          <Link
            key={t.path}
            to={t.path}
            className={location.pathname === t.path || (t.path === '/schedule/list' && location.pathname === '/schedule') ? styles.tabActive : styles.tab}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <Outlet />
    </div>
  )
}
