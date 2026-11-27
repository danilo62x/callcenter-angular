import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import type { AgentStatus } from '@app/data/types';

const COLOR: Record<AgentStatus, string> = {
  available: 'bg-success-500',
  'on-call': 'bg-brand-500',
  paused: 'bg-warning-500',
  offline: 'bg-gray-400',
};

@Component({
  selector: 'app-status-dot',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'relative inline-flex ' + dim">
      @if (live) {
        <span [class]="'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ' + color"></span>
      }
      <span [class]="'relative inline-flex rounded-full ' + dim + ' ' + color"></span>
    </span>
  `,
})
export class StatusDotComponent {
  @Input({ required: true }) status!: AgentStatus;
  @Input() size: 'sm' | 'md' = 'md';
  /** pulse for the live "on-call" state */
  @Input() pulse = true;

  get dim() {
    return this.size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';
  }
  get color() {
    return COLOR[this.status];
  }
  get live() {
    return this.pulse && this.status === 'on-call';
  }
}
