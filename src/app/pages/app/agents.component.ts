import { ChangeDetectionStrategy, Component, computed, inject, viewChild, TemplateRef, AfterViewInit, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CcService } from '@app/core/services/cc.service';
import { UiService } from '@app/core/services/ui.service';
import type { Agent, AgentStatus } from '@app/data/types';
import { agentStats, queueName } from '@app/data/query';
import { formatDurationShort } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { StatusDotComponent } from '@app/components/cc/status-dot.component';

const STATUSES: AgentStatus[] = ['available', 'on-call', 'paused', 'offline'];

@Component({
  selector: 'app-agents-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    StatsCardComponent,
    DataTableComponent,
    AvatarComponent,
    IconComponent,
    StatusDotComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('agents.title')" [subtitle]="t('agents.subtitle')" />

      <div class="grid grid-cols-2 gap-5 sm:grid-cols-4">
        <app-stats-card [title]="t('statuses.available')" [value]="stats().available" icon="users" accent="success" />
        <app-stats-card [title]="t('statuses.on-call')" [value]="stats().onCall" icon="phone" accent="brand" />
        <app-stats-card [title]="t('statuses.paused')" [value]="stats().paused" icon="pause" accent="warning" />
        <app-stats-card [title]="t('statuses.offline')" [value]="stats().offline" icon="phone-off" accent="error" />
      </div>

      <div class="mt-6">
        @if (columns()) {
          <app-data-table [columns]="columns()!" [data]="agents()" [pageSize]="10" />
        }
      </div>

      <ng-template #agentCell let-a>
        <div class="flex items-center gap-2.5">
          <app-avatar [src]="a.avatar" [name]="a.name" size="sm" />
          <div>
            <p class="font-medium text-heading">{{ a.name }}</p>
            <p class="text-xs text-muted">{{ a.email }}</p>
          </div>
        </div>
      </ng-template>

      <ng-template #extCell let-a>
        <span class="flex items-center gap-1 font-mono text-xs text-muted">
          <app-icon name="hash" [size]="12" /> {{ a.extension }}
        </span>
      </ng-template>

      <ng-template #statusCell let-a>
        <span class="inline-flex items-center gap-2">
          <app-status-dot [status]="a.status" size="sm" />
          <span class="text-sm">{{ t('statuses.' + a.status) }}</span>
        </span>
      </ng-template>

      <ng-template #ahtCell let-a>{{ a.aht ? formatDurationShort(a.aht) : '—' }}</ng-template>

      <ng-template #actionsCell let-a>
        <select
          [value]="a.status"
          (change)="changeStatus(a, $event)"
          class="h-9 rounded-lg border border-themed bg-transparent px-2 text-xs text-body focus-ring"
        >
          @for (s of statuses; track s) {
            <option [value]="s" [selected]="s === a.status">{{ t('statuses.' + s) }}</option>
          }
        </select>
      </ng-template>
    </ng-container>
  `,
})
export class AgentsPageComponent implements AfterViewInit {
  private cc = inject(CcService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected agents = this.cc.agents;
  protected formatDurationShort = formatDurationShort;
  readonly statuses = STATUSES;

  readonly stats = computed(() => agentStats(this.agents()));

  private agentCell = viewChild<TemplateRef<{ $implicit: Agent }>>('agentCell');
  private extCell = viewChild<TemplateRef<{ $implicit: Agent }>>('extCell');
  private statusCell = viewChild<TemplateRef<{ $implicit: Agent }>>('statusCell');
  private ahtCell = viewChild<TemplateRef<{ $implicit: Agent }>>('ahtCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Agent }>>('actionsCell');

  readonly columns = signal<DataColumn<Agent>[] | null>(null);

  ngAfterViewInit() {
    const t = (k: string) => this.transloco.translate(k);
    Promise.resolve().then(() =>
      this.columns.set([
        { key: 'name', header: t('agents.columns.agent'), cell: this.agentCell() },
        { key: 'extension', header: t('agents.columns.extension'), cell: this.extCell() },
        { key: 'status', header: t('agents.columns.status'), cell: this.statusCell() },
        { key: 'queue', header: t('agents.columns.queue'), accessor: (a) => queueName(this.cc.queues(), a.queueId) },
        { key: 'callsToday', header: t('agents.columns.calls') },
        { key: 'aht', header: t('agents.columns.aht'), cell: this.ahtCell() },
        { key: 'actions', header: t('agents.setStatus'), sortable: false, cell: this.actionsCell() },
      ])
    );
  }

  changeStatus(a: Agent, e: Event) {
    const s = (e.target as HTMLSelectElement).value as AgentStatus;
    this.cc.setAgentStatus(a.id, s);
    this.ui.notify(this.transloco.translate('agents.statusChanged', { status: this.transloco.translate('statuses.' + s) }), 'success');
  }

  constructor() {
    usePageTitle('agents.title');
  }
}
