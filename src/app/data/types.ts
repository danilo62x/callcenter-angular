// Domain model for the Call Center template. Human-readable labels render via
// i18n keys (statuses, dispositions, directions); raw values (names, numbers,
// extensions) live in the mock data and stores directly.

export type AgentStatus = 'available' | 'on-call' | 'paused' | 'offline'

export interface Agent {
  id: number
  name: string
  avatar: string
  /** internal extension / ramal */
  extension: string
  status: AgentStatus
  /** id of the queue the agent is currently assigned to */
  queueId: number
  /** calls handled today */
  callsToday: number
  /** average handling time in seconds (TMA) */
  aht: number
  email: string
}

export interface Queue {
  id: number
  name: string
  /** calls currently waiting */
  waiting: number
  /** active service level (% answered within target) */
  serviceLevel: number
  /** SLA target in seconds (answer within) */
  slaTarget: number
  /** longest waiting time in queue (seconds) */
  longestWait: number
  /** agents logged into this queue */
  agents: number
  /** hex accent for the queue card */
  color: string
}

export type CallDirection = 'inbound' | 'outbound'
export type CallStatus = 'ringing' | 'in-progress' | 'completed' | 'abandoned' | 'missed'
export type Disposition = 'sale' | 'callback' | 'not-interested' | 'no-answer' | 'resolved' | 'voicemail' | ''

export interface Call {
  id: number
  /** phone number of the external party */
  number: string
  /** display name of the external party, if known */
  contactName: string
  direction: CallDirection
  /** id of the agent who handled the call (null when abandoned) */
  agentId: number | null
  queueId: number
  status: CallStatus
  /** talk duration in seconds (0 for abandoned / ringing) */
  duration: number
  /** time the call started (ISO) */
  startedAt: string
  /** time the caller waited before answer, seconds */
  waitTime: number
  /** mock recording present */
  hasRecording: boolean
  disposition: Disposition
  notes: string
}

export type CampaignStatus = 'running' | 'paused' | 'scheduled' | 'completed'

export interface Campaign {
  id: number
  name: string
  status: CampaignStatus
  /** total contacts in the dialing list */
  total: number
  /** contacts already dialed */
  dialed: number
  /** contacts that converted (sale / positive disposition) */
  conversions: number
  /** assigned queue id */
  queueId: number
  startDate: string
  /** caller id used by the campaign */
  callerId: string
}

export type ContactOutcome = 'pending' | 'contacted' | 'converted' | 'failed'

export interface CampaignContact {
  id: number
  campaignId: number
  name: string
  number: string
  outcome: ContactOutcome
  attempts: number
}

export interface ByHour {
  hour: string
  inbound: number
  outbound: number
}

export interface DashboardMetrics {
  /** total calls handled today */
  callsToday: number
  /** calls inbound today */
  inboundToday: number
  /** calls outbound today */
  outboundToday: number
  /** calls currently waiting across all queues */
  waiting: number
  /** average handling time, seconds (TMA) */
  aht: number
  /** average speed of answer, seconds (TME / ASA) */
  asa: number
  /** service level % (answered within SLA) */
  serviceLevel: number
  /** abandon rate % */
  abandonRate: number
  /** agent occupancy % */
  occupancy: number
}
