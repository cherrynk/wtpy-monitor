/** 预留后端 REST API + WebSocket 数据类型 */

export interface LoginRequest {
  loginid: string
  passwd: string
}

export interface LoginResponse {
  result?: number
  code?: number
  message?: string
  msg?: string
  userinfo?: { name?: string; username?: string; loginid?: string }
}

export interface ChannelPosRequest {
  groupid: string
  channelid: string
}

export interface ChannelPosItem {
  channelid?: string
  channel?: string
  instrument?: string
  variety?: string
  symbol?: string
  long_yd?: number | [number, number]
  long_td?: number | [number, number]
  short_yd?: number | [number, number]
  short_td?: number | [number, number]
}

export interface ApiListResponse<T> {
  result?: number
  code?: number
  data?: T[]
  list?: T[]
  message?: string
}

/** 查询可执行程序请求（/mgr/qryexec） */
export interface QryExecRequest {
  path?: string
  taskId?: string
}

/** 查询可执行程序返回 */
export interface QryExecResponse {
  result?: number
  code?: number
  /** 路径字符串（优先使用） */
  path?: string
  /** 或路径列表 */
  data?: string[] | { path?: string }
  list?: string[]
  message?: string
}

/** WebSocket 消息类型（预留） */
export type WsMessageType = 'tick' | 'trade' | 'position' | 'order' | 'pnl' | 'heartbeat'

/** 目录树节点（/mgr/qrydir） */
export interface QryDirTreeNode {
  label: string
  path: string
  exist: boolean
  isfile: boolean
  children?: QryDirTreeNode[]
}

/** 查询目录树返回（/mgr/qrydir） */
export interface QryDirResponse {
  result?: number
  message?: string
  tree?: QryDirTreeNode
}

/** 调度列表 - 计划任务时段（/mgr/qrymons 内 schedule.tasks[]） */
export interface QryMonsScheduleTaskItem {
  active?: boolean
  time?: number
  action?: number
  lastDate?: number
  lastTime?: number
}

/** 调度列表 - 单条 schedule（/mgr/qrymons 内 schedules[id]） */
export interface QryMonsScheduleItem {
  id: string
  folder?: string
  path?: string
  param?: string
  span?: number
  guard?: boolean
  redirect?: boolean
  mqurl?: string
  schedule?: {
    active?: boolean
    weekflag?: string
    tasks?: QryMonsScheduleTaskItem[]
  }
  isapp?: boolean
  running?: boolean
  memory?: number
  group?: boolean
  state?: string
  guardstr?: string
  task?: string
}

/** 调度列表返回（/mgr/qrymons） */
export interface QryMonsResponse {
  result?: number
  message?: string
  schedules?: Record<string, QryMonsScheduleItem>
}

/** 启动应用请求（/mgr/startapp） */
export interface StartAppRequest {
  appid: string
}

/** 启动应用响应（/mgr/startapp） */
export interface StartAppResponse {
  result?: number
  message?: string
}

/** 停止应用请求（/mgr/stopapp） */
export interface StopAppRequest {
  appid: string
}

/** 停止应用响应（/mgr/stopapp） */
export interface StopAppResponse {
  result?: number
  message?: string
}

/** 配置监控请求 - schedule.tasks 单项（/mgr/cfgmon） */
export interface CfgMonTaskItem {
  active?: boolean
  time?: number
  action?: number
  lastDate?: number
  lastTime?: number
}

/** 配置监控请求 - config 结构（/mgr/cfgmon） */
export interface CfgMonConfig {
  id: string
  path?: string
  folder?: string
  param?: string
  type?: number
  span?: number
  guard?: boolean
  redirect?: boolean
  mqurl?: string
  schedule?: {
    active?: boolean
    weekflag?: string
    tasks?: CfgMonTaskItem[]
  }
  running?: boolean
  memory?: number
  group?: boolean
  state?: string
  guardstr?: string
  task?: string
  isapp?: boolean
}

/** 配置监控请求（/mgr/cfgmon） */
export interface CfgMonRequest {
  config: CfgMonConfig
}

/** 配置监控响应（/mgr/cfgmon） */
export interface CfgMonResponse {
  result?: number
  message?: string
}

export interface WsMessage<T = unknown> {
  type: WsMessageType
  payload: T
  ts?: number
}
