import type {
  Agent,
  ByHour,
  Call,
  CallDirection,
  CallStatus,
  Campaign,
  CampaignContact,
  Disposition,
  Queue,
} from './types'

const av = (seed: number) => `https://i.pravatar.cc/150?img=${seed}`

// ---- Queues -------------------------------------------------------------

export const QUEUES: Queue[] = [
  { id: 1, name: 'Vendas', waiting: 4, serviceLevel: 92, slaTarget: 20, longestWait: 48, agents: 6, color: '#465fff' },
  { id: 2, name: 'Suporte Técnico', waiting: 7, serviceLevel: 78, slaTarget: 30, longestWait: 132, agents: 8, color: '#0ba5ec' },
  { id: 3, name: 'Financeiro', waiting: 1, serviceLevel: 96, slaTarget: 25, longestWait: 15, agents: 3, color: '#12b76a' },
  { id: 4, name: 'Retenção', waiting: 3, serviceLevel: 84, slaTarget: 30, longestWait: 71, agents: 4, color: '#f79009' },
  { id: 5, name: 'Cobrança', waiting: 0, serviceLevel: 88, slaTarget: 35, longestWait: 0, agents: 2, color: '#f04438' },
]

// ---- Agents -------------------------------------------------------------

export const AGENTS: Agent[] = [
  { id: 1, name: 'Carla Nogueira', avatar: av(5), extension: '1001', status: 'on-call', queueId: 1, callsToday: 38, aht: 214, email: 'carla.nogueira@callcenter.com' },
  { id: 2, name: 'Bruno Tavares', avatar: av(12), extension: '1002', status: 'available', queueId: 1, callsToday: 41, aht: 198, email: 'bruno.tavares@callcenter.com' },
  { id: 3, name: 'Aline Castro', avatar: av(9), extension: '1003', status: 'on-call', queueId: 2, callsToday: 29, aht: 332, email: 'aline.castro@callcenter.com' },
  { id: 4, name: 'Diego Moreira', avatar: av(15), extension: '1004', status: 'paused', queueId: 2, callsToday: 33, aht: 287, email: 'diego.moreira@callcenter.com' },
  { id: 5, name: 'Fernanda Lima', avatar: av(20), extension: '1005', status: 'available', queueId: 2, callsToday: 36, aht: 256, email: 'fernanda.lima@callcenter.com' },
  { id: 6, name: 'Rafael Souza', avatar: av(33), extension: '1006', status: 'offline', queueId: 3, callsToday: 22, aht: 178, email: 'rafael.souza@callcenter.com' },
  { id: 7, name: 'Patrícia Ramos', avatar: av(25), extension: '1007', status: 'on-call', queueId: 3, callsToday: 27, aht: 201, email: 'patricia.ramos@callcenter.com' },
  { id: 8, name: 'Lucas Almeida', avatar: av(52), extension: '1008', status: 'available', queueId: 4, callsToday: 31, aht: 245, email: 'lucas.almeida@callcenter.com' },
  { id: 9, name: 'Juliana Pires', avatar: av(45), extension: '1009', status: 'paused', queueId: 4, callsToday: 24, aht: 312, email: 'juliana.pires@callcenter.com' },
  { id: 10, name: 'Marcelo Dias', avatar: av(60), extension: '1010', status: 'on-call', queueId: 5, callsToday: 19, aht: 290, email: 'marcelo.dias@callcenter.com' },
  { id: 11, name: 'Beatriz Cunha', avatar: av(47), extension: '1011', status: 'available', queueId: 1, callsToday: 44, aht: 187, email: 'beatriz.cunha@callcenter.com' },
  { id: 12, name: 'Thiago Barros', avatar: av(68), extension: '1012', status: 'offline', queueId: 2, callsToday: 0, aht: 0, email: 'thiago.barros@callcenter.com' },
]

/** Demo agent (matches the auth store login). */
export const CURRENT_AGENT_ID = 2

// ---- Calls --------------------------------------------------------------

const FIRST = ['João', 'Maria', 'Pedro', 'Ana', 'Lucas', 'Sofia', 'Gabriel', 'Laura', 'Mateus', 'Helena', 'Davi', 'Clara', 'Enzo', 'Valentina', 'Miguel']
const LAST = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Costa', 'Pereira', 'Almeida', 'Ferreira', 'Rodrigues', 'Gomes']

function name(i: number) {
  return `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`
}
function phone(i: number) {
  const ddd = 11 + (i % 80)
  const a = 90000 + ((i * 137) % 9999)
  const b = 1000 + ((i * 911) % 8999)
  return `+55 ${ddd} 9${a.toString().slice(0, 4)}-${b}`
}

const CALL_STATUSES: { status: CallStatus; weight: number }[] = [
  { status: 'completed', weight: 26 },
  { status: 'abandoned', weight: 6 },
  { status: 'missed', weight: 3 },
  { status: 'in-progress', weight: 3 },
  { status: 'ringing', weight: 2 },
]

const DISPOSITIONS: Disposition[] = ['sale', 'callback', 'not-interested', 'no-answer', 'resolved', 'voicemail']

function pickStatus(i: number): CallStatus {
  const total = CALL_STATUSES.reduce((s, c) => s + c.weight, 0)
  let r = (i * 7) % total
  for (const c of CALL_STATUSES) {
    if (r < c.weight) return c.status
    r -= c.weight
  }
  return 'completed'
}

function buildCalls(): Call[] {
  const calls: Call[] = []
  const now = Date.now()
  for (let i = 0; i < 42; i++) {
    const status = i < 5 ? 'completed' : pickStatus(i)
    const direction: CallDirection = i % 3 === 0 ? 'outbound' : 'inbound'
    const queueId = QUEUES[i % QUEUES.length].id
    const ended = status === 'completed' || status === 'in-progress'
    const abandoned = status === 'abandoned' || status === 'missed'
    const agentId = abandoned ? null : AGENTS[(i * 5) % AGENTS.length].id
    const duration = ended ? 45 + ((i * 53) % 540) : 0
    const waitTime = 3 + ((i * 17) % 90)
    const disposition: Disposition =
      status === 'completed' ? DISPOSITIONS[i % DISPOSITIONS.length] : ''
    calls.push({
      id: 5000 + i,
      number: phone(i),
      contactName: i % 4 === 0 ? '' : name(i),
      direction,
      agentId,
      queueId,
      status,
      duration,
      startedAt: new Date(now - i * 11 * 60_000).toISOString(),
      waitTime,
      hasRecording: status === 'completed',
      disposition,
      notes: status === 'completed' && i % 5 === 0 ? 'Cliente solicitou retorno na parte da tarde.' : '',
    })
  }
  return calls
}

export const CALLS: Call[] = buildCalls()

// ---- Campaigns ----------------------------------------------------------

export const CAMPAIGNS: Campaign[] = [
  { id: 1, name: 'Black Friday — Upsell Premium', status: 'running', total: 1200, dialed: 742, conversions: 168, queueId: 1, startDate: '2026-05-20', callerId: '+55 11 4000-1000' },
  { id: 2, name: 'Renovação Anual 2026', status: 'running', total: 800, dialed: 305, conversions: 97, queueId: 4, startDate: '2026-05-25', callerId: '+55 11 4000-1010' },
  { id: 3, name: 'Pesquisa de Satisfação NPS', status: 'paused', total: 2000, dialed: 1340, conversions: 512, queueId: 2, startDate: '2026-05-10', callerId: '+55 11 4000-1020' },
  { id: 4, name: 'Cobrança Amigável — Maio', status: 'running', total: 560, dialed: 488, conversions: 211, queueId: 5, startDate: '2026-05-02', callerId: '+55 11 4000-1030' },
  { id: 5, name: 'Reativação de Inativos', status: 'scheduled', total: 1500, dialed: 0, conversions: 0, queueId: 1, startDate: '2026-06-05', callerId: '+55 11 4000-1040' },
  { id: 6, name: 'Boas-vindas Novos Clientes', status: 'completed', total: 420, dialed: 420, conversions: 318, queueId: 3, startDate: '2026-04-15', callerId: '+55 11 4000-1050' },
]

function buildCampaignContacts(): CampaignContact[] {
  const out: CampaignContact[] = []
  let id = 9000
  for (const c of CAMPAIGNS.slice(0, 4)) {
    for (let i = 0; i < 8; i++) {
      const dialed = i < Math.round((c.dialed / c.total) * 8)
      const outcome = !dialed
        ? 'pending'
        : i % 4 === 0
          ? 'converted'
          : i % 5 === 0
            ? 'failed'
            : 'contacted'
      out.push({
        id: id++,
        campaignId: c.id,
        name: name(c.id * 7 + i),
        number: phone(c.id * 11 + i),
        outcome,
        attempts: dialed ? 1 + (i % 3) : 0,
      })
    }
  }
  return out
}

export const CAMPAIGN_CONTACTS: CampaignContact[] = buildCampaignContacts()

// ---- Dashboard series ---------------------------------------------------

export const CALLS_BY_HOUR: ByHour[] = [
  { hour: '08h', inbound: 22, outbound: 8 },
  { hour: '09h', inbound: 41, outbound: 15 },
  { hour: '10h', inbound: 63, outbound: 24 },
  { hour: '11h', inbound: 58, outbound: 31 },
  { hour: '12h', inbound: 34, outbound: 12 },
  { hour: '13h', inbound: 29, outbound: 9 },
  { hour: '14h', inbound: 67, outbound: 38 },
  { hour: '15h', inbound: 72, outbound: 44 },
  { hour: '16h', inbound: 61, outbound: 35 },
  { hour: '17h', inbound: 48, outbound: 27 },
  { hour: '18h', inbound: 31, outbound: 14 },
]

/** Service-level trend over the last 7 days (%). */
export const SL_SERIES = {
  categories: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  serviceLevel: [88, 91, 84, 79, 86, 93, 90],
  abandon: [4, 3, 6, 9, 5, 2, 3],
}

/** Volume trend over the last 7 days. */
export const VOLUME_SERIES = {
  categories: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  inbound: [412, 478, 521, 498, 540, 312, 280],
  outbound: [188, 210, 245, 233, 261, 140, 98],
}
