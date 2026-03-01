/**
 * 调度列表完整页：包含「调度中心」标题、Tab、以及 ScheduleList 内容
 * 使用扁平路由 /schedule/list 直接渲染，避免嵌套 Outlet 未渲染问题
 */
import { Link } from 'react-router-dom'
import { ScheduleList } from './ScheduleList'
import styles from './Schedule.module.css'

export function ScheduleListPage() {
  return (
    <div className={styles.wrapper}>
      <header className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>调度中心</h2>
      </header>
      <div className={styles.tabs}>
        <Link to="/schedule/list" className={styles.tabActive}>
          调度列表
        </Link>
        <Link to="/schedule/logs" className={styles.tab}>
          调度日志
        </Link>
      </div>
      <div className={styles.listContent}>
        <ScheduleList />
      </div>
    </div>
  )
}
