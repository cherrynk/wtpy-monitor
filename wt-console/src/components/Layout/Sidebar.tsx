import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import styles from './Sidebar.module.css'

type NavChild = {
  path: string
  label: string
  children?: { path: string; label: string }[]
}

type NavItem = {
  path: string
  label: string
  icon: string
  home?: boolean
  children?: NavChild[]
}

const navItems: NavItem[] = [
  { path: '/monitor', label: '首页', icon: '🏠', home: true },
  {
    path: '/monitor',
    label: '监控中心',
    icon: '📊',
    children: [
      {
        path: '/strategy',
        label: '策略管理',
        children: [
          { path: '/strategy/positions', label: '持仓明细' },
          { path: '/strategy/trades', label: '成交明细' },
          { path: '/strategy/signals', label: '信号明细' },
          { path: '/strategy/rounds', label: '回合明细' },
          { path: '/strategy/daily', label: '每日绩效' },
        ],
      },
      { path: '/combination', label: '组合管理' },
      { path: '/channel', label: '通道管理' },
      { path: '/config', label: '配置管理' },
    ],
  },
  {
    path: '/schedule',
    label: '调度中心',
    icon: '📅',
    children: [
      { path: '/schedule/list', label: '调度列表' },
      { path: '/schedule/logs', label: '调度日志' },
    ],
  },
  { path: '/users', label: '用户管理', icon: '👤', children: [] },
]

const STORAGE_KEY_GROUPS = 'sidebar-expanded-groups'
const STORAGE_KEY_SUB = 'sidebar-expanded-sub'

function loadExpanded(key: string, fallback: string[]): Set<string> {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const arr = JSON.parse(raw) as string[]
      return new Set(Array.isArray(arr) ? arr : [])
    }
  } catch {
    // ignore
  }
  return new Set(fallback)
}

function saveExpanded(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
  } catch {
    // ignore
  }
}

export function Sidebar() {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() =>
    loadExpanded(STORAGE_KEY_GROUPS, ['/monitor', '/schedule']),
  )
  const [expandedSub, setExpandedSub] = useState<Set<string>>(() =>
    loadExpanded(STORAGE_KEY_SUB, ['/strategy']),
  )

  const toggleGroup = (path: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      saveExpanded(STORAGE_KEY_GROUPS, next)
      return next
    })
  }

  const toggleSub = (path: string) => {
    setExpandedSub((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      saveExpanded(STORAGE_KEY_SUB, next)
      return next
    })
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>◇</span>
        WonderTrader 监控台
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => {
          const isHome = item.home === true
          if (isHome) {
            const isActive = location.pathname === '/monitor'
            return (
              <div key="home" className={styles.group}>
                <Link
                  to="/monitor"
                  className={isActive ? styles.homeActive : styles.home}
                >
                  <span className={styles.icon}>{item.icon}</span>
                  <span className={styles.groupLabel}>{item.label}</span>
                </Link>
              </div>
            )
          }
          const hasChildren = (item.children?.length ?? 0) > 0
          const isGroupOpen = hasChildren && expandedGroups.has(item.path)
          return (
            <div key={item.path} className={styles.group}>
              <div className={styles.groupTitleWrap}>
                <Link
                  to={item.path === '/schedule' ? '/schedule/list' : (item.path === '/monitor' ? '/monitor' : item.path)}
                  className={location.pathname === item.path || location.pathname.startsWith(item.path + '/') ? styles.groupTitleActive : styles.groupTitle}
                >
                  <span className={styles.icon}>{item.icon}</span>
                  <span className={styles.groupLabel}>{item.label}</span>
                </Link>
                {hasChildren && (
                  <button
                    type="button"
                    className={styles.chevron}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleGroup(item.path) }}
                    aria-expanded={isGroupOpen}
                    aria-label={isGroupOpen ? '收起' : '展开'}
                  >
                    <span className={styles.chevronIcon}>{isGroupOpen ? '▲' : '▼'}</span>
                  </button>
                )}
              </div>
              {hasChildren && (
                <div className={isGroupOpen ? styles.sub : styles.subCollapsed}>
                  {item.children?.map((c) =>
                    c.children?.length ? (
                      <div key={c.path} className={styles.subGroup}>
                        <button
                          type="button"
                          className={styles.subGroupLabel}
                          onClick={() => toggleSub(c.path)}
                          aria-expanded={expandedSub.has(c.path)}
                        >
                          <span className={styles.chevronIcon}>{expandedSub.has(c.path) ? '▲' : '▼'}</span>
                          {c.label}
                        </button>
                        {expandedSub.has(c.path) && (
                          <div className={styles.subSub}>
                            {c.children?.map((cc) => (
                              <Link
                                key={cc.path}
                                to={cc.path}
                                className={location.pathname === cc.path ? styles.subItemActive : styles.subItem}
                              >
                                {cc.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link
                        key={c.path}
                        to={c.path}
                        className={location.pathname === c.path || (c.path === '/schedule/list' && location.pathname === '/schedule') ? styles.subItemActive : styles.subItem}
                      >
                        {c.label}
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>
          )
        })}
      </nav>
      <div className={styles.footer}>
        <span className={styles.user}>{user ?? '—'}</span>
        <Link to="/login" onClick={() => logout()} className={styles.logout}>
          退出
        </Link>
      </div>
    </aside>
  )
}
