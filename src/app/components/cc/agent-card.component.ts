import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Agent } from '@app/data/types';
import { formatDurationShort } from '@app/lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusDotComponent } from './status-dot.component';

@Component({
  selector: 'app-agent-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent, StatusDotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex items-center gap-3 rounded-xl border p-3" *transloco="let t">
      <app-avatar [src]="agent.avatar" [name]="agent.name" size="md" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="truncate text-sm font-semibold text-heading">{{ agent.name }}</p>
          <app-status-dot [status]="agent.status" size="sm" />
        </div>
        <p class="text-xs text-muted">
          {{ t('statuses.' + agent.status) }}{{ queueName ? ' · ' + queueName : '' }}
        </p>
      </div>
      <div class="hidden shrink-0 text-right sm:block">
        <span class="flex items-center justify-end gap-1 text-xs text-muted">
          <app-icon name="hash" [size]="12" /> {{ agent.extension }}
        </span>
        <span class="text-xs text-muted">
          {{ agent.callsToday }} · {{ agent.aht ? formatDurationShort(agent.aht) : '—' }}
        </span>
      </div>
    </div>
  `,
})
export class AgentCardComponent {
  @Input({ required: true }) agent!: Agent;
  @Input() queueName?: string;

  protected formatDurationShort = formatDurationShort;
}
