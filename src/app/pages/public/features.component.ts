import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

const FEATURES = [
  { icon: 'layers', key: 'queues' },
  { icon: 'phone-outgoing', key: 'dialer' },
  { icon: 'headset', key: 'softphone' },
  { icon: 'activity', key: 'metrics' },
  { icon: 'voicemail', key: 'recording' },
  { icon: 'link', key: 'integrations' },
];

@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('landing.features.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('landing.features.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (f of features; track f.key) {
          <div class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="f.icon" [size]="24" />
            </span>
            <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('landing.features.items.' + f.key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('landing.features.items.' + f.key + '.desc') }}</p>
          </div>
        }
      </div>

      <div class="mt-16 text-center">
        <a routerLink="/registro" class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
          {{ t('landing.cta.button') }}
          <app-icon name="arrow-right" [size]="18" />
        </a>
      </div>
    </div>
  `,
})
export class FeaturesPageComponent {
  readonly features = FEATURES;
  constructor() {
    usePageTitle('nav.features');
  }
}
