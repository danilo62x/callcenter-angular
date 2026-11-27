import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STATS = [
  { value: '4.2M', key: 'calls' },
  { value: '850+', key: 'clients' },
  { value: '14', key: 'countries' },
  { value: '99.9%', key: 'uptime' },
];
const VALUES = [
  { icon: 'headset', key: 'v1' },
  { icon: 'pie-chart', key: 'v2' },
  { icon: 'shield-check', key: 'v3' },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('about.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('about.subtitle') }}</p>
      </div>

      <div class="surface-card mt-12 rounded-2xl border p-8">
        <h2 class="text-xl font-semibold text-heading">{{ t('about.missionTitle') }}</h2>
        <p class="mt-3 text-muted">{{ t('about.mission') }}</p>
      </div>

      <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        @for (s of stats; track s.key) {
          <div class="surface-card rounded-2xl border p-5 text-center">
            <p class="text-2xl font-bold text-heading sm:text-3xl">{{ s.value }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('about.stats.' + s.key) }}</p>
          </div>
        }
      </div>

      <h2 class="mt-16 text-center text-2xl font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
      <div class="mt-8 grid gap-6 md:grid-cols-3">
        @for (v of values; track v.key) {
          <div class="surface-card rounded-2xl border p-6">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="v.icon" [size]="24" />
            </span>
            <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('about.values.' + v.key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('about.values.' + v.key + '.desc') }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly stats = STATS;
  readonly values = VALUES;
  constructor() {
    usePageTitle('nav.about');
  }
}
