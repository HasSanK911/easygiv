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
import { DialogModule } from 'primeng/dialog';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';

const PK_WALLET_REGEX = /^03\d{9}$/;

const otherProofValidator: ValidatorFn = (group) => {
  const method = group.get('paymentMethod')?.value;
  const errors: ValidationErrors = {};
  if (method === 'other') {
    const proof = group.get('proofImage')?.value;
    const ref = String(group.get('reference')?.value ?? '').trim();
    const channel = group.get('otherChannel')?.value;
    if (!channel) errors['otherChannelRequired'] = true;
    if (!proof) errors['proofRequired'] = true;
    if (!ref) errors['referenceRequired'] = true;
    if (channel === 'easypaisa' || channel === 'jazzcash') {
      const wallet = String(group.get('walletNumber')?.value ?? '').trim();
      if (!wallet) errors['walletRequired'] = true;
      else if (!PK_WALLET_REGEX.test(wallet)) errors['walletInvalid'] = true;
    }
  }
  return Object.keys(errors).length ? errors : null;
};

@Component({
  selector: 'app-donor-donate',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, InputNumberModule, TextareaModule,
    RadioButtonModule, ToggleSwitchModule, MessageModule, DialogModule,
    PkrCurrencyPipe, ImageUploadComponent,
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
  showPaypalSoon = signal(false);
  showStripeRedirect = signal(false);
  request = signal<DonationRequest | null>(null);

  quickAmounts = [500, 1000, 2500, 5000, 10000, 25000];

  /** Top-level method picker. EasyPaisa/JazzCash live under "other" → screenshot upload. */
  paymentMethods = [
    { value: 'stripe', label: 'Credit / Debit Card', icon: 'pi-credit-card', sub: 'Visa / Mastercard via Stripe' },
    { value: 'paypal', label: 'PayPal', icon: 'pi-paypal', sub: 'Coming soon' },
    { value: 'other', label: 'Other (manual transfer)', icon: 'pi-mobile', sub: 'EasyPaisa / JazzCash / Bank — upload receipt' },
  ];

  otherChannels = [
    { value: 'easypaisa', label: 'EasyPaisa', icon: 'pi pi-mobile' },
    { value: 'jazzcash', label: 'JazzCash', icon: 'pi pi-mobile' },
    { value: 'bank', label: 'Bank transfer', icon: 'pi pi-building' },
  ];

  form = this.fb.nonNullable.group(
    {
      amount: [1000, [Validators.required, Validators.min(100), Validators.max(1000000)]],
      donationType: ['one-time', Validators.required],
      isAnonymous: [false],
      message: [''],
      paymentMethod: ['stripe', Validators.required],
      otherChannel: [''],
      walletNumber: [''],
      reference: [''],
      proofImage: [''],
    },
    { validators: otherProofValidator },
  );

  isStripe = computed(() => this.method() === 'stripe');
  isOther = computed(() => this.method() === 'other');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.mock.getRequest(id).subscribe(r => this.request.set(r ?? null));
  }

  method(): string {
    return this.form?.controls.paymentMethod.value ?? 'stripe';
  }

  pick(amount: number) { this.form.patchValue({ amount }); }

  pickMethod(value: string) {
    if (value === 'paypal') {
      this.showPaypalSoon.set(true);
      return;
    }
    this.form.patchValue({ paymentMethod: value });
  }

  pickOtherChannel(channel: string) {
    this.form.patchValue({ otherChannel: channel });
  }

  proofError(): string | null {
    const errs = this.form.errors ?? {};
    if (errs['otherChannelRequired']) return 'Pick the channel you used to send the funds.';
    if (errs['walletRequired']) return 'Enter the wallet number you sent from.';
    if (errs['walletInvalid']) return 'Wallet number must be 11 digits starting with 03.';
    if (errs['referenceRequired']) return 'Enter the transaction reference / TID from the receipt.';
    if (errs['proofRequired']) return 'Upload a screenshot of the payment receipt.';
    return null;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const method = this.method();
    if (method === 'stripe') {
      // Real flow: backend creates a Stripe PaymentIntent, returns clientSecret,
      // we'd open the Stripe-hosted Checkout / Elements page. Mocked here as a
      // visible "redirect" dialog for the demo.
      this.showStripeRedirect.set(true);
      this.loading.set(true);
      setTimeout(() => {
        this.loading.set(false);
        this.showStripeRedirect.set(false);
        this.success.set(true);
      }, 1500);
      return;
    }
    if (method === 'other') {
      // Submits the donation in `pending` state with the uploaded screenshot.
      // Finance Admin marks it confirmed once they see the bank/wallet credit.
      this.loading.set(true);
      setTimeout(() => {
        this.loading.set(false);
        this.success.set(true);
      }, 700);
      return;
    }
  }
}
