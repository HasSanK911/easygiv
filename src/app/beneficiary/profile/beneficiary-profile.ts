import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/services/auth.service';
import { UserStoreService } from '../../core/services/user-store.service';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';
import { BankDetails, BankDetailsComponent } from '../../shared/components/bank-details/bank-details.component';

@Component({
  selector: 'app-beneficiary-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule,
    ButtonModule, InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TagModule,
    ImageUploadComponent, BankDetailsComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>My profile</h1>
        <div class="crumbs">View and update your account details.</div>
      </div>
      <p-tag value="Verified" severity="success" icon="pi pi-verified"></p-tag>
    </div>

    <div style="display: grid; grid-template-columns: 320px 1fr; gap: 18px; align-items: start;">
      <div class="eg-card identity-card">
        <app-image-upload [(ngModel)]="avatarUrl" helpText="JPG/PNG up to 5MB."></app-image-upload>
        <h3 style="margin: 14px 0 4px;">{{ auth.user()?.name }}</h3>
        <p class="muted" style="margin: 0;">{{ auth.user()?.phone }}</p>
        @if (cnic) { <div class="muted" style="font-size: 0.78rem; margin-top: 8px;">CNIC: {{ cnic }}</div> }

        <div class="quick-stats">
          <div><span>Family size</span><strong>{{ form.controls.familySize.value }}</strong></div>
          <div><span>City</span><strong>{{ form.controls.city.value || '—' }}</strong></div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 18px;">
        <div class="eg-card">
          <h3>Personal information</h3>
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="form-grid">
              <div>
                <label>Full name</label>
                <input pInputText formControlName="fullName" />
              </div>
              <div>
                <label>Phone</label>
                <input pInputText formControlName="phone" />
              </div>
              <div>
                <label>Email</label>
                <input pInputText formControlName="email" type="email" />
              </div>
              <div>
                <label>City</label>
                <input pInputText formControlName="city" />
              </div>
              <div style="grid-column: 1 / -1;">
                <label>Address</label>
                <textarea pTextarea formControlName="address" rows="2"></textarea>
              </div>
              <div>
                <label>Family size</label>
                <p-inputnumber formControlName="familySize" [min]="1" [max]="30" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
              </div>
              <div>
                <label>EasyPaisa wallet</label>
                <input pInputText formControlName="easypaisaNumber" placeholder="03XXXXXXXXX" inputmode="numeric" maxlength="11" />
              </div>
              <div>
                <label>JazzCash wallet</label>
                <input pInputText formControlName="jazzcashNumber" placeholder="03XXXXXXXXX" inputmode="numeric" maxlength="11" />
              </div>
              <div style="grid-column: 1 / -1;">
                <label>Family circumstances</label>
                <textarea pTextarea formControlName="familyCircumstances" rows="4" maxlength="2000"></textarea>
              </div>
            </div>

            <h4 style="margin: 20px 0 8px;">Social media</h4>
            <div formGroupName="social" class="form-grid">
              <div><label><i class="pi pi-facebook"></i> Facebook</label><input pInputText formControlName="facebook" /></div>
              <div><label><i class="pi pi-twitter"></i> Twitter / X</label><input pInputText formControlName="twitter" /></div>
              <div><label><i class="pi pi-instagram"></i> Instagram</label><input pInputText formControlName="instagram" /></div>
              <div><label><i class="pi pi-whatsapp"></i> WhatsApp</label><input pInputText formControlName="whatsapp" /></div>
            </div>

            <div class="anonymous-toggle">
              <div>
                <div style="font-weight: 600;">Anonymous mode</div>
                <div class="muted" style="font-size: 0.82rem;">Hide your name and photo from public requests.</div>
              </div>
              <p-toggleswitch [(ngModel)]="anonymous" name="anonymous" [ngModelOptions]="{ standalone: true }"></p-toggleswitch>
            </div>

            <div style="margin-top: 16px; display: flex; gap: 10px;">
              <p-button type="submit" label="Save changes" icon="pi pi-save" styleClass="p-button-primary"></p-button>
            </div>
          </form>
        </div>

        <app-bank-details [value]="bank" (save)="onBankSave($event)"></app-bank-details>
      </div>
    </div>
  `,
  styles: [`
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-grid label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    .form-grid input, .form-grid textarea { width: 100%; }
    .identity-card { text-align: center; }
    .quick-stats {
      margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--eg-border, #e5e7eb);
      display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
    }
    .quick-stats span { display: block; font-size: 0.78rem; color: var(--eg-muted, #6b7280); }
    .quick-stats strong { color: var(--eg-text, #2d2d2d); font-size: 1rem; }
    .anonymous-toggle {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px; background: #f9fafb; border-radius: 10px; margin-top: 18px;
    }
    @media (max-width: 880px) {
      :host ::ng-deep .page-header + div { grid-template-columns: 1fr !important; }
    }
  `],
})
export class BeneficiaryProfile implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(UserStoreService);
  auth = inject(AuthService);

  anonymous = false;
  avatarUrl = '';
  bank: BankDetails | null = null;
  cnic: string | null = null;

  form = this.fb.nonNullable.group({
    fullName: [''],
    phone: [''],
    email: [''],
    address: [''],
    city: [''],
    familySize: [1],
    familyCircumstances: [''],
    easypaisaNumber: [''],
    jazzcashNumber: [''],
    social: this.fb.nonNullable.group({
      facebook: [''],
      twitter: [''],
      instagram: [''],
      whatsapp: [''],
    }),
  });

  ngOnInit(): void {
    const u = this.auth.user();
    const p = this.store.profile();
    this.form.patchValue({
      fullName: u?.name ?? '',
      phone: p.phone ?? u?.phone ?? '',
      email: p.email ?? u?.email ?? '',
      address: p.address ?? 'House 12, Street 5, Model Town',
      city: p.city ?? 'Lahore',
      familySize: 4,
      familyCircumstances: 'Single mother with 3 dependents.',
      easypaisaNumber: p.extras?.['easypaisaNumber'] ?? '03011112222',
      jazzcashNumber: p.extras?.['jazzcashNumber'] ?? '',
      social: {
        facebook: p.social?.facebook ?? '',
        twitter: p.social?.twitter ?? '',
        instagram: p.social?.instagram ?? '',
        whatsapp: p.social?.whatsapp ?? '',
      },
    });
    this.anonymous = !!u?.isAnonymous;
    this.bank = p.bank ?? null;
    this.cnic = '3520112345671';
  }

  save() {
    const v = this.form.getRawValue();
    this.store.saveProfile({
      email: v.email,
      phone: v.phone,
      address: v.address,
      city: v.city,
      social: v.social,
      extras: {
        easypaisaNumber: v.easypaisaNumber,
        jazzcashNumber: v.jazzcashNumber,
      },
    });
  }

  onBankSave(b: BankDetails) {
    this.bank = b;
    this.store.saveBank(b);
  }
}
