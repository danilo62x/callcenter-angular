import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { CallDirection } from '@app/data/types';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-direction-icon',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="
        'inline-flex items-center gap-1.5 ' +
        (inbound ? 'text-success-600 dark:text-success-500' : 'text-brand-600 dark:text-brand-400')
      "
    >
      <app-icon [name]="inbound ? 'phone-incoming' : 'phone-outgoing'" [size]="size" />
      @if (withLabel) { <span class="text-sm">{{ 'direction.' + direction | transloco }}</span> }
    </span>
  `,
})
export class DirectionIconComponent {
  @Input({ required: true }) direction!: CallDirection;
  @Input() withLabel = false;
  @Input() size = 16;

  get inbound() {
    return this.direction === 'inbound';
  }
}
