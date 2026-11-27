import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { UiService } from '@app/core/services/ui.service';
import { FormFieldComponent } from '@app/components/ui/form-field.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('contact.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div class="space-y-4">
          @for (i of info(t); track i.label) {
            <div class="surface-card flex items-start gap-4 rounded-2xl border p-5">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="i.icon" [size]="20" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ i.label }}</p>
                <p class="mt-0.5 text-sm text-muted">{{ i.value }}</p>
              </div>
            </div>
          }
        </div>

        <div class="surface-card rounded-2xl border p-6 md:p-8">
          <form class="space-y-5" [formGroup]="form" (ngSubmit)="submit(t)">
            <div class="grid gap-5 sm:grid-cols-2">
              <app-form-field [control]="$any(form.controls.name)" name="name" [label]="t('contact.form.name')" placeholder="Maria Silva" [errorText]="t('contact.form.errors.name')" />
              <app-form-field [control]="$any(form.controls.email)" name="email" type="email" [label]="t('contact.form.email')" placeholder="seu@email.com" [errorText]="t('contact.form.errors.email')" />
            </div>
            <app-form-field [control]="$any(form.controls.subject)" name="subject" [label]="t('contact.form.subject')" [placeholder]="t('contact.form.subject')" [errorText]="t('contact.form.errors.subject')" />
            <app-form-field [control]="$any(form.controls.message)" control-type="textarea" name="message" [label]="t('contact.form.message')" [rows]="5" [placeholder]="t('contact.form.message')" [errorText]="t('contact.form.errors.message')" />
            <button
              type="submit"
              [disabled]="submitting()"
              class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
            >
              {{ submitting() ? t('contact.form.sending') : t('contact.form.send') }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  readonly submitting = signal(false);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  info(t: (k: string) => string) {
    return [
      { icon: 'mail', label: t('contact.info.email'), value: 'vendas@nimbuscall.com' },
      { icon: 'phone', label: t('contact.info.phone'), value: '+55 11 4000-1234' },
      { icon: 'map-pin', label: t('contact.info.address'), value: t('contact.info.addressValue') },
    ];
  }

  submit(t: (k: string) => string) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    setTimeout(() => {
      this.ui.notifySuccess(t('contact.form.success'));
      this.form.reset({ name: '', email: '', subject: '', message: '' });
      this.submitting.set(false);
    }, 500);
  }

  constructor() {
    usePageTitle('contact.title');
  }
}
