import { Injectable, effect, signal } from '@angular/core';
import { AGENTS, CALLS, CAMPAIGNS, CAMPAIGN_CONTACTS, QUEUES } from '@app/data/mock';
import type {
  Agent,
  AgentStatus,
  Call,
  CallDirection,
  Campaign,
  CampaignContact,
  CallStatus,
  Disposition,
  Queue,
} from '@app/data/types';
import type { CallFilters } from '@app/data/query';

/** Live softphone call state (the agent's current/last interaction). */
export interface ActiveCall {
  id: number;
  number: string;
  contactName: string;
  direction: CallDirection;
  queueId: number;
  /** unix ms the call was connected (drives the live timer) */
  connectedAt: number;
  status: 'dialing' | 'active' | 'ended';
  muted: boolean;
  onHold: boolean;
}

const STORAGE_KEY = 'cc-cc';

const DEFAULT_FILTERS: CallFilters = { query: '', direction: '', status: '', queueId: '', period: '' };

const STATUS_FLOW: Record<CallStatus, CallStatus> = {
  ringing: 'in-progress',
  'in-progress': 'completed',
  completed: 'completed',
  abandoned: 'abandoned',
  missed: 'missed',
};

let seq = 6000;
const nextId = () => ++seq;

interface Persisted {
  activeCall: ActiveCall | null;
  callFilters: CallFilters;
}

function loadPersisted(): Persisted {
  const fallback: Persisted = { activeCall: null, callFilters: DEFAULT_FILTERS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return {
        activeCall: s.activeCall ?? null,
        callFilters: { ...DEFAULT_FILTERS, ...(s.callFilters ?? {}) },
      };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class CcService {
  private initial = loadPersisted();

  readonly agents = signal<Agent[]>(AGENTS);
  readonly queues = signal<Queue[]>(QUEUES);
  readonly calls = signal<Call[]>(CALLS);
  readonly campaigns = signal<Campaign[]>(CAMPAIGNS);
  readonly contacts = signal<CampaignContact[]>(CAMPAIGN_CONTACTS);

  readonly callFilters = signal<CallFilters>(this.initial.callFilters);
  readonly activeCall = signal<ActiveCall | null>(this.initial.activeCall);

  constructor() {
    // Persist the active call + filters (per SPEC); domain lists rehydrate from mock.
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ activeCall: this.activeCall(), callFilters: this.callFilters() })
        );
      } catch {}
    });
  }

  // ---- Agents ----
  setAgentStatus(id: number, status: AgentStatus) {
    this.agents.update((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  // ---- Calls ----
  addCall(c: Omit<Call, 'id'>): Call {
    const call: Call = { ...c, id: nextId() };
    this.calls.update((arr) => [call, ...arr]);
    return call;
  }
  setCallDisposition(id: number, disposition: Disposition, notes?: string) {
    this.calls.update((arr) =>
      arr.map((c) => (c.id === id ? { ...c, disposition, notes: notes ?? c.notes } : c))
    );
  }
  /** Advance a call through its lifecycle (ringing -> in-progress -> completed). */
  advanceCallStatus(id: number) {
    this.calls.update((arr) => arr.map((c) => (c.id === id ? { ...c, status: STATUS_FLOW[c.status] } : c)));
  }

  // ---- Softphone ----
  startCall(
    number: string,
    opts?: Partial<Pick<ActiveCall, 'contactName' | 'direction' | 'queueId'>>
  ) {
    this.activeCall.set({
      id: nextId(),
      number,
      contactName: opts?.contactName ?? '',
      direction: opts?.direction ?? 'outbound',
      queueId: opts?.queueId ?? this.queues()[0]?.id ?? 1,
      connectedAt: Date.now(),
      status: 'active',
      muted: false,
      onHold: false,
    });
  }
  toggleMute() {
    const ac = this.activeCall();
    if (!ac) return;
    this.activeCall.set({ ...ac, muted: !ac.muted });
  }
  toggleHold() {
    const ac = this.activeCall();
    if (!ac) return;
    this.activeCall.set({ ...ac, onHold: !ac.onHold });
  }
  endCall(disposition?: Disposition, notes?: string) {
    const ac = this.activeCall();
    if (!ac) return;
    const duration = Math.round((Date.now() - ac.connectedAt) / 1000);
    const call: Call = {
      id: ac.id,
      number: ac.number,
      contactName: ac.contactName,
      direction: ac.direction,
      agentId: 2,
      queueId: ac.queueId,
      status: 'completed',
      duration,
      startedAt: new Date(ac.connectedAt).toISOString(),
      waitTime: 0,
      hasRecording: true,
      disposition: disposition ?? '',
      notes: notes ?? '',
    };
    this.calls.update((arr) => [call, ...arr]);
    this.activeCall.set({ ...ac, status: 'ended' });
  }
  clearActiveCall() {
    this.activeCall.set(null);
  }

  // ---- Campaigns ----
  startCampaign(id: number) {
    this.campaigns.update((arr) => arr.map((c) => (c.id === id ? { ...c, status: 'running' } : c)));
  }
  pauseCampaign(id: number) {
    this.campaigns.update((arr) => arr.map((c) => (c.id === id ? { ...c, status: 'paused' } : c)));
  }
  addCampaign(c: Omit<Campaign, 'id' | 'dialed' | 'conversions'>): Campaign {
    const campaign: Campaign = { ...c, id: nextId(), dialed: 0, conversions: 0 };
    this.campaigns.update((arr) => [campaign, ...arr]);
    return campaign;
  }

  // ---- Filters ----
  setCallFilters(patch: Partial<CallFilters>) {
    this.callFilters.update((f) => ({ ...f, ...patch }));
  }
  resetCallFilters() {
    this.callFilters.set({ ...DEFAULT_FILTERS });
  }

  reset() {
    this.agents.set(AGENTS);
    this.queues.set(QUEUES);
    this.calls.set(CALLS);
    this.campaigns.set(CAMPAIGNS);
    this.contacts.set(CAMPAIGN_CONTACTS);
    this.callFilters.set({ ...DEFAULT_FILTERS });
    this.activeCall.set(null);
  }
}
