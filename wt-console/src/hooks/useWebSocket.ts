import { useEffect, useRef, useCallback } from 'react'
import { WS_BASE_URL } from '@/utils/ws'

type MessageHandler = (data: unknown) => void

/**
 * 通用 WebSocket 钩子（预留）
 * path 如 '/monitor'，onMessage 处理推送数据
 */
export function useWebSocket(path: string, onMessage: MessageHandler) {
  const wsRef = useRef<WebSocket | null>(null)
  const handlerRef = useRef(onMessage)
  handlerRef.current = onMessage

  const connect = useCallback(() => {
    const url = path.startsWith('ws') ? path : `${WS_BASE_URL}${path}`
    const ws = new WebSocket(url)
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data) as unknown
        handlerRef.current(data)
      } catch {
        handlerRef.current(ev.data)
      }
    }
    ws.onclose = () => {
      wsRef.current = null
    }
    wsRef.current = ws
    return ws
  }, [path])

  useEffect(() => {
    const ws = connect()
    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [connect])

  return { reconnect: connect }
}
