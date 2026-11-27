import { ChangeDetectionStrategy, Component, Input, OnDestroy, inject, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { formatDuration } from '@app/lib/format';
import { IconComponent } from '../ui/icon-base.component';

// Deterministic faux waveform bars.
const BARS = Array.from({ length: 48 }, (_, i) => 25 + Math.round(Math.abs(Math.sin(i * 1.7) * 70)));

/** Non-functional mock recording player: waveform + play/seek bar. */
@Component({
  selector: 'app-recording-player',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-xl border p-4" *transloco="let t">
      <div class="flex items-center gap-3">
        <button
          type="button"
          (click)="toggle()"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          [attr.aria-label]="t('calls.playRecording')"
        >
          <app-icon [name]="playing() ? 'pause' : 'play'" [size]="18" />
        </button>

        <div
          class="relative flex h-10 flex-1 items-center gap-[2px] overflow-hidden"
          role="slider"
          [attr.aria-valuenow]="progressRounded()"
          (click)="seek($event)"
        >
          @for (h of bars; track $index) {
            <span
              [class]="
                'w-full rounded-full ' +
                (($index / bars.length) * 100 <= progress() ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')
              "
              [style.height]="h + '%'"
            ></span>
          }
        </div>

        <span class="shrink-0 font-mono text-xs text-muted">
          {{ formatDuration(pos()) }} / {{ formatDuration(duration) }}
        </span>
      </div>
    </div>
  `,
})
export class RecordingPlayerComponent implements OnDestroy {
  /** total recording length in seconds (mock) */
  @Input({ required: true }) duration!: number;

  readonly bars = BARS;
  readonly playing = signal(false);
  readonly pos = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  protected formatDuration = formatDuration;

  readonly progress = () => (this.duration ? (this.pos() / this.duration) * 100 : 0);
  readonly progressRounded = () => Math.round(this.progress());

  toggle() {
    if (this.pos() >= this.duration) this.pos.set(0);
    const next = !this.playing();
    this.playing.set(next);
    this.stop();
    if (next) {
      this.timer = setInterval(() => {
        this.pos.update((p) => {
          if (p >= this.duration) {
            this.playing.set(false);
            this.stop();
            return this.duration;
          }
          return p + 1;
        });
      }, 250);
    }
  }

  seek(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    this.pos.set(Math.round(ratio * this.duration));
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
