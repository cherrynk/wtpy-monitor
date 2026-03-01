import { useLocation } from 'react-router-dom'
import styles from './Placeholder.module.css'

const pathToName: Record<string, string> = {
  '/strategy': '策略管理',
  '/strategy/positions': '持仓明细',
  '/strategy/trades': '成交明细',
  '/strategy/signals': '信号明细',
  '/strategy/rounds': '回合明细',
  '/strategy/daily': '每日绩效',
  '/combination': '组合管理',
  '/channel': '通道管理',
  '/config': '配置管理',
  '/schedule': '调度中心',
  '/schedule/list': '调度列表',
  '/schedule/logs': '调度日志',
  '/users': '用户管理',
}

export function Placeholder() {
  const { pathname } = useLocation()
  const name = pathToName[pathname] ?? (pathname.slice(1) || '本模块')
  return (
    <div className={styles.wrap}>
      <h2 className={styles.title}>{name}</h2>
      <p className={styles.desc}>暂无数据，后续可对接 REST API 与 WebSocket 实时数据。</p>
    </div>
  )
}
