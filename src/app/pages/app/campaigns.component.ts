import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CcService } from '@app/core/services/cc.service';
import { UiService } from '@app/core/services/ui.service';
import type { Campaign, CampaignStatus, ContactOutcome } from '@app/data/types';
import { campaignProgress, queueName } from '@app/data/query';
import { formatDate, formatNumber, percent } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { FormFieldComponent } from '@app/components/ui/form-field.component';

const STATUS_COLOR: Record<CampaignStatus, 'brand' | 'success' | 'warning' | 'gray'> = {
  running: 'success',
  paused: 'warning',
  scheduled: 'brand',
  completed: 'gray',
};

const OUTCOME_COLOR: Record<ContactOutcome, 'brand' | 'success' | 'warning' | 'error' | 'gray'> = {
  pending: 'gray',
  contacted: 'brand',
  converted: 'success',
  failed: 'error',
};

@Component({
  selector: 'app-campaigns-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    ModalComponent,
    BadgeComponent,
    IconComponent,
    FormFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('campaigns.title')" [subtitle]="t('campaigns.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="openCreate()"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" />
          {{ t('campaigns.newCampaign') }}
        </button>
      </app-page-header>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        @for (c of campaigns(); track c.id) {
          <div class="surface-card rounded-2xl border p-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-base font-semibold text-heading">{{ c.name }}</h3>
                <p class="mt-0.5 text-xs text-muted">
                  {{ queueName(queues(), c.queueId) }} · {{ c.callerId }} · {{ formatDate(c.startDate, lang()) }}
                </p>
              </div>
              <app-badge [color]="statusColor[c.status]" [dot]="true">{{ t('campaignStatus.' + c.status) }}</app-badge>
            </div>

            <div class="mt-5">
              <div class="mb-1.5 flex items-center justify-between text-xs">
                <span class="text-muted">{{ t('campaigns.progress') }}</span>
                <span class="font-medium text-heading">
                  {{ formatNumber(c.dialed, lang()) }} / {{ formatNumber(c.total, lang()) }} ({{ percent(progress(c)) }})
                </span>
              </div>
              <div class="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div class="h-full rounded-full bg-brand-500" [style.width]="progress(c) + '%'"></div>
              </div>
            </div>

            <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
              <div>
                <p class="text-xs text-muted">{{ t('campaigns.conversion') }}</p>
                <p class="text-lg font-bold text-success-600 dark:text-success-500">{{ percent(conversion(c)) }}</p>
              </div>
              <div class="flex gap-2">
                <button
                  type="button"
                  (click)="selected.set(c)"
                  class="rounded-lg border border-themed px-3 py-2 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {{ t('common.details') }}
                </button>
                @if (c.status === 'running') {
                  <button
                    type="button"
                    (click)="pause(c)"
                    class="flex items-center gap-1.5 rounded-lg border border-themed px-3 py-2 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <app-icon name="pause" [size]="14" /> {{ t('campaigns.pause') }}
                  </button>
                } @else if (c.status !== 'completed') {
                  <button
                    type="button"
                    (click)="start(c)"
                    class="flex items-center gap-1.5 rounded-lg bg-success-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-success-600"
                  >
                    <app-icon name="play" [size]="14" /> {{ t('campaigns.start') }}
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Create campaign modal -->
      <app-modal [open]="createOpen()" (closed)="createOpen.set(false)" [title]="t('campaigns.newCampaign')" size="md">
        <form class="space-y-4" [formGroup]="form" (ngSubmit)="submitCreate()">
          <app-form-field
            [control]="$any(form.controls.name)"
            name="name"
            [label]="t('campaigns.form.name')"
            placeholder="Black Friday 2026"
            [errorText]="t('campaigns.form.errors.name')"
          />
          <div class="grid grid-cols-2 gap-4">
            <app-form-field
              [control]="$any(form.controls.total)"
              name="total"
              type="number"
              [label]="t('campaigns.form.total')"
              [errorText]="t('campaigns.form.errors.total')"
            />
            <app-form-field
              [control]="$any(form.controls.callerId)"
              name="callerId"
              [label]="t('campaigns.form.callerId')"
              [errorText]="t('campaigns.form.errors.callerId')"
            />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <app-form-field
              [control]="$any(form.controls.queueId)"
              control-type="select"
              name="queueId"
              [label]="t('campaigns.form.queue')"
            >
              @for (q of queues(); track q.id) {
                <option [value]="q.id">{{ q.name }}</option>
              }
            </app-form-field>
            <app-form-field
              [control]="$any(form.controls.startDate)"
              name="startDate"
              type="date"
              [label]="t('campaigns.form.startDate')"
            />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="createOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('common.create') }}
            </button>
          </div>
        </form>
      </app-modal>

      <!-- Campaign contacts modal -->
      <app-modal [open]="!!selected()" (closed)="selected.set(null)" [title]="selected()?.name" [subtitle]="t('campaigns.contactsTitle')" size="lg">
        @if (selected(); as s) {
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('calls.columns.contact') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('softphone.dialPlaceholder') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('calls.columns.status') }}</th>
                  <th class="pb-2 text-right font-medium">{{ t('campaigns.dialed') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (c of contactsFor(s.id); track c.id) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-2.5 pr-4 font-medium text-heading">{{ c.name }}</td>
                    <td class="py-2.5 pr-4 text-muted">{{ c.number }}</td>
                    <td class="py-2.5 pr-4"><app-badge [color]="outcomeColor[c.outcome]" [dot]="true">{{ t('outcome.' + c.outcome) }}</app-badge></td>
                    <td class="py-2.5 text-right text-muted">{{ c.attempts }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class CampaignsPageComponent {
  private cc = inject(CcService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  protected campaigns = this.cc.campaigns;
  protected queues = this.cc.queues;

  readonly statusColor = STATUS_COLOR;
  readonly outcomeColor = OUTCOME_COLOR;
  protected queueName = queueName;
  protected formatDate = formatDate;
  protected formatNumber = formatNumber;
  protected percent = percent;

  readonly createOpen = signal(false);
  readonly selected = signal<Campaign | null>(null);
  readonly lang = computed(() => this.transloco.getActiveLang());

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    total: [500, [Validators.required, Validators.min(1)]],
    callerId: ['+55 11 4000-0000', Validators.required],
    queueId: [this.queues()[0]?.id ?? 1, Validators.required],
    startDate: [new Date().toISOString().slice(0, 10), Validators.required],
  });

  progress(c: Campaign) {
    return campaignProgress(c).progress;
  }
  conversion(c: Campaign) {
    return campaignProgress(c).conversion;
  }
  contactsFor(id: number) {
    return this.cc.contacts().filter((c) => c.campaignId === id);
  }

  openCreate() {
    this.form.reset({
      name: '',
      total: 500,
      callerId: '+55 11 4000-0000',
      queueId: this.queues()[0]?.id ?? 1,
      startDate: new Date().toISOString().slice(0, 10),
    });
    this.createOpen.set(true);
  }

  submitCreate() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.cc.addCampaign({
      name: v.name,
      status: 'scheduled',
      total: Number(v.total),
      queueId: Number(v.queueId),
      startDate: v.startDate,
      callerId: v.callerId,
    });
    this.ui.notify(this.transloco.translate('campaigns.created'), 'success');
    this.createOpen.set(false);
  }

  start(c: Campaign) {
    this.cc.startCampaign(c.id);
    this.ui.notify(this.transloco.translate('campaigns.started'), 'success');
  }
  pause(c: Campaign) {
    this.cc.pauseCampaign(c.id);
    this.ui.notify(this.transloco.translate('campaigns.paused'), 'warning');
  }

  constructor() {
    usePageTitle('campaigns.title');
  }
}
