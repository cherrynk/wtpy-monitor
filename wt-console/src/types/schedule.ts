/** 调度列表单条任务 */
export interface ScheduleTask {
  id: string
  name: string
  status: 'running' | 'stopped' | 'error'
  memory: string
  guard: boolean
  task: boolean
  params: string
  intervalSec: number
  path: string
  directory: string
  /** 来自 API 时的计划星期（周日~周六） */
  weekdays?: boolean[]
  /** 来自 API 时的计划时段 */
  slots?: ScheduleSlot[]
}

/** 计划任务时段 */
export interface ScheduleSlot {
  enabled: boolean
  time: string
  action: 'start' | 'stop'
}

/** 调度设置表单（右侧面板） */
export interface ScheduleSettingsForm {
  taskId: string
  params: string
  path: string
  directory: string
  messageUrl: string
  processGuard: boolean
  detectionInterval: number
  scheduledTask: boolean
  weekdays: boolean[] // 周日~周六
  slots: ScheduleSlot[]
}
