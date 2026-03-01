import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMonitorStore } from '@/store/monitorStore'
import { OverviewChart } from '@/components/Charts/OverviewChart'
import styles from './Monitor.module.css'

const statCards = [
  { key: 'nodeCount' as const, label: '在线节点', icon: '🖥️', value: 12 },
  { key: 'taskCount' as const, label: '今日任务', icon: '📦', value: 1248 },
  { key: 'successRate' as const, label: '成功率', icon: '✅', value: '98.5%', suffix: '' },
  { key: 'alertCount' as const, label: '待处理告警', icon: '⚠️', value: 3 },
]

const alerts = [
  { time: '2025-02-06 14:32:01', level: 'warning', source: 'API-Gateway', desc: '响应时间超过 500ms', status: '待处理' },
  { time: '2025-02-06 14:28:15', level: 'info', source: 'Node-03', desc: '节点重启完成', status: '已恢复' },
  { time: '2025-02-06 14:15:42', level: 'danger', source: 'DB-Slave', desc: '主从延迟 > 10s', status: '待处理' },
]

export function Monitor() {
  const [now, setNow] = useState(() => new Date().toLocaleString('zh-CN'))
  const setOverview = useMonitorStore((s) => s.setOverview)

  useEffect(() => {
    setOverview({ nodeCount: 12, taskCount: 1248, successRate: 98.5, alertCount: 3 })
  }, [setOverview])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toLocaleString('zh-CN')), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className={styles.wrapper}>
      <header className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>仪表盘</h2>
        <div className={styles.pageHeaderRight}>
          <Link to="/combination" className={styles.linkButton}>
            组合管理
          </Link>
          <div className={styles.pageStatusGroup}>
            <span className={styles.pageTime}>{now}</span>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>系统正常</span>
          </div>
        </div>
      </header>

      <section className={styles.stats}>
        {statCards.map(({ key, label, icon, value, suffix }) => (
          <div key={key} className={styles.statCard}>
            <span className={styles.statIcon}>{icon}</span>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{value}{suffix ?? ''}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.charts}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>请求量趋势</h3>
          <OverviewChart data={[120, 180, 150, 220, 280, 240, 320]} color="#06b6d4" />
        </div>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>响应时间 (ms)</h3>
          <OverviewChart data={[45, 52, 48, 55, 62, 58, 50]} color="#10b981" />
        </div>
      </section>

      <section className={styles.tableSection}>
        <div className={styles.tableCard}>
          <div className={styles.tableHead}>
            <h3>最近告警</h3>
            <a href="#all" className={styles.linkMore}>查看全部</a>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>时间</th>
                  <th>级别</th>
                  <th>来源</th>
                  <th>描述</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((row, i) => (
                  <tr key={i}>
                    <td>{row.time}</td>
                    <td><span className={styles[`badge_${row.level}`]}>{row.level}</span></td>
                    <td>{row.source}</td>
                    <td>{row.desc}</td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
