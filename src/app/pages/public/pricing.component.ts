import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

const PLANS = [
  { key: 'starter', price: 29, popular: false },
  { key: 'pro', price: 59, popular: true },
  { key: 'enterprise', price: 99, popular: false },
];
const FEATS = ['f1', 'f2', 'f3', 'f4'];

@Component({
  selector: 'app-pricing-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('pricing.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('pricing.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-3">
        @for (p of plans; track p.key) {
          <div
            [class]="
              'surface-card relative flex flex-col rounded-2xl border p-7 ' +
              (p.popular ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : '')
            "
          >
            @if (p.popular) {
              <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                {{ t('pricing.popular') }}
              </span>
            }
            <h3 class="text-lg font-semibold text-heading">{{ t('pricing.plans.' + p.key + '.name') }}</h3>
            <p class="mt-1 text-sm text-muted">{{ t('pricing.plans.' + p.key + '.desc') }}</p>
            <div class="mt-5 flex items-end gap-1">
              <span class="text-4xl font-bold text-heading">\${{ p.price }}</span>
              <span class="mb-1 text-sm text-muted">{{ t('pricing.perAgent') }}</span>
            </div>
            <ul class="mt-6 flex-1 space-y-3">
              @for (f of feats; track f) {
                <li class="flex items-center gap-2 text-sm text-body">
                  <app-icon name="check-circle" [size]="16" class="text-success-500" />
                  {{ t('pricing.plans.' + p.key + '.' + f) }}
                </li>
              }
            </ul>
            <a
              routerLink="/registro"
              [class]="
                'mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-semibold transition ' +
                (p.popular
                  ? 'bg-brand-500 text-white hover:bg-brand-600'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ t('pricing.cta') }}
            </a>
          </div>
        }
      </div>
    </div>
  `,
})
export class PricingPageComponent {
  readonly plans = PLANS;
  readonly feats = FEATS;
  constructor() {
    usePageTitle('nav.pricing');
  }
}
