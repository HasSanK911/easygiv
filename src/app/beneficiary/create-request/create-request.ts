import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DatePickerModule } from 'primeng/datepicker';
import { FileUploadModule } from 'primeng/fileupload';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MessageModule } from 'primeng/message';
import { MockDataService } from '../../core/services/mock-data.service';
import { Category } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-create-request',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, InputNumberModule, TextareaModule,
    SelectModule, RadioButtonModule, DatePickerModule, FileUploadModule,
    ToggleSwitchModule, MessageModule, PkrCurrencyPipe,
  ],
  templateUrl: './create-request.html',
  styles: [`
    .field-error {
      display: block;
      color: var(--eg-danger, #ef4444);
      font-size: 0.78rem;
      margin-top: 4px;
    }
    .doc-grid {
      margin-top: 14px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 12px;
    }
    .doc-tile {
      position: relative;
      background: #fff;
      border: 1px solid var(--eg-border, #e5e7eb);
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .doc-tile img { width: 100%; height: 110px; object-fit: cover; display: block; }
    .doc-pdf {
      height: 110px; display: grid; place-items: center;
      background: linear-gradient(135deg, #fef2f2, #fee2e2);
      color: #b91c1c;
      font-size: 2.4rem;
    }
    .doc-meta { padding: 10px 12px; font-size: 0.82rem; color: var(--eg-text); display: flex; flex-direction: column; gap: 2px; }
    .doc-meta strong { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .doc-remove {
      position: absolute; top: 6px; right: 6px;
      width: 28px; height: 28px; border-radius: 999px;
      background: rgba(0,0,0,0.55); color: #fff; border: none;
      display: grid; place-items: center; cursor: pointer;
    }
    .doc-remove:hover { background: rgba(239,68,68,0.85); }
  `],
})
export class CreateRequest implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private mock = inject(MockDataService);

  step = signal(1);
  loading = signal(false);
  success = signal(false);
  stepError = signal<string>('');
  categories = signal<Category[]>([]);
  documents: File[] = [];
  docPreviews = signal<{ name: string; sizeKb: number; preview: string | null }[]>([]);

  step1: FormGroup = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(50), Validators.maxLength(2000)]],
    urgency: ['regular', Validators.required],
    targetDate: [null as Date | null],
  });

  step2: FormGroup = this.fb.nonNullable.group(
    {
      categoryId: [null as number | null, Validators.required],
      amountRequested: [5000, [Validators.required, Validators.min(500), Validators.max(1000000)]],
      disbursementMethod: ['platform', Validators.required],
      easypaisaNumber: [''],
      jazzcashNumber: [''],
      isZakatEligible: [false],
    },
    {
      validators: (group) => {
        const method = group.get('disbursementMethod')?.value;
        const errors: Record<string, true> = {};
        const pkRegex = /^03\d{9}$/;
        if (method === 'easypaisa') {
          const v = String(group.get('easypaisaNumber')?.value ?? '').trim();
          if (!v) errors['easypaisaRequired'] = true;
          else if (!pkRegex.test(v)) errors['easypaisaInvalid'] = true;
        }
        if (method === 'jazzcash') {
          const v = String(group.get('jazzcashNumber')?.value ?? '').trim();
          if (!v) errors['jazzcashRequired'] = true;
          else if (!pkRegex.test(v)) errors['jazzcashInvalid'] = true;
        }
        return Object.keys(errors).length ? errors : null;
      },
    },
  );

  isEasypaisaDisbursement = () => this.step2.controls['disbursementMethod'].value === 'easypaisa';
  isJazzcashDisbursement = () => this.step2.controls['disbursementMethod'].value === 'jazzcash';

  walletDisbursementError(): string | null {
    const errs = this.step2.errors ?? {};
    if (errs['easypaisaRequired']) return 'Enter the EasyPaisa number to receive funds on.';
    if (errs['easypaisaInvalid']) return 'EasyPaisa number must be 11 digits starting with 03 (e.g. 03001234567).';
    if (errs['jazzcashRequired']) return 'Enter the JazzCash number to receive funds on.';
    if (errs['jazzcashInvalid']) return 'JazzCash number must be 11 digits starting with 03 (e.g. 03001234567).';
    return null;
  }

  ngOnInit() {
    this.mock.getCategories().subscribe(c => this.categories.set(c));
  }

  onDocs(e: any) {
    this.documents = Array.from(e.files || []);
    this.refreshDocPreviews();
  }

  removeDoc(name: string) {
    this.documents = this.documents.filter(d => d.name !== name);
    this.refreshDocPreviews();
  }

  private refreshDocPreviews() {
    const prev = this.docPreviews();
    this.docPreviews.set(this.documents.map(d => {
      const existing = prev.find(p => p.name === d.name);
      return existing ?? { name: d.name, sizeKb: Math.round(d.size / 1024), preview: null };
    }));

    for (const d of this.documents) {
      if (!d.type.startsWith('image/')) continue;
      const slot = this.docPreviews().find(p => p.name === d.name);
      if (slot && slot.preview) continue;
      const reader = new FileReader();
      reader.onload = () => {
        this.docPreviews.set(this.docPreviews().map(p =>
          p.name === d.name ? { ...p, preview: String(reader.result || '') } : p,
        ));
      };
      reader.readAsDataURL(d);
    }
  }

  showError(form: 'step1' | 'step2', field: string): boolean {
    const ctrl = (form === 'step1' ? this.step1 : this.step2).controls[field];
    return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  categoryName(id: number | null): string {
    if (id == null) return '—';
    return this.categories().find(c => c.id === id)?.name ?? `#${id}`;
  }

  next() {
    const current = this.step();
    this.stepError.set('');
    if (current === 1 && this.step1.invalid) {
      this.step1.markAllAsTouched();
      this.stepError.set('Please fix the highlighted fields before continuing.');
      return;
    }
    if (current === 2 && this.step2.invalid) {
      this.step2.markAllAsTouched();
      this.stepError.set('Please fix the highlighted fields before continuing.');
      return;
    }
    if (current < 4) this.step.set(current + 1);
  }
  prev() {
    this.stepError.set('');
    if (this.step() > 1) this.step.set(this.step() - 1);
  }

  submit() {
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.success.set(true);
    }, 600);
  }
}
