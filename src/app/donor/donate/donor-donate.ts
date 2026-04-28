import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MessageModule } from 'primeng/message';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

const PK_WALLET_REGEX = /^03\d{9}$/;

const walletNumberRequired: ValidatorFn = (group) => {
  const method = group.get('paymentMethod')?.value;
  const errors: ValidationErrors = {};
  if (method === 'easypaisa') {
    const v = group.get('easypaisaNumber')?.value;
    if (!v) errors['easypaisaRequired'] = true;
    else if (!PK_WALLET_REGEX.test(String(v).trim())) errors['easypaisaInvalid'] = true;
  }
  if (method === 'jazzcash') {
    const v = group.get('jazzcashNumber')?.value;
    if (!v) errors['jazzcashRequired'] = true;
    else if (!PK_WALLET_REGEX.test(String(v).trim())) errors['jazzcashInvalid'] = true;
  }
  return Object.keys(errors).length ? errors : null;
};

@Component({
  selector: 'app-donor-donate',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, InputNumberModule, TextareaModule,
    RadioButtonModule, ToggleSwitchModule, MessageModule, PkrCurrencyPipe,
  ],
  templateUrl: './donor-donate.html',
})
export class DonorDonate implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private mock = inject(MockDataService);

  loading = signal(false);
  success = signal(false);
  request = signal<DonationRequest | null>(null);

  quickAmounts = [500, 1000, 2500, 5000, 10000, 25000];
  paymentMethods = [
    { value: 'stripe', label: 'Credit / Debit Card', icon: 'pi-credit-card' },
    { value: 'paypal', label: 'PayPal', icon: 'pi-paypal' },
    { value: 'easypaisa', label: 'EasyPaisa', icon: 'pi-mobile' },
    { value: 'jazzcash', label: 'JazzCash', icon: 'pi-mobile' },
  ];

  form = this.fb.nonNullable.group(
    {
      amount: [1000, [Validators.required, Validators.min(100), Validators.max(1000000)]],
      donationType: ['one-time', Validators.required],
      isAnonymous: [false],
      message: [''],
      paymentMethod: ['stripe', Validators.required],
      easypaisaNumber: [''],
      jazzcashNumber: [''],
    },
    { validators: walletNumberRequired },
  );

  isEasypaisa = computed(() => this.method() === 'easypaisa');
  isJazzcash = computed(() => this.method() === 'jazzcash');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.mock.getRequest(id).subscribe(r => this.request.set(r ?? null));
  }

  /** A pure helper used by the template — reads the form's current value lazily. */
  method(): string {
    return this.form?.controls.paymentMethod.value ?? 'stripe';
  }

  pick(amount: number) { this.form.patchValue({ amount }); }

  walletError(): string | null {
    const errs = this.form.errors ?? {};
    if (errs['easypaisaRequired']) return 'Please enter the EasyPaisa number to receive payment confirmation.';
    if (errs['easypaisaInvalid']) return 'EasyPaisa number must be 11 digits and start with 03 (e.g. 03001234567).';
    if (errs['jazzcashRequired']) return 'Please enter the JazzCash number to receive payment confirmation.';
    if (errs['jazzcashInvalid']) return 'JazzCash number must be 11 digits and start with 03 (e.g. 03001234567).';
    return null;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.success.set(true);
    }, 800);
  }
}
