import { ChangeDetectionStrategy, Component, computed, inject, viewChild, TemplateRef, AfterViewInit, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CcService } from '@app/core/services/cc.service';
import type { Call, CallDirection, CallStatus, Disposition } from '@app/data/types';
import { filterCalls, agentName, queueName } from '@app/data/query';
import { formatDuration, formatTime } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { DrawerComponent } from '@app/components/ui/drawer.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { DirectionIconComponent } from '@app/components/cc/direction-icon.component';
import { StatusPillComponent } from '@app/components/cc/status-pill.component';
import { RecordingPlayerComponent } from '@app/components/cc/recording-player.component';
import { DispositionFormComponent } from '@app/components/cc/disposition-form.component';

const STATUSES: CallStatus[] = ['ringing', 'in-progress', 'completed', 'abandoned', 'missed'];

@Component({
  selector: 'app-calls-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    DrawerComponent,
    BadgeComponent,
    AvatarComponent,
    IconComponent,
    DirectionIconComponent,
    StatusPillComponent,
    RecordingPlayerComponent,
    DispositionFormComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('calls.title')" [subtitle]="t('calls.subtitle')" />

      <!-- Filter bar -->
      <div class="surface-card mb-5 flex flex-wrap items-center gap-3 rounded-xl border p-4">
        <span class="flex items-center gap-1.5 text-sm font-medium text-muted">
          <app-icon name="filter" [size]="16" />
        </span>
        <select [class]="selectClass" [value]="filters().direction" (change)="setDirection($event)">
          <option value="">{{ t('calls.filters.direction') }}: {{ t('common.all') }}</option>
          <option value="inbound">{{ t('direction.inbound') }}</option>
          <option value="outbound">{{ t('direction.outbound') }}</option>
        </select>
        <select [class]="selectClass" [value]="filters().status" (change)="setStatus($event)">
          <option value="">{{ t('calls.filters.status') }}: {{ t('common.all') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('callStatus.' + s) }}</option>
          }
        </select>
        <select [class]="selectClass" [value]="filters().queueId" (change)="setQueue($event)">
          <option value="">{{ t('calls.filters.queue') }}: {{ t('common.all') }}</option>
          @for (q of queues(); track q.id) {
            <option [value]="q.id">{{ q.name }}</option>
          }
        </select>
        <select [class]="selectClass" [value]="filters().period" (change)="setPeriod($event)">
          <option value="">{{ t('calls.filters.period') }}: {{ t('common.all') }}</option>
          <option value="today">{{ t('common.today') }}</option>
          <option value="7d">{{ t('common.last7') }}</option>
          <option value="30d">{{ t('common.last30') }}</option>
        </select>
        <button
          type="button"
          (click)="cc.resetCallFilters()"
          class="ml-auto rounded-lg border border-themed px-3 py-2 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ t('common.clear') }}
        </button>
      </div>

      @if (columns()) {
        <app-data-table [columns]="columns()!" [data]="rows()" [pageSize]="10" [searchable]="false" />
      }

      <app-drawer [open]="!!selected()" (closed)="selected.set(null)" [title]="t('calls.detailTitle')" width="max-w-lg">
        @if (selected(); as s) {
          <div class="space-y-6">
            <div class="flex items-center gap-3">
              <app-avatar [name]="s.contactName || '#'" size="lg" />
              <div class="flex-1">
                <p class="text-lg font-semibold text-heading">{{ s.contactName || t('calls.noContact') }}</p>
                <p class="text-sm text-muted">{{ s.number }}</p>
              </div>
              <app-direction-icon [direction]="s.direction" [size]="22" />
            </div>

            <div class="grid grid-cols-2 gap-3 text-sm">
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.columns.status') }}</p>
                <div class="mt-1 font-medium text-heading"><app-status-pill [status]="s.status" /></div>
              </div>
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.columns.queue') }}</p>
                <div class="mt-1 font-medium text-heading">{{ queueName(queues(), s.queueId) }}</div>
              </div>
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.columns.agent') }}</p>
                <div class="mt-1 font-medium text-heading">{{ agentName(agents(), s.agentId) }}</div>
              </div>
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.columns.duration') }}</p>
                <div class="mt-1 font-medium text-heading"><span class="font-mono">{{ formatDuration(s.duration) }}</span></div>
              </div>
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.waitTime') }}</p>
                <div class="mt-1 font-medium text-heading"><span class="font-mono">{{ formatDuration(s.waitTime) }}</span></div>
              </div>
              <div class="surface-card rounded-lg border p-3">
                <p class="text-xs text-muted">{{ t('calls.columns.time') }}</p>
                <div class="mt-1 font-medium text-heading">{{ formatTime(s.startedAt, lang()) }}</div>
              </div>
            </div>

            @if (s.hasRecording) {
              <div>
                <p class="mb-2 text-sm font-medium text-heading">{{ t('calls.recording') }}</p>
                <app-recording-player [duration]="s.duration" />
              </div>
            }

            <div>
              <p class="mb-2 text-sm font-medium text-heading">{{ t('calls.transcript') }}</p>
              <pre class="surface-card whitespace-pre-wrap rounded-xl border p-4 text-xs leading-relaxed text-muted">{{ t('calls.transcriptMock') }}</pre>
            </div>

            <div>
              <p class="mb-3 text-sm font-medium text-heading">{{ t('disposition.label') }}</p>
              @if (s.disposition) {
                <div class="mb-3">
                  <app-badge color="success" icon="check">{{ t('disposition.' + s.disposition) }}</app-badge>
                </div>
              }
              <app-disposition-form
                [initialDisposition]="s.disposition"
                [initialNotes]="s.notes"
                (submitted)="saveDisposition(s, $event)"
              />
            </div>
          </div>
        }
      </app-drawer>

      <ng-template #contactCell let-c>
        <div class="flex items-center gap-2.5">
          <app-avatar [name]="c.contactName || '#'" size="sm" />
          <div>
            <p class="font-medium text-heading">{{ c.contactName || (('calls.noContact') | transloco) }}</p>
            <p class="text-xs text-muted">{{ c.number }}</p>
          </div>
        </div>
      </ng-template>

      <ng-template #directionCell let-c><app-direction-icon [direction]="c.direction" [withLabel]="true" /></ng-template>
      <ng-template #statusCell let-c><app-status-pill [status]="c.status" /></ng-template>
      <ng-template #durationCell let-c><span class="font-mono text-xs">{{ formatDuration(c.duration) }}</span></ng-template>
      <ng-template #timeCell let-c>{{ formatTime(c.startedAt, lang()) }}</ng-template>
      <ng-template #actionsCell let-c>
        <button
          type="button"
          (click)="selected.set(c)"
          class="text-brand-600 hover:text-brand-700"
          [attr.aria-label]="'common.details' | transloco"
        >
          <app-icon name="chevron-right" [size]="18" />
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class CallsPageComponent implements AfterViewInit {
  protected cc = inject(CcService);
  private transloco = inject(TranslocoService);

  protected queues = this.cc.queues;
  protected agents = this.cc.agents;
  protected filters = this.cc.callFilters;
  readonly statuses = STATUSES;
  readonly selected = signal<Call | null>(null);

  protected formatDuration = formatDuration;
  protected formatTime = formatTime;
  protected agentName = agentName;
  protected queueName = queueName;

  readonly selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring';
  readonly lang = computed(() => this.transloco.getActiveLang());

  readonly rows = computed(() => filterCalls(this.cc.calls(), this.filters()));

  private contactCell = viewChild<TemplateRef<{ $implicit: Call }>>('contactCell');
  private directionCell = viewChild<TemplateRef<{ $implicit: Call }>>('directionCell');
  private statusCell = viewChild<TemplateRef<{ $implicit: Call }>>('statusCell');
  private durationCell = viewChild<TemplateRef<{ $implicit: Call }>>('durationCell');
  private timeCell = viewChild<TemplateRef<{ $implicit: Call }>>('timeCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Call }>>('actionsCell');

  readonly columns = signal<DataColumn<Call>[] | null>(null);

  ngAfterViewInit() {
    const t = (k: string) => this.transloco.translate(k);
    Promise.resolve().then(() =>
      this.columns.set([
        { key: 'contactName', header: t('calls.columns.contact'), cell: this.contactCell() },
        { key: 'direction', header: t('calls.columns.direction'), cell: this.directionCell() },
        { key: 'agent', header: t('calls.columns.agent'), accessor: (c) => agentName(this.agents(), c.agentId) },
        { key: 'queue', header: t('calls.columns.queue'), accessor: (c) => queueName(this.queues(), c.queueId) },
        { key: 'status', header: t('calls.columns.status'), cell: this.statusCell() },
        { key: 'duration', header: t('calls.columns.duration'), cell: this.durationCell() },
        { key: 'startedAt', header: t('calls.columns.time'), cell: this.timeCell() },
        { key: 'actions', header: '', sortable: false, cell: this.actionsCell() },
      ])
    );
  }

  setDirection(e: Event) {
    this.cc.setCallFilters({ direction: (e.target as HTMLSelectElement).value as CallDirection | '' });
  }
  setStatus(e: Event) {
    this.cc.setCallFilters({ status: (e.target as HTMLSelectElement).value as CallStatus | '' });
  }
  setQueue(e: Event) {
    const v = (e.target as HTMLSelectElement).value;
    this.cc.setCallFilters({ queueId: v ? Number(v) : '' });
  }
  setPeriod(e: Event) {
    this.cc.setCallFilters({ period: (e.target as HTMLSelectElement).value as 'today' | '7d' | '30d' | '' });
  }

  saveDisposition(call: Call, e: { disposition: Disposition; notes: string }) {
    this.cc.setCallDisposition(call.id, e.disposition, e.notes);
    this.selected.set({ ...call, disposition: e.disposition, notes: e.notes });
  }

  constructor() {
    usePageTitle('calls.title');
  }
}
