import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CcService } from '@app/core/services/cc.service';
import { agentStats } from '@app/data/query';
import { percent } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { QueueCardComponent } from '@app/components/cc/queue-card.component';

@Component({
  selector: 'app-queues-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, StatsCardComponent, QueueCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('queues.title')" [subtitle]="t('queues.subtitle')" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('queues.waiting')" [value]="totalWaiting()" icon="clock" accent="warning" />
        <app-stats-card [title]="t('queues.serviceLevel')" [value]="percent(avgSla())" icon="check-circle" accent="success" />
        <app-stats-card [title]="t('statuses.available')" [value]="stats().available" icon="users" accent="brand" />
        <app-stats-card [title]="t('statuses.on-call')" [value]="stats().onCall" icon="phone" accent="info" />
      </div>

      <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        @for (q of queues(); track q.id) {
          <app-queue-card [queue]="q" />
        }
      </div>
    </ng-container>
  `,
})
export class QueuesPageComponent {
  private cc = inject(CcService);
  protected queues = this.cc.queues;
  protected percent = percent;

  readonly totalWaiting = computed(() => this.queues().reduce((s, q) => s + q.waiting, 0));
  readonly avgSla = computed(() => {
    const qs = this.queues();
    return qs.length ? Math.round(qs.reduce((s, q) => s + q.serviceLevel, 0) / qs.length) : 0;
  });
  readonly stats = computed(() => agentStats(this.cc.agents()));

  constructor() {
    usePageTitle('queues.title');
  }
}
