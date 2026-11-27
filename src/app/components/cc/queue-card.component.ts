import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Queue } from '@app/data/types';
import { formatDurationShort, percent } from '@app/lib/format';
import { IconComponent } from '../ui/icon-base.component';

function slaColor(level: number) {
  if (level >= 90) return 'bg-success-500';
  if (level >= 80) return 'bg-warning-500';
  return 'bg-error-500';
}

@Component({
  selector: 'app-queue-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-5" *transloco="let t">
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-3">
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl text-white"
            [style.backgroundColor]="queue.color"
          >
            <app-icon name="headset" [size]="20" />
          </span>
          <div>
            <p class="text-sm font-semibold text-heading">{{ queue.name }}</p>
            <p class="text-xs text-muted">{{ queue.agents }} {{ t('queues.agents').toLowerCase() }}</p>
          </div>
        </div>
        <div class="text-right">
          <p class="text-2xl font-bold text-heading">{{ queue.waiting }}</p>
          <p class="text-xs text-muted">{{ t('queues.waiting').toLowerCase() }}</p>
        </div>
      </div>

      <div class="mt-4">
        <div class="mb-1.5 flex items-center justify-between text-xs">
          <span class="text-muted">{{ t('queues.serviceLevel') }}</span>
          <span class="font-medium text-heading">{{ percent(queue.serviceLevel) }}</span>
        </div>
        <div class="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div [class]="'h-full rounded-full ' + slaColor(queue.serviceLevel)" [style.width]="queue.serviceLevel + '%'"></div>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <app-icon name="clock" [size]="13" />
          {{ t('queues.longestWait') }}: {{ queue.longestWait ? formatDurationShort(queue.longestWait) : '—' }}
        </span>
        <span>SLA &lt; {{ queue.slaTarget }}s</span>
      </div>
    </div>
  `,
})
export class QueueCardComponent {
  @Input({ required: true }) queue!: Queue;

  protected slaColor = slaColor;
  protected percent = percent;
  protected formatDurationShort = formatDurationShort;
}
