import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnChanges, signal } from '@angular/core';
import { formatDuration } from '@app/lib/format';

/** Live, ticking call duration display. */
@Component({
  selector: 'app-call-timer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="class">{{ display() }}</span>`,
})
export class CallTimerComponent implements OnChanges, OnDestroy {
  /** unix ms the call connected */
  @Input({ required: true }) since!: number;
  /** pause the ticking (e.g. on hold) */
  @Input() paused = false;
  @Input() class = '';

  private now = signal(Date.now());
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly display = () => {
    const seconds = Math.max(0, Math.round((this.now() - this.since) / 1000));
    return formatDuration(seconds);
  };

  ngOnChanges() {
    this.stop();
    this.now.set(Date.now());
    if (!this.paused) {
      this.timer = setInterval(() => this.now.set(Date.now()), 1000);
    }
  }

  ngOnDestroy() {
    this.stop();
  }

  private stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
