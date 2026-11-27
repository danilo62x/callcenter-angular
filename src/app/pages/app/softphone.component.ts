import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CcService } from '@app/core/services/cc.service';
import { UiService } from '@app/core/services/ui.service';
import { CURRENT_AGENT_ID } from '@app/data/mock';
import type { AgentStatus, Disposition } from '@app/data/types';
import { formatDurationShort } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { SoftphoneComponent } from '@app/components/cc/softphone.component';
import { DispositionFormComponent } from '@app/components/cc/disposition-form.component';
import { CallRowComponent } from '@app/components/cc/call-row.component';
import { StatusDotComponent } from '@app/components/cc/status-dot.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STATUS_OPTIONS: AgentStatus[] = ['available', 'paused', 'offline'];

@Component({
  selector: 'app-softphone-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    SoftphoneComponent,
    DispositionFormComponent,
    CallRowComponent,
    StatusDotComponent,
    AvatarComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('softphone.title')" [subtitle]="t('softphone.subtitle')" />

      <div class="grid grid-cols-1 gap-5 xl:grid-cols-[380px_1fr]">
        <!-- Left: softphone + my status -->
        <div class="space-y-5">
          <app-softphone />

          <div class="surface-card rounded-2xl border p-5">
            <div class="flex items-center gap-3">
              <app-avatar [src]="me().avatar" [name]="me().name" size="md" />
              <div class="flex-1">
                <p class="text-sm font-semibold text-heading">{{ me().name }}</p>
                <p class="flex items-center gap-1.5 text-xs text-muted">
                  <app-icon name="hash" [size]="12" /> {{ me().extension }}
                </p>
              </div>
              <app-status-dot [status]="me().status" />
            </div>
            <p class="mt-4 mb-2 text-xs font-medium uppercase tracking-wide text-muted">{{ t('softphone.myStatus') }}</p>
            <div class="flex gap-2">
              @for (s of statusOptions; track s) {
                <button
                  type="button"
                  (click)="cc.setAgentStatus(me().id, s)"
                  [class]="
                    'flex-1 rounded-lg border px-2 py-2 text-xs font-medium transition ' +
                    (me().status === s
                      ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-400'
                      : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-white/5')
                  "
                >
                  {{ t('statuses.' + s) }}
                </button>
              }
            </div>
          </div>
        </div>

        <!-- Right: contact data, notes/disposition, next in queue -->
        <div class="space-y-5">
          <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div class="surface-card rounded-2xl border p-5">
              <h3 class="text-base font-semibold text-heading">{{ t('softphone.contactData') }}</h3>
              @if (cc.activeCall(); as ac) {
                <div class="mt-4 flex items-center gap-3">
                  <app-avatar [name]="ac.contactName || '#'" size="lg" />
                  <div>
                    <p class="text-base font-semibold text-heading">{{ ac.contactName || t('softphone.unknownContact') }}</p>
                    <p class="text-sm text-muted">{{ ac.number }}</p>
                  </div>
                </div>
              } @else {
                <p class="mt-4 text-sm text-muted">{{ t('softphone.idle') }}</p>
              }

              <div class="mt-5">
                <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{{ t('softphone.history') }}</p>
                @if (history().length === 0) {
                  <p class="text-sm text-muted">{{ t('softphone.noHistory') }}</p>
                } @else {
                  <div class="-mx-2">
                    @for (c of history(); track c.id) {
                      <app-call-row [call]="c" [lang]="lang()" [compact]="true" />
                    }
                  </div>
                }
              </div>
            </div>

            <div class="surface-card rounded-2xl border p-5">
              <h3 class="mb-4 text-base font-semibold text-heading">{{ t('disposition.label') }}</h3>
              <app-disposition-form
                [initialDisposition]="''"
                [initialNotes]="''"
                [disabled]="!cc.activeCall()"
                (submitted)="handleDisposition($event)"
              />
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-5">
            <h3 class="text-base font-semibold text-heading">{{ t('softphone.nextInQueue') }}</h3>
            @if (nextInQueue().length === 0) {
              <p class="mt-4 text-sm text-muted">{{ t('softphone.queueEmpty') }}</p>
            } @else {
              <ul class="mt-4 divide-y divide-themed">
                @for (c of nextInQueue(); track c.id) {
                  <li class="flex items-center gap-3 py-3">
                    <span class="flex h-9 w-9 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                      <app-icon name="phone-incoming" [size]="16" />
                    </span>
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-medium text-heading">{{ c.contactName || c.number }}</p>
                      <p class="text-xs text-muted">
                        {{ queueNameFor(c.queueId) }} · {{ t('softphone.waitingSince') }} {{ formatDurationShort(c.waitTime) }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="cc.startCall(c.number, { contactName: c.contactName, direction: 'inbound', queueId: c.queueId })"
                      class="flex h-9 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-xs font-medium text-white transition hover:bg-success-600"
                    >
                      <app-icon name="phone" [size]="14" />
                      {{ t('softphone.answer') }}
                    </button>
                  </li>
                }
              </ul>
            }
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class SoftphonePageComponent {
  protected cc = inject(CcService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly statusOptions = STATUS_OPTIONS;
  protected formatDurationShort = formatDurationShort;

  readonly lang = computed(() => this.transloco.getActiveLang());

  readonly me = computed(() => {
    const agents = this.cc.agents();
    return agents.find((a) => a.id === CURRENT_AGENT_ID) ?? agents[0];
  });

  readonly history = computed(() => {
    const ac = this.cc.activeCall();
    if (!ac?.number) return [];
    return this.cc.calls().filter((c) => c.number === ac.number && c.id !== ac.id).slice(0, 4);
  });

  readonly nextInQueue = computed(() =>
    this.cc.calls().filter((c) => c.status === 'ringing' && c.direction === 'inbound').slice(0, 5)
  );

  queueNameFor(id: number) {
    return this.cc.queues().find((q) => q.id === id)?.name ?? '';
  }

  handleDisposition(e: { disposition: Disposition; notes: string }) {
    const ac = this.cc.activeCall();
    if (ac) this.cc.setCallDisposition(ac.id, e.disposition, e.notes);
    this.ui.notify(this.transloco.translate('softphone.dispositionSaved'), 'success');
  }

  constructor() {
    usePageTitle('softphone.title');
  }
}
