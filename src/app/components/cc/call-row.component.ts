import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import type { Call } from '@app/data/types';
import { formatDuration, formatTime } from '@app/lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { DirectionIconComponent } from './direction-icon.component';
import { StatusPillComponent } from './status-pill.component';

/** A single call line — used in panels and recent-call lists. */
@Component({
  selector: 'app-call-row',
  standalone: true,
  imports: [AvatarComponent, DirectionIconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="rowClick.emit()"
      class="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <app-avatar [name]="call.contactName || '#'" size="sm" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <app-direction-icon [direction]="call.direction" [size]="14" />
          <p class="truncate text-sm font-medium text-heading">{{ call.contactName || call.number }}</p>
        </div>
        <p class="truncate text-xs text-muted">
          {{ call.contactName ? call.number : formatTime(call.startedAt, lang) }}
        </p>
      </div>
      <div class="shrink-0 text-right">
        @if (compact) {
          <span class="text-xs font-medium text-muted">{{ formatDuration(call.duration) }}</span>
        } @else {
          <app-status-pill [status]="call.status" />
        }
      </div>
    </button>
  `,
})
export class CallRowComponent {
  @Input({ required: true }) call!: Call;
  @Input() lang = 'pt-BR';
  /** compact variant for sidebars / panels */
  @Input() compact = false;
  @Output() rowClick = new EventEmitter<void>();

  protected formatDuration = formatDuration;
  protected formatTime = formatTime;
}
