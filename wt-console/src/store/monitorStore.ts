import { create } from 'zustand'
import type { ChannelPosItem } from '@/types/api'

/** 监控概览（可接 WebSocket 更新） */
interface MonitorState {
  nodeCount: number
  taskCount: number
  successRate: number
  alertCount: number
  channelPosList: ChannelPosItem[]
  lastUpdate: number | null
  setOverview: (p: Partial<Pick<MonitorState, 'nodeCount' | 'taskCount' | 'successRate' | 'alertCount'>>) => void
  setChannelPos: (list: ChannelPosItem[]) => void
  setLastUpdate: (ts: number) => void
}

export const useMonitorStore = create<MonitorState>((set) => ({
  nodeCount: 0,
  taskCount: 0,
  successRate: 98.5,
  alertCount: 0,
  channelPosList: [],
  lastUpdate: null,
  setOverview: (p) => set((s) => ({ ...s, ...p })),
  setChannelPos: (channelPosList) => set({ channelPosList, lastUpdate: Date.now() }),
  setLastUpdate: (ts) => set({ lastUpdate: ts }),
}))
