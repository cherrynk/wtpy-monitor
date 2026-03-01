import { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import type { ScheduleTask, ScheduleSettingsForm, ScheduleSlot } from '@/types/schedule'
import type { QryDirTreeNode, QryMonsScheduleItem, CfgMonConfig } from '@/types/api'
import { qryExec, qryDir, qryMons, startApp, stopApp, cfgMon } from '@/api/endpoints'
import styles from './ScheduleList.module.css'

function formatMemory(bytes: number): string {
  if (bytes == null || bytes <= 0) return '0M'
  return `${(bytes / 1024 / 1024).toFixed(2)}M`
}

function formatScheduleTime(t: number): string {
  if (t == null || t < 0) return '00:00'
  const h = Math.floor(t / 100)
  const m = t % 100
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** 时间字符串 "HH:MM" 转为接口数字 HHMM */
function timeStringToNumber(s: string): number {
  const [h, m] = s.split(':').map(Number)
  return (h ?? 0) * 100 + (m ?? 0)
}

function apiScheduleToTask(item: QryMonsScheduleItem): ScheduleTask {
  const schedule = item.schedule
  const weekflag = schedule?.weekflag ?? '0000000'
  const weekdays = weekflag.padEnd(7, '0').slice(0, 7).split('').map((c) => c === '1')
  const rawSlots = schedule?.tasks ?? []
  const slots: ScheduleSlot[] = Array.from({ length: 6 }, (_, i) => {
    const raw = rawSlots[i]
    if (!raw) return { enabled: false, time: '00:00', action: 'start' as const }
    return {
      enabled: !!raw.active,
      time: formatScheduleTime(raw.time ?? 0),
      action: (raw.action === 1 ? 'stop' : 'start') as 'start' | 'stop',
    }
  })
  const status: ScheduleTask['status'] = item.running ? 'running' : 'stopped'
  return {
    id: item.id,
    name: item.id,
    status,
    memory: formatMemory(item.memory ?? 0),
    guard: !!item.guard,
    task: !!schedule?.active,
    params: item.param ?? '',
    intervalSec: item.span ?? 0,
    path: item.path ?? '',
    directory: item.folder ?? '',
    weekdays,
    slots,
  }
}

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const SLOT_LABELS = ['任务一', '任务二', '任务三', '任务四', '任务五', '任务六']

const defaultForm: ScheduleSettingsForm = {
  taskId: '',
  params: '',
  path: '',
  directory: '',
  messageUrl: '',
  processGuard: false,
  detectionInterval: 3,
  scheduledTask: false,
  weekdays: [false, true, true, true, true, true, false],
  slots: Array.from({ length: 6 }, (_, i) => ({
    enabled: i < 2,
    time: i === 0 ? '20:05' : i === 1 ? '20:28' : '00:00',
    action: (i === 1 ? 'stop' : 'start') as 'start' | 'stop',
  })),
}

function taskToForm(t: ScheduleTask | null): ScheduleSettingsForm {
  if (!t) return { ...defaultForm }
  return {
    ...defaultForm,
    taskId: t.name,
    params: t.params,
    path: t.path,
    directory: t.directory,
    processGuard: t.guard,
    detectionInterval: t.intervalSec,
    scheduledTask: t.task,
    weekdays: t.weekdays ?? defaultForm.weekdays,
    slots: t.slots ?? defaultForm.slots,
  }
}

/** 递归收集树中所有可展开节点（有 children 的）的 path，用于默认全展开 */
function collectExpandablePaths(node: QryDirTreeNode): string[] {
  const paths: string[] = []
  const hasChildren = Array.isArray(node.children) && node.children.length > 0
  if (hasChildren) {
    paths.push(node.path)
    for (const child of node.children) {
      paths.push(...collectExpandablePaths(child))
    }
  }
  return paths
}

/** 根据表单和当前选中任务构建 /mgr/cfgmon 的 config */
function formToCfgMonConfig(
  form: ScheduleSettingsForm,
  selectedTask: ScheduleTask | null
): CfgMonConfig {
  const weekflag = form.weekdays.map((b) => (b ? '1' : '0')).join('')
  const tasks = form.slots.map((s) => ({
    active: s.enabled,
    time: timeStringToNumber(s.time),
    action: s.action === 'start' ? 0 : 1,
    lastDate: 0,
    lastTime: 0,
  }))
  return {
    id: form.taskId || selectedTask?.id || '',
    path: form.path || '',
    folder: form.directory || '',
    param: form.params || '',
    type: 0,
    span: form.detectionInterval ?? 3,
    guard: form.processGuard ?? false,
    redirect: false,
    mqurl: form.messageUrl || '',
    schedule: {
      active: form.scheduledTask ?? false,
      weekflag: weekflag || '0000000',
      tasks,
    },
    running: selectedTask?.status === 'running',
    memory: 0,
    group: false,
    state: selectedTask?.status === 'running' ? '运行中' : '未启动',
    guardstr: form.processGuard ? '是' : '否',
    task: form.scheduledTask ? '是' : '否',
    isapp: true,
  }
}

export function ScheduleList() {
  const location = useLocation()
  const isScheduleListPage = location.pathname === '/schedule/list'
  const [tasks, setTasks] = useState<ScheduleTask[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set())
  const [manageOpen, setManageOpen] = useState(false)
  const [form, setForm] = useState<ScheduleSettingsForm>(() => defaultForm)
  const [execLoading, setExecLoading] = useState(false)
  const [dirModalOpen, setDirModalOpen] = useState(false)
  const [dirTree, setDirTree] = useState<QryDirTreeNode | null>(null)
  const [dirLoading, setDirLoading] = useState(false)
  const [dirExpanded, setDirExpanded] = useState<Set<string>>(new Set())
  const [selectedDirPath, setSelectedDirPath] = useState<string | null>(null)
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false)

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null
  const filteredTasks = tasks

  const fetchScheduleList = useCallback((showLoading = false) => {
    if (showLoading) setListLoading(true)
    return qryMons()
      .then((res) => {
        const body = res.data ?? res
        const raw = body && typeof body === 'object' ? (body as { schedules?: Record<string, QryMonsScheduleItem> }) : null
        const schedules = raw?.schedules ?? {}
        const list = Object.values(schedules).map(apiScheduleToTask)
        setTasks(list)
        return list
      })
      .catch((e) => {
        console.error('qryMons failed', e)
      })
      .finally(() => {
        if (showLoading) setListLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!isScheduleListPage) return
    let cancelled = false
    setListLoading(true)
    fetchScheduleList(true).then((list) => {
      if (cancelled) return
      if (list && list.length > 0) {
        setSelectedId((prev) => (prev === null ? list[0].id : prev))
        setCheckedIds((prev) => (prev.size === 0 ? new Set([list[0].id]) : prev))
      }
    })
    return () => { cancelled = true }
  }, [fetchScheduleList, isScheduleListPage])

  useEffect(() => {
    if (!isScheduleListPage) return
    const timer = setInterval(() => {
      fetchScheduleList(false)
    }, 30 * 60 * 1000)
    return () => clearInterval(timer)
  }, [fetchScheduleList, isScheduleListPage])

  useEffect(() => {
    setForm(taskToForm(selectedTask))
  }, [selectedId, selectedTask?.id])

  const toggleCheck = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleCheckAll = () => {
    if (checkedIds.size === filteredTasks.length) setCheckedIds(new Set())
    else setCheckedIds(new Set(filteredTasks.map((t) => t.id)))
  }

  const statusText: Record<ScheduleTask['status'], string> = {
    running: '运行中',
    stopped: '已停止',
    error: '异常',
  }

  const handleQryExec = async () => {
    setExecLoading(true)
    try {
      const res = await qryExec({
        path: form.path || undefined,
        taskId: selectedTask?.name || selectedTask?.id || undefined,
      })
      const body = res.data ?? res
      const pathValue =
        (body && typeof body === 'object' && (body as { path?: string }).path) ??
        (Array.isArray(body) && body.length > 0 ? body[0] : undefined) ??
        (Array.isArray((body as { list?: string[] }).list) && (body as { list?: string[] }).list!.length > 0
          ? (body as { list?: string[] }).list![0]
          : undefined)
      if (pathValue != null && pathValue !== '') {
        setForm((f) => ({ ...f, path: pathValue }))
      }
    } catch (e) {
      console.error('qryExec failed', e)
    } finally {
      setExecLoading(false)
    }
  }

  const handleOpenDirModal = async () => {
    setDirModalOpen(true)
    setSelectedDirPath(form.directory || null)
    setDirLoading(true)
    setDirTree(null)
    setDirExpanded(new Set())
    try {
      const res = await qryDir()
      const body = res.data ?? res
      const raw = body && typeof body === 'object' ? (body as { tree?: QryDirTreeNode }) : null
      const tree: QryDirTreeNode | null =
        raw?.tree ?? (raw && 'path' in raw && 'label' in raw ? (raw as QryDirTreeNode) : null)
      if (tree) {
        setDirTree(tree)
        const allPaths = [tree.path, ...collectExpandablePaths(tree)]
        setDirExpanded(new Set(allPaths))
      }
    } catch (e) {
      console.error('qryDir failed', e)
    } finally {
      setDirLoading(false)
    }
  }

  const toggleDirExpand = (path: string) => {
    setDirExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const handleConfirmDir = () => {
    if (selectedDirPath != null) {
      setForm((f) => ({ ...f, directory: selectedDirPath }))
    }
    setDirModalOpen(false)
  }

  const handleRefreshList = () => {
    setManageOpen(false)
    fetchScheduleList(true)
  }

  const handleManageAction = (action: 'add' | 'delete' | 'start' | 'stop') => {
    setManageOpen(false)
    if (action === 'start') {
      const ids = Array.from(checkedIds)
      ids.forEach((appid) => {
        startApp({ appid })
          .then((res) => {
            if (res.data?.result === 0) {
              fetchScheduleList(false)
            }
          })
          .catch((e) => console.error('startApp failed', appid, e))
      })
    }
    if (action === 'stop') {
      const ids = Array.from(checkedIds)
      ids.forEach((appid) => {
        stopApp({ appid })
          .then((res) => {
            if (res.data?.result === 0) {
              fetchScheduleList(false)
            }
          })
          .catch((e) => console.error('stopApp failed', appid, e))
      })
    }
    if (action === 'delete') {
      // TODO: 调用后端删除勾选的任务
      console.log('删除', Array.from(checkedIds))
    }
    if (action === 'add') {
      setForm({ ...defaultForm })
      setSelectedId(null)
      setCheckedIds(new Set())
    }
  }

  const handleSubmitSettings = () => {
    const appId = form.taskId || selectedId
    if (!appId?.trim()) {
      window.alert('请先选择或输入应用 ID')
      return
    }
    setSubmitConfirmOpen(true)
  }

  const doSubmitSettings = () => {
    setSubmitConfirmOpen(false)
    const config = formToCfgMonConfig(form, selectedTask)
    cfgMon({ config })
      .then((res) => {
        if (res.data?.result === 0) {
          fetchScheduleList(false)
        }
      })
      .catch((e) => console.error('cfgMon failed', e))
  }

  return (
    <div className={styles.twoCol}>
      {/* 左侧：调度列表 */}
      <section className={styles.listSection}>
        <div className={styles.listHead}>
          <button
            type="button"
            className={styles.refreshBtn}
            title="刷新列表"
            onClick={() => fetchScheduleList(true)}
            disabled={listLoading}
          >
            {listLoading ? '…' : '↻'}
          </button>
          <div className={styles.manageWrap}>
            <button
              type="button"
              className={styles.manageBtn}
              onClick={() => setManageOpen(!manageOpen)}
            >
              管理 ▾
            </button>
            {manageOpen && (
              <>
                <div className={styles.manageBackdrop} onClick={() => setManageOpen(false)} />
                <ul className={styles.manageMenu}>
                  <li>
                    <button type="button" className={styles.manageMenuItem} onClick={() => handleManageAction('add')}>
                      <span className={styles.manageMenuIconAdd}>＋</span>
                      <span>添加应用</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className={styles.manageMenuItem} onClick={() => handleManageAction('delete')}>
                      <span className={styles.manageMenuIconDelete}>🗑</span>
                      <span>删除应用</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className={styles.manageMenuItem} onClick={handleRefreshList}>
                      <span className={styles.manageMenuIconRefresh}>↻</span>
                      <span>刷新列表</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className={styles.manageMenuItemStart} onClick={() => handleManageAction('start')}>
                      <span className={styles.manageMenuIconStart}>▶</span>
                      <span>启动应用</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" className={styles.manageMenuItemStop} onClick={() => handleManageAction('stop')}>
                      <span className={styles.manageMenuIconStop}>⏹</span>
                      <span>停止应用</span>
                    </button>
                  </li>
                </ul>
              </>
            )}
          </div>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thCheck}>
                  <input
                    type="checkbox"
                    checked={filteredTasks.length > 0 && checkedIds.size === filteredTasks.length}
                    onChange={toggleCheckAll}
                  />
                </th>
                <th>名称</th>
                <th>状态</th>
                <th>内存</th>
                <th>守护</th>
                <th>任务</th>
                <th>参数</th>
                <th>间隔(s)</th>
                <th>路径</th>
                <th>目录</th>
              </tr>
            </thead>
            <tbody>
              {listLoading ? (
                <tr>
                  <td colSpan={10} className={styles.cellMuted}>加载中…</td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={10} className={styles.cellMuted}>暂无调度任务</td>
                </tr>
              ) : (
                filteredTasks.map((row) => (
                  <tr
                    key={row.id}
                    className={selectedId === row.id ? styles.rowSelected : ''}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <td className={styles.tdCheck} onClick={(e) => toggleCheck(row.id, e)}>
                      <input
                        type="checkbox"
                        checked={checkedIds.has(row.id)}
                        onChange={(e) => { e.stopPropagation(); toggleCheck(row.id, e); }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                    <td>{row.name}</td>
                    <td>
                      <span className={row.status === 'running' ? styles.statusRunning : styles.statusOther}>
                        {statusText[row.status]}
                      </span>
                    </td>
                    <td>{row.memory}</td>
                    <td>
                      <span className={row.guard ? styles.guardTaskYes : styles.guardTaskNo}>{row.guard ? '是' : '否'}</span>
                    </td>
                    <td>
                      <span className={row.task ? styles.guardTaskYes : styles.guardTaskNo}>{row.task ? '是' : '否'}</span>
                    </td>
                    <td>{row.params}</td>
                    <td>{row.intervalSec}</td>
                    <td className={styles.cellPath}>{row.path}</td>
                    <td className={styles.cellPath}>{row.directory}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 右侧：调度设置 */}
      <section className={styles.settingsSection}>
        <h3 className={styles.settingsTitle}>调度设置</h3>

        <div className={styles.formBlock}>
          <h4 className={styles.formBlockTitle}>任务信息</h4>
          <div className={styles.formRow}>
            <label>任务ID</label>
            <input
              type="text"
              value={form.taskId}
              onChange={(e) => setForm((f) => ({ ...f, taskId: e.target.value }))}
              className={styles.input}
            />
          </div>
          <div className={styles.formRow}>
            <label>启动参数</label>
            <input
              type="text"
              value={form.params}
              onChange={(e) => setForm((f) => ({ ...f, params: e.target.value }))}
              className={styles.input}
            />
          </div>
          <div className={styles.formRow}>
            <label>执行程序</label>
            <div className={styles.inputWithIcon}>
              <input
                type="text"
                value={form.path}
                onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
                className={styles.input}
              />
              <button
                type="button"
                className={styles.fileIconBtn}
                title="选择文件"
                onClick={handleQryExec}
                disabled={execLoading}
              >
                {execLoading ? '…' : '📁'}
              </button>
            </div>
          </div>
          <div className={styles.formRow}>
            <label>工作目录</label>
            <div className={styles.inputWithIcon}>
              <input
                type="text"
                value={form.directory}
                onChange={(e) => setForm((f) => ({ ...f, directory: e.target.value }))}
                className={styles.input}
              />
              <button
                type="button"
                className={styles.fileIconBtn}
                title="选择目录"
                onClick={handleOpenDirModal}
                disabled={dirLoading}
              >
                {dirLoading ? '…' : '📂'}
              </button>
            </div>
          </div>
          <div className={styles.formRow}>
            <label>消息地址</label>
            <input
              type="text"
              placeholder="请输入消息队列的URL"
              value={form.messageUrl}
              onChange={(e) => setForm((f) => ({ ...f, messageUrl: e.target.value }))}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.formBlock}>
          <h4 className={styles.formBlockTitle}>监控设置</h4>
          <div className={styles.formRow}>
            <label className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={form.processGuard}
                onChange={(e) => setForm((f) => ({ ...f, processGuard: e.target.checked }))}
              />
              <span>进程守护</span>
            </label>
          </div>
          <div className={styles.formRow}>
            <label>检测间隔</label>
            <div className={styles.intervalWrap}>
              <input
                type="number"
                min={1}
                value={form.detectionInterval}
                onChange={(e) => setForm((f) => ({ ...f, detectionInterval: Number(e.target.value) || 0 }))}
                className={styles.inputNum}
              />
              <span className={styles.unit}>s</span>
            </div>
          </div>
          <div className={styles.formRow}>
            <label className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={form.scheduledTask}
                onChange={(e) => setForm((f) => ({ ...f, scheduledTask: e.target.checked }))}
              />
              <span>计划任务</span>
            </label>
          </div>
        </div>

        <div className={styles.formBlock}>
          <h4 className={styles.formBlockTitle}>计划任务</h4>
          <div className={styles.weekdayRow}>
            {WEEKDAY_LABELS.map((label, i) => (
              <label key={i} className={styles.weekdayLabel}>
                <input
                  type="checkbox"
                  checked={form.weekdays[i]}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      weekdays: f.weekdays.map((v, j) => (j === i ? e.target.checked : v)),
                    }))
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <div className={styles.slotsTable}>
            {form.slots.map((slot, i) => (
              <div key={i} className={styles.slotRow}>
                <label className={styles.slotCheck}>
                  <input
                    type="checkbox"
                    checked={slot.enabled}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        slots: f.slots.map((s, j) => (j === i ? { ...s, enabled: e.target.checked } : s)),
                      }))
                    }
                  />
                  <span>{SLOT_LABELS[i]}</span>
                </label>
                <input
                  type="time"
                  value={slot.time}
                  disabled={!slot.enabled}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      slots: f.slots.map((s, j) => (j === i ? { ...s, time: e.target.value } : s)),
                    }))
                  }
                  className={styles.timeInput}
                />
                <select
                  value={slot.action}
                  disabled={!slot.enabled}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      slots: f.slots.map((s, j) =>
                        j === i ? { ...s, action: e.target.value as 'start' | 'stop' } : s
                      ),
                    }))
                  }
                  className={styles.actionSelect}
                >
                  <option value="start">启动</option>
                  <option value="stop">停止</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        <button type="button" className={styles.submitBtn} onClick={handleSubmitSettings}>
          提交设置
        </button>
        <p className={styles.pushStatus}>
          <span className={styles.pushDot} /> 推送通道已连接
        </p>
      </section>

      {/* 提交设置二次确认弹窗 */}
      {submitConfirmOpen && (
        <>
          <div className={styles.modalBackdrop} onClick={() => setSubmitConfirmOpen(false)} />
          <div className={styles.confirmModalBox} role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
            <div className={styles.confirmModalTitleBar}>
              <h4 id="confirm-modal-title" className={styles.confirmModalTitle}>自动调度</h4>
              <button
                type="button"
                className={styles.confirmModalClose}
                onClick={() => setSubmitConfirmOpen(false)}
                aria-label="关闭"
              >
                ×
              </button>
            </div>
            <div className={styles.confirmModalBody}>
              <span className={styles.confirmIcon} aria-hidden>!</span>
              <span className={styles.confirmText}>确定要提交该调度配置?</span>
            </div>
            <div className={styles.confirmModalFooter}>
              <button type="button" className={styles.confirmBtnCancel} onClick={() => setSubmitConfirmOpen(false)}>
                取消
              </button>
              <button type="button" className={styles.confirmBtnOk} onClick={doSubmitSettings}>
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* 选择目录弹窗 */}
      {dirModalOpen && (
        <>
          <div className={styles.modalBackdrop} onClick={() => setDirModalOpen(false)} />
          <div className={styles.modalBox} role="dialog" aria-modal="true" aria-labelledby="dir-modal-title">
            <h4 id="dir-modal-title" className={styles.modalTitle}>选择目录</h4>
            <div className={styles.modalBody}>
              {dirLoading ? (
                <p className={styles.dirLoading}>加载中…</p>
              ) : dirTree ? (
                <div className={styles.dirTree}>
                  {function renderNode(node: QryDirTreeNode, depth: number) {
                    const hasChildren = Array.isArray(node.children) && node.children.length > 0
                    const expanded = dirExpanded.has(node.path)
                    const selected = selectedDirPath === node.path
                    const isDir = !node.isfile
                    return (
                      <div key={node.path} className={styles.dirTreeNode}>
                        <div
                          className={styles.dirTreeRow}
                          style={{ paddingLeft: `${depth * 16 + 8}px` }}
                        >
                          <span
                            className={styles.dirTreeArrow}
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (hasChildren) toggleDirExpand(node.path)
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                if (hasChildren) toggleDirExpand(node.path)
                              }
                            }}
                          >
                            {hasChildren ? (expanded ? '▼' : '▶') : '\u00A0'}
                          </span>
                          <span
                            className={styles.dirTreeIcon}
                            onClick={() => setSelectedDirPath(node.path)}
                            role="button"
                            tabIndex={0}
                          >
                            {isDir ? '📁' : '📄'}
                          </span>
                          <span
                            className={selected ? styles.dirTreeLabelSelected : undefined}
                            onClick={() => setSelectedDirPath(node.path)}
                            role="button"
                            tabIndex={0}
                          >
                            {node.label}
                          </span>
                        </div>
                        {hasChildren && expanded &&
                          node.children!.map((child) => renderNode(child, depth + 1))}
                      </div>
                    )
                  }(dirTree, 0)}
                </div>
              ) : (
                <p className={styles.dirEmpty}>暂无目录数据</p>
              )}
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.modalBtnSecondary} onClick={() => setDirModalOpen(false)}>
                取消
              </button>
              <button type="button" className={styles.modalBtnPrimary} onClick={handleConfirmDir}>
                确定
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
