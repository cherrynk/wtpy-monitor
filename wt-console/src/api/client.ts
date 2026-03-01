/**
 * REST API 客户端
 * 与后端一致：优先使用 Session Cookie（WtMonSvr_sid）认证；
 * 若后端开启 enable_token 且登录返回了 token，则同时在请求体中传 token 供后端校验。
 */

import axios, { type AxiosInstance } from 'axios'
import { useAuthStore } from '@/store/authStore'

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? '' : 'http://106.75.241.22:8099')

export const apiClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

apiClient.interceptors.request.use((config) => {
  if (!config.url?.startsWith('/mgr/')) return config
  const token = useAuthStore.getState().token
  const method = (config.method ?? 'get').toLowerCase()
  if (token) {
    if (method === 'post' || method === 'put' || method === 'patch') {
      const data = (config.data && typeof config.data === 'object' && !Array.isArray(config.data))
        ? config.data
        : {}
      config.data = { ...data, token }
    } else {
      config.params = { ...config.params, token }
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('[API]', err.message, err.config?.url)
    const data = err.response?.data
    if (data?.result === -999 || err.response?.status === 401) {
      useAuthStore.getState().logout()
      const path = window.location.pathname
      if (path !== '/login') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
