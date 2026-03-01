import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useThemeStore } from '@/store/themeStore'
import styles from './MainLayout.module.css'

export function MainLayout() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)
  const [now, setNow] = useState(() => new Date().toLocaleString('zh-CN'))
  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toLocaleString('zh-CN')), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className={styles.wrapper}>
      <Sidebar />
      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarRight}>
            <span className={styles.time}>
              {now}
            </span>
            <span className={styles.statusDot} title="系统正常" />
            <span className={styles.statusText}>系统正常</span>
            <button
              type="button"
              className={styles.themeBtn}
              onClick={toggle}
              title={theme === 'dark' ? '切换亮色' : '切换暗色'}
            >
              {theme === 'dark' ? '☀' : '🌙'}
            </button>
          </div>
        </header>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
