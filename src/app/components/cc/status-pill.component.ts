import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { CallStatus } from '@app/data/types';
import { BadgeComponent } from '../ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const COLOR: Record<CallStatus, Color> = {
  ringing: 'warning',
  'in-progress': 'brand',
  completed: 'success',
  abandoned: 'error',
  missed: 'gray',
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color" [dot]="true">{{ 'callStatus.' + status | transloco }}</app-badge>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: CallStatus;

  get color(): Color {
    return COLOR[this.status];
  }
}
