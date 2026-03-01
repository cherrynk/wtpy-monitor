/**
 * WebSocket 连接工具（预留）
 * 用于实时行情、成交、持仓推送
 */

const wsDefault = 'ws://106.75.241.22:8099/ws'
export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ?? (import.meta.env.DEV ? '' : wsDefault)

function getWsBase(): string {
  if (WS_BASE_URL) return WS_BASE_URL
  if (typeof window !== 'undefined') return `ws://${window.location.host}/ws`
  return wsDefault
}

export function createMonitorWs(path: string): WebSocket {
  const base = getWsBase()
  const url = path.startsWith('ws')
    ? path
    : `${base}${path.startsWith('/') ? '' : '/'}${path}`
  return new WebSocket(url)
}

export function subscribeReconnect(
  ws: WebSocket,
  onMessage: (ev: MessageEvent) => void,
  interval = 5000
) {
  let timer: ReturnType<typeof setInterval>
  ws.onclose = () => {
    timer = setInterval(() => {
      // 可在此实现重连逻辑
    }, interval)
  }
  ws.onmessage = onMessage
  return () => clearInterval(timer)
}
