import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { CcService } from '@app/core/services/cc.service';
import { computeMetrics, callsByHour, byDirection, queueStats, queueName } from '@app/data/query';
import type { AgentStatus } from '@app/data/types';
import { formatDurationShort, percent } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { QueueCardComponent } from '@app/components/cc/queue-card.component';
import { AgentCardComponent } from '@app/components/cc/agent-card.component';

const ORDER: Record<AgentStatus, number> = { 'on-call': 0, available: 1, paused: 2, offline: 3 };

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    StatsCardComponent,
    ApexChartComponent,
    QueueCardComponent,
    AgentCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('dashboard.kpis.callsToday')" [value]="m().callsToday" icon="phone" accent="brand" trend="up" trendValue="8%" />
        <app-stats-card [title]="t('dashboard.kpis.waiting')" [value]="m().waiting" icon="clock" accent="warning" />
        <app-stats-card [title]="t('dashboard.kpis.aht')" [value]="formatDurationShort(m().aht)" icon="headset" accent="info" />
        <app-stats-card [title]="t('dashboard.kpis.serviceLevel')" [value]="percent(m().serviceLevel)" icon="check-circle" accent="success" trend="up" trendValue="3%" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byHourTitle') }}</h3>
          <p class="text-sm text-muted">{{ t('dashboard.byHourSubtitle') }}</p>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="byHourSeries()" [options]="byHourOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.directionTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="dirSeries()" [options]="dirOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.queueTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="queueSeries()" [options]="queueOptions()" />
          </div>
        </div>

        <div class="xl:col-span-2">
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.liveQueues') }}</h3>
            <a routerLink="/app/filas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            @for (s of qStats().slice(0, 4); track s.queue.id) {
              <app-queue-card [queue]="s.queue" />
            }
          </div>
        </div>
      </div>

      <div class="mt-5">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.liveAgents') }}</h3>
          <a routerLink="/app/agentes" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (a of liveAgents(); track a.id) {
            <app-agent-card [agent]="a" [queueName]="queueName(queues(), a.queueId)" />
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  protected auth = inject(AuthService);
  private cc = inject(CcService);
  private transloco = inject(TranslocoService);

  protected calls = this.cc.calls;
  protected queues = this.cc.queues;
  protected agents = this.cc.agents;

  protected formatDurationShort = formatDurationShort;
  protected percent = percent;
  protected queueName = queueName;

  readonly m = computed(() => computeMetrics(this.calls(), this.queues(), this.agents()));
  readonly hours = callsByHour();
  readonly qStats = computed(() => queueStats(this.queues(), this.calls()));

  readonly liveAgents = computed(() =>
    [...this.agents()].sort((a, b) => ORDER[a.status] - ORDER[b.status]).slice(0, 6)
  );

  readonly byHourSeries = computed(() => [
    { name: this.transloco.translate('direction.inbound'), data: this.hours.map((h) => h.inbound) },
    { name: this.transloco.translate('direction.outbound'), data: this.hours.map((h) => h.outbound) },
  ]);

  readonly byHourOptions = computed<ApexOptions>(() => ({
    chart: { stacked: false },
    xaxis: { categories: this.hours.map((h) => h.hour) },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#465fff'],
  }));

  readonly dirSeries = computed(() => {
    const d = byDirection(this.calls());
    return [d.inbound, d.outbound];
  });

  readonly dirOptions = computed<ApexOptions>(() => ({
    labels: [this.transloco.translate('direction.inbound'), this.transloco.translate('direction.outbound')],
    legend: { position: 'bottom' },
    colors: ['#12b76a', '#465fff'],
    plotOptions: { pie: { donut: { size: '68%' } } },
  }));

  readonly queueSeries = computed(() =>
    this.queues().map((q) => this.calls().filter((c) => c.queueId === q.id).length)
  );

  readonly queueOptions = computed<ApexOptions>(() => ({
    labels: this.queues().map((q) => q.name),
    legend: { position: 'bottom' },
    colors: this.queues().map((q) => q.color),
    plotOptions: { pie: { donut: { size: '68%' } } },
  }));

  constructor() {
    usePageTitle('dashboard.title');
  }
}
