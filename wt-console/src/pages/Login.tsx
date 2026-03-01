import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { md5 } from 'js-md5'
import { useAuthStore } from '@/store/authStore'
import { login } from '@/api/endpoints'
import styles from './Login.module.css'

const DEFAULT_USER = 'superman'
const DEFAULT_PASS = 'Helloworld!'

export function Login() {
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const setToken = useAuthStore((s) => s.setToken)
  const [username, setUsername] = useState(DEFAULT_USER)
  const [password, setPassword] = useState(DEFAULT_PASS)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await login({
        loginid: username.trim(),
        passwd: (md5 as (m: string) => string)(password),
      })
      const ok =
        data?.result === 0 ||
        data?.code === 0 ||
        data?.code === 200
      if (ok) {
        const name =
          data?.userinfo?.name ??
          data?.userinfo?.username ??
          data?.userinfo?.loginid ??
          username.trim()
        setUser(name)
        const token = (data as { token?: string }).token
        if (token) setToken(token)
        navigate('/monitor', { replace: true })
        return
      }
      setError(data?.message ?? data?.msg ?? '用户名或密码错误')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg} />
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>WonderTrader 监控台</h1>
          <p className={styles.subtitle}>实盘监控 · 策略与交易</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="username">用户名</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              autoComplete="username"
              disabled={loading}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? '登录中…' : '登 录'}
          </button>
        </form>
      </div>
    </div>
  )
}
