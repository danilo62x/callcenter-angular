import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { CcService } from '@app/core/services/cc.service';
import { UiService } from '@app/core/services/ui.service';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    SwitchToggleComponent,
    AvatarComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />

      <div class="surface-card rounded-2xl border p-5 md:p-6">
        <app-tabs [tabs]="tabs(t)" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div class="max-w-xl space-y-5">
                <div class="flex items-center gap-4">
                  <app-avatar [name]="name() || '?'" size="xl" />
                  <div>
                    <p class="text-base font-semibold text-heading">{{ name() }}</p>
                    <p class="text-sm text-muted">{{ auth.user()?.role }}</p>
                  </div>
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
                  <input [ngModel]="name()" (ngModelChange)="name.set($event)" [class]="field" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                  <input [ngModel]="email()" (ngModelChange)="email.set($event)" [class]="field" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.extension') }}</label>
                  <input [ngModel]="extension()" (ngModelChange)="extension.set($event)" [class]="field" />
                </div>
                <button type="button" (click)="saveProfile()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (1) {
              <div class="max-w-xl space-y-5">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.telephony.sipServer') }}</label>
                  <input [ngModel]="sipServer()" (ngModelChange)="sipServer.set($event)" [class]="field" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.telephony.extension') }}</label>
                    <input [ngModel]="extension()" (ngModelChange)="extension.set($event)" [class]="field" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.telephony.codec') }}</label>
                    <select [ngModel]="codec()" (ngModelChange)="codec.set($event)" [class]="field">
                      <option value="opus">Opus</option>
                      <option value="g711">G.711</option>
                      <option value="g729">G.729</option>
                    </select>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.telephony.autoAnswer') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.telephony.autoAnswerDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="autoAnswer()" (checkedChange)="autoAnswer.set($event)" />
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.telephony.recording') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.telephony.recordingDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="recording()" (checkedChange)="recording.set($event)" />
                </div>
                <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (2) {
              <div class="max-w-xl space-y-3">
                <p class="text-sm text-muted">{{ t('settings.queues.desc') }}</p>
                @for (q of queues(); track q.id) {
                  <div class="surface-card flex items-center justify-between rounded-xl border p-4">
                    <div class="flex items-center gap-3">
                      <span class="flex h-9 w-9 items-center justify-center rounded-lg text-white" [style.backgroundColor]="q.color">
                        <app-icon name="headset" [size]="16" />
                      </span>
                      <div>
                        <p class="text-sm font-medium text-heading">{{ q.name }}</p>
                        <p class="text-xs text-muted">{{ q.agents }} {{ t('queues.agents').toLowerCase() }}</p>
                      </div>
                    </div>
                    <app-switch-toggle [checked]="myQueues().includes(q.id)" (checkedChange)="toggleQueue(q.id)" />
                  </div>
                }
              </div>
            }
            @case (3) {
              <div class="max-w-xl space-y-5">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.notifications.queueAlerts') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.notifications.queueAlertsDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="queueAlerts()" (checkedChange)="queueAlerts.set($event)" />
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.notifications.slaAlerts') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.notifications.slaAlertsDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="slaAlerts()" (checkedChange)="slaAlerts.set($event)" />
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.notifications.campaignAlerts') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.notifications.campaignAlertsDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="campaignAlerts()" (checkedChange)="campaignAlerts.set($event)" />
                </div>
                <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  protected auth = inject(AuthService);
  private cc = inject(CcService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected queues = this.cc.queues;
  readonly field = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';

  readonly tab = signal(0);
  readonly name = signal(this.auth.user()?.name ?? '');
  readonly email = signal(this.auth.user()?.email ?? '');
  readonly extension = signal(this.auth.user()?.extension ?? '');

  readonly sipServer = signal('sip.nimbuscall.com');
  readonly codec = signal('opus');
  readonly autoAnswer = signal(true);
  readonly recording = signal(true);
  readonly queueAlerts = signal(true);
  readonly slaAlerts = signal(true);
  readonly campaignAlerts = signal(false);
  readonly myQueues = signal<number[]>(this.cc.queues().slice(0, 2).map((q) => q.id));

  tabs(t: (k: string) => string): TabItem[] {
    return [
      { label: t('settings.tabs.profile'), icon: 'user' },
      { label: t('settings.tabs.telephony'), icon: 'headset' },
      { label: t('settings.tabs.queues'), icon: 'layers' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  }

  toggleQueue(id: number) {
    this.myQueues.update((prev) => (prev.includes(id) ? prev.filter((q) => q !== id) : [...prev, id]));
  }

  save() {
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.name(), email: this.email(), extension: this.extension() });
    this.save();
  }

  constructor() {
    usePageTitle('settings.title');
  }
}
