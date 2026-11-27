import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Disposition } from '@app/data/types';
import { FormFieldComponent } from '../ui/form-field.component';
import { IconComponent } from '../ui/icon-base.component';

const OPTIONS: Exclude<Disposition, ''>[] = ['sale', 'callback', 'resolved', 'not-interested', 'no-answer', 'voicemail'];

/** Wrap-up form: disposition (tabulação) + free-text notes. */
@Component({
  selector: 'app-disposition-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()" *transloco="let t">
      <app-form-field
        [control]="$any(form.controls.disposition)"
        control-type="select"
        name="disposition"
        [label]="t('disposition.label')"
        [errorText]="t('disposition.placeholder')"
      >
        <option value="">{{ t('disposition.placeholder') }}</option>
        @for (o of options; track o) {
          <option [value]="o">{{ t('disposition.' + o) }}</option>
        }
      </app-form-field>

      <app-form-field
        [control]="$any(form.controls.notes)"
        control-type="textarea"
        name="notes"
        [label]="t('softphone.notes')"
        [rows]="4"
        [placeholder]="t('softphone.notesPlaceholder')"
      />

      <button
        type="submit"
        [disabled]="disabled"
        class="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <app-icon name="check" [size]="16" />
        {{ t('softphone.saveDisposition') }}
      </button>
    </form>
  `,
})
export class DispositionFormComponent implements OnChanges {
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  @Input() initialDisposition: Disposition = '';
  @Input() initialNotes = '';
  @Input() disabled = false;
  @Output() submitted = new EventEmitter<{ disposition: Disposition; notes: string }>();

  readonly options = OPTIONS;

  form = this.fb.nonNullable.group({
    disposition: ['' as Disposition, Validators.required],
    notes: [''],
  });

  ngOnChanges() {
    this.form.reset({ disposition: this.initialDisposition, notes: this.initialNotes });
    if (this.disabled) this.form.disable();
    else this.form.enable();
  }

  submit() {
    if (this.disabled) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { disposition, notes } = this.form.getRawValue();
    this.submitted.emit({ disposition, notes });
  }
}
