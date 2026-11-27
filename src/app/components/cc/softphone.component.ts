import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CcService } from '@app/core/services/cc.service';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '../ui/icon-base.component';
import { CallTimerComponent } from './call-timer.component';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

/**
 * Fake softphone: a dial pad plus active-call controls (mute / hold / transfer
 * / end). All call state lives in the `cc` service; nothing actually places a SIP
 * call — the controls toggle service flags and the timer ticks live.
 */
@Component({
  selector: 'app-softphone',
  standalone: true,
  imports: [TranslocoModule, IconComponent, CallTimerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (cc.activeCall(); as ac) {
        @if (ac.status !== 'ended') {
          <!-- Active call view -->
          <div class="surface-card rounded-2xl border p-6 text-center">
            <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon name="phone-call" [size]="28" />
            </span>
            <p class="mt-4 text-lg font-semibold text-heading">{{ ac.contactName || ac.number }}</p>
            <p class="text-sm text-muted">{{ ac.contactName ? ac.number : '' }}</p>

            <div class="mt-3 flex items-center justify-center gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500"></span>
                {{ ac.onHold ? t('softphone.onHold') : t('softphone.onCall') }}
              </span>
              <app-call-timer [since]="ac.connectedAt" [paused]="ac.onHold" class="font-mono text-sm text-heading" />
            </div>

            <div class="mt-6 grid grid-cols-3 gap-3">
              <button type="button" (click)="cc.toggleMute()" [class]="controlClass(ac.muted)">
                <app-icon [name]="ac.muted ? 'mic-off' : 'mic'" [size]="20" />
                {{ ac.muted ? t('softphone.unmute') : t('softphone.mute') }}
              </button>
              <button type="button" (click)="cc.toggleHold()" [class]="controlClass(ac.onHold)">
                <app-icon name="pause" [size]="20" />
                {{ ac.onHold ? t('softphone.resume') : t('softphone.hold') }}
              </button>
              <button type="button" (click)="ui.notify(t('softphone.transfer'), 'info')" [class]="controlClass(false)">
                <app-icon name="transfer" [size]="20" />
                {{ t('softphone.transfer') }}
              </button>
            </div>

            <button
              type="button"
              (click)="end(t)"
              class="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-error-500 text-sm font-semibold text-white transition hover:bg-error-600"
            >
              <app-icon name="phone-off" [size]="18" />
              {{ t('softphone.end') }}
            </button>
          </div>
        } @else {
          <!-- Ended view (brief wrap-up prompt) -->
          <div class="surface-card rounded-2xl border p-6 text-center">
            <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800">
              <app-icon name="phone-off" [size]="28" />
            </span>
            <p class="mt-4 text-lg font-semibold text-heading">{{ t('softphone.ended') }}</p>
            <p class="text-sm text-muted">{{ ac.contactName || ac.number }}</p>
            <button
              type="button"
              (click)="cc.clearActiveCall(); dialed.set('')"
              class="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <app-icon name="dialpad" [size]="18" />
              {{ t('softphone.dialPlaceholder') }}
            </button>
          </div>
        }
      } @else {
        <!-- Idle dial pad -->
        <div class="surface-card rounded-2xl border p-6">
          <div class="flex items-center rounded-xl border border-themed bg-gray-50 px-4 py-3 dark:bg-gray-900">
            <input
              [value]="dialed()"
              (input)="onInput($event)"
              [placeholder]="t('softphone.dialPlaceholder')"
              class="w-full bg-transparent text-center text-2xl font-semibold tracking-widest text-heading outline-none placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-muted"
              (keydown.enter)="placeCall(t)"
            />
            @if (dialed()) {
              <button type="button" (click)="backspace()" class="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label="backspace">
                <app-icon name="backspace" [size]="20" />
              </button>
            }
          </div>

          <div class="mt-5 grid grid-cols-3 gap-3">
            @for (k of keys; track k) {
              <button
                type="button"
                (click)="press(k)"
                class="flex h-14 items-center justify-center rounded-xl border border-themed text-xl font-semibold text-heading transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10"
              >
                {{ k }}
              </button>
            }
          </div>

          <button
            type="button"
            (click)="placeCall(t)"
            [disabled]="!dialed()"
            class="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-success-500 py-3 text-sm font-semibold text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <app-icon name="phone" [size]="18" />
            {{ t('softphone.call') }}
          </button>
        </div>
      }
    </ng-container>
  `,
})
export class SoftphoneComponent {
  protected cc = inject(CcService);
  protected ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly keys = KEYS;
  readonly dialed = signal('');

  press(k: string) {
    this.dialed.update((d) => (d + k).slice(0, 20));
  }
  backspace() {
    this.dialed.update((d) => d.slice(0, -1));
  }
  onInput(e: Event) {
    const v = (e.target as HTMLInputElement).value.replace(/[^0-9*#+]/g, '').slice(0, 20);
    this.dialed.set(v);
  }
  placeCall(t: (k: string) => string) {
    if (!this.dialed()) return;
    this.cc.startCall(this.dialed(), { direction: 'outbound' });
    this.ui.notify(t('softphone.callStarted'), 'success');
  }
  end(t: (k: string) => string) {
    this.cc.endCall();
    this.ui.notify(t('softphone.ended'), 'warning');
  }

  controlClass(active: boolean) {
    return (
      'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ' +
      (active
        ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-400'
        : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-white/5')
    );
  }
}
