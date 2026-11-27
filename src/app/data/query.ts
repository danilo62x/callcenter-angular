import type {
  Agent,
  Call,
  CallDirection,
  CallStatus,
  Campaign,
  DashboardMetrics,
  Queue,
} from './types'
import { CALLS_BY_HOUR } from './mock'

// ---- Call filtering / paging -------------------------------------------

export interface CallFilters {
  query?: string
  direction?: CallDirection | ''
  status?: CallStatus | ''
  queueId?: number | ''
  period?: 'today' | '7d' | '30d' | ''
}

function withinPeriod(iso: string, period: CallFilters['period']): boolean {
  if (!period) return true
  const d = new Date(iso).getTime()
  const now = Date.now()
  const day = 86_400_000
  if (period === 'today') return now - d < day
  if (period === '7d') return now - d < 7 * day
  if (period === '30d') return now - d < 30 * day
  return true
}

export function filterCalls(list: Call[], f: CallFilters): Call[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (c) => c.number.toLowerCase().includes(q) || c.contactName.toLowerCase().includes(q)
    )
  }
  if (f.direction) out = out.filter((c) => c.direction === f.direction)
  if (f.status) out = out.filter((c) => c.status === f.status)
  if (f.queueId) out = out.filter((c) => c.queueId === f.queueId)
  if (f.period) out = out.filter((c) => withinPeriod(c.startedAt, f.period))
  return out
}

export interface Paged<T> {
  rows: T[]
  page: number
  pageCount: number
  total: number
  pageSize: number
}

export function paginate<T>(list: T[], page: number, pageSize: number): Paged<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safe = Math.min(Math.max(1, page), pageCount)
  const start = (safe - 1) * pageSize
  return { rows: list.slice(start, start + pageSize), page: safe, pageCount, total, pageSize }
}

// ---- Aggregations -------------------------------------------------------

export interface QueueStat {
  queue: Queue
  active: number
  waiting: number
}

export function queueStats(queues: Queue[], calls: Call[]): QueueStat[] {
  return queues.map((queue) => ({
    queue,
    waiting: queue.waiting,
    active: calls.filter((c) => c.queueId === queue.id && c.status === 'in-progress').length,
  }))
}

export interface AgentStat {
  available: number
  onCall: number
  paused: number
  offline: number
}

export function agentStats(agents: Agent[]): AgentStat {
  return {
    available: agents.filter((a) => a.status === 'available').length,
    onCall: agents.filter((a) => a.status === 'on-call').length,
    paused: agents.filter((a) => a.status === 'paused').length,
    offline: agents.filter((a) => a.status === 'offline').length,
  }
}

/** Average handling time across active (non-offline) agents, seconds. */
export function averageAht(agents: Agent[]): number {
  const active = agents.filter((a) => a.aht > 0)
  if (active.length === 0) return 0
  return Math.round(active.reduce((s, a) => s + a.aht, 0) / active.length)
}

/** Live dashboard metrics derived from current calls / queues / agents. */
export function computeMetrics(calls: Call[], queues: Queue[], agents: Agent[]): DashboardMetrics {
  const today = calls
  const completed = today.filter((c) => c.status === 'completed')
  const abandoned = today.filter((c) => c.status === 'abandoned' || c.status === 'missed')
  const answered = completed.length
  const withinSla = completed.filter((c) => c.waitTime <= 30).length
  const totalHandled = answered + abandoned.length
  const occupied = agents.filter((a) => a.status === 'on-call').length
  const loggedIn = agents.filter((a) => a.status !== 'offline').length
  return {
    callsToday: today.length,
    inboundToday: today.filter((c) => c.direction === 'inbound').length,
    outboundToday: today.filter((c) => c.direction === 'outbound').length,
    waiting: queues.reduce((s, q) => s + q.waiting, 0),
    aht: averageAht(agents),
    asa: completed.length ? Math.round(completed.reduce((s, c) => s + c.waitTime, 0) / completed.length) : 0,
    serviceLevel: answered ? Math.round((withinSla / answered) * 100) : 0,
    abandonRate: totalHandled ? Math.round((abandoned.length / totalHandled) * 100) : 0,
    occupancy: loggedIn ? Math.round((occupied / loggedIn) * 100) : 0,
  }
}

export function callsByHour() {
  return CALLS_BY_HOUR
}

/** Inbound vs outbound split for a donut chart. */
export function byDirection(calls: Call[]) {
  return {
    inbound: calls.filter((c) => c.direction === 'inbound').length,
    outbound: calls.filter((c) => c.direction === 'outbound').length,
  }
}

/** Call counts grouped by queue (for the by-queue donut). */
export function byQueue(calls: Call[], queues: Queue[]) {
  return queues.map((q) => ({
    queue: q,
    count: calls.filter((c) => c.queueId === q.id).length,
  }))
}

export function campaignProgress(c: Campaign) {
  const progress = c.total ? Math.round((c.dialed / c.total) * 100) : 0
  const conversion = c.dialed ? Math.round((c.conversions / c.dialed) * 100) : 0
  return { progress, conversion }
}

// ---- Lookups ------------------------------------------------------------

export function agentName(agents: Agent[], id: number | null): string {
  if (id == null) return '—'
  return agents.find((a) => a.id === id)?.name ?? '—'
}

export function queueName(queues: Queue[], id: number | null): string {
  if (id == null) return '—'
  return queues.find((q) => q.id === id)?.name ?? '—'
}

export function findQueue(queues: Queue[], id: number): Queue | undefined {
  return queues.find((q) => q.id === id)
}

export function findAgent(agents: Agent[], id: number | null): Agent | undefined {
  if (id == null) return undefined
  return agents.find((a) => a.id === id)
}
