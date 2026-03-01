/**
 * 后端 REST API 接口预留
 * 实际路径以 WonderTrader 控制台为准
 */

import { apiClient } from './client'
import type {
  LoginRequest,
  LoginResponse,
  ApiListResponse,
  ChannelPosRequest,
  ChannelPosItem,
  QryExecRequest,
  QryExecResponse,
  QryDirResponse,
  QryMonsResponse,
  StartAppRequest,
  StartAppResponse,
  StopAppRequest,
  StopAppResponse,
  CfgMonRequest,
  CfgMonResponse,
} from '@/types/api'

const MGR = '/mgr'

/** 登录 */
export function login(data: LoginRequest) {
  return apiClient.post<LoginResponse>(`${MGR}/login`, data)
}

/** 通道持仓查询 */
export function qryChannelPos(params: ChannelPosRequest) {
  return apiClient.post<ApiListResponse<ChannelPosItem>>(`${MGR}/qrychnlpos`, params)
}

/** 查询可执行程序（调度列表 - 执行程序按钮） */
export function qryExec(params: QryExecRequest = {}) {
  return apiClient.post<QryExecResponse>(`${MGR}/qryexec`, {
    path: params.path ?? '',
    taskId: params.taskId ?? '',
  })
}

/** 查询目录树（调度列表 - 工作目录选择） */
const MOCK_QRYDIR: QryDirResponse = {
  result: 0,
  message: 'Ok',
  tree: {
    label: 'root',
    path: '/home/ubuntu/wt_trade/run_strategy',
    exist: true,
    isfile: false,
    children: [
      {
        label: 'Strategies',
        path: '/home/ubuntu/wt_trade/run_strategy/Strategies',
        exist: true,
        isfile: false,
        children: [
          {
            label: 'EmaStrategy.py',
            path: '/home/ubuntu/wt_trade/run_strategy/Strategies/EmaStrategy.py',
            exist: true,
            isfile: true,
          },
        ],
      },
      { label: 'logcfg.yaml', path: '/home/ubuntu/wt_trade/run_strategy/logcfg.yaml', exist: true, isfile: true },
      { label: 'actpolicy.yaml', path: '/home/ubuntu/wt_trade/run_strategy/actpolicy.yaml', exist: true, isfile: true },
      { label: 'tdparsers.yaml', path: '/home/ubuntu/wt_trade/run_strategy/tdparsers.yaml', exist: true, isfile: true },
      { label: 'filters.yaml', path: '/home/ubuntu/wt_trade/run_strategy/filters.yaml', exist: true, isfile: true },
      { label: 'executers.yaml', path: '/home/ubuntu/wt_trade/run_strategy/executers.yaml', exist: true, isfile: true },
      { label: 'order.txt', path: '/home/ubuntu/wt_trade/run_strategy/order.txt', exist: true, isfile: true },
      { label: 'config.yaml', path: '/home/ubuntu/wt_trade/run_strategy/config.yaml', exist: true, isfile: true },
      { label: 'run_strategy.py', path: '/home/ubuntu/wt_trade/run_strategy/run_strategy.py', exist: true, isfile: true },
      { label: 'tdtraders.yaml', path: '/home/ubuntu/wt_trade/run_strategy/tdtraders.yaml', exist: true, isfile: true },
    ],
  },
}

export function qryDir() {
  if (import.meta.env.DEV) {
    return Promise.resolve({ data: MOCK_QRYDIR })
  }
  return apiClient.post<QryDirResponse>(`${MGR}/qrydir`, {})
}

/** 调度列表（/mgr/qrymons） */
const MOCK_QRYMONS: QryMonsResponse = {
  result: 0,
  message: '',
  schedules: {
    load_settings: {
      id: 'load_settings',
      folder: '/home/ubuntu/wt_trade/daily_job',
      path: '/home/ubuntu/miniconda3/envs/wtrade/bin/python',
      param: 'run.py',
      span: 3,
      guard: false,
      redirect: true,
      schedule: {
        active: true,
        weekflag: '1111110',
        tasks: [
          { active: true, time: 2005, action: 0, lastDate: 260227, lastTime: 2005 },
          { active: true, time: 2028, action: 1, lastDate: 260227, lastTime: 2028 },
          { active: false, time: 0, action: 0 },
          { active: false, time: 0, action: 0 },
          { active: false, time: 0, action: 0 },
          { active: false, time: 0, action: 0 },
        ],
      },
      isapp: false,
      running: true,
      memory: 102567936,
      group: false,
      state: '未启动',
      guardstr: '否',
      task: '是',
    },
    test: {
      id: 'test',
      folder: '/home/ubuntu/wt_trade/run_strategy',
      path: '/home/ubuntu/miniconda3/envs/wtrade/bin/python',
      param: 'run.py',
      span: 3,
      guard: true,
      redirect: true,
      mqurl: 'ipc:///wtpy/wt_cat_fut.ipc',
      schedule: {
        active: true,
        weekflag: '0111110',
        tasks: [
          { active: true, time: 850, action: 0, lastDate: 260227, lastTime: 850 },
          { active: true, time: 1545, action: 1, lastDate: 260227, lastTime: 1545 },
          { active: true, time: 2050, action: 0, lastDate: 260227, lastTime: 2050 },
          { active: true, time: 330, action: 1, lastDate: 260227, lastTime: 330 },
          { active: false, time: 0, action: 0 },
          { active: false, time: 0, action: 0 },
        ],
      },
      isapp: false,
      running: true,
      memory: 102567936,
      group: true,
      state: '运行中',
      guardstr: '否',
      task: '是',
    },
    datakit: {
      id: 'datakit',
      folder: '/home/ubuntu/wt_trade/datakit',
      path: '/home/ubuntu/miniconda3/envs/wtrade/bin/python',
      param: 'rundt.py',
      span: 3,
      guard: false,
      redirect: true,
      schedule: {
        active: true,
        weekflag: '1111110',
        tasks: [
          { active: true, time: 2030, action: 0, lastDate: 260227, lastTime: 2030 },
          { active: true, time: 330, action: 1 },
          { active: true, time: 830, action: 0 },
          { active: true, time: 1610, action: 1, lastDate: 260227, lastTime: 1610 },
          { active: false, time: 0, action: 0 },
          { active: false, time: 0, action: 0 },
        ],
      },
      isapp: false,
      running: true,
      memory: 98656256,
      group: false,
    },
  },
}

export function qryMons() {
  return apiClient.post<QryMonsResponse>(`${MGR}/qrymons`, {})
}

/** 启动应用（/mgr/startapp） */
export function startApp(params: StartAppRequest) {
  return apiClient.post<StartAppResponse>(`${MGR}/startapp`, { appid: params.appid })
}

/** 停止应用（/mgr/stopapp） */
export function stopApp(params: StopAppRequest) {
  return apiClient.post<StopAppResponse>(`${MGR}/stopapp`, { appid: params.appid })
}

/** 配置监控/提交设置（/mgr/cfgmon） */
export function cfgMon(params: CfgMonRequest) {
  return apiClient.post<CfgMonResponse>(`${MGR}/cfgmon`, params)
}

/** 预留：策略列表、组合持仓、成交等 */
// export function qryStrategies() { return apiClient.get(`${MGR}/qrystrategies`) }
// export function qryPositions() { return apiClient.post(`${MGR}/qrypos`, {}) }
