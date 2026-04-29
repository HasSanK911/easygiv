import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { CardModule } from 'primeng/card';
import { AuthService } from '../../core/services/auth.service';
import { UserStoreService } from '../../core/services/user-store.service';
import { BankDetails, BankDetailsComponent } from '../../shared/components/bank-details/bank-details.component';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';

@Component({
  selector: 'app-donor-profile',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, SelectModule, ToggleSwitchModule, CardModule,
    BankDetailsComponent, ImageUploadComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Profile &amp; settings</h1>
        <div class="crumbs">Manage your account preferences.</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px;">
      <div class="eg-card">
        <h3>Account information</h3>
        <div style="margin-bottom: 14px;">
          <label class="eg-label">Profile photo</label>
          <app-image-upload [(ngModel)]="avatarUrl" helpText="Square image, at least 256×256."></app-image-upload>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <label class="eg-label">Full name</label>
              <input pInputText formControlName="name" />
            </div>
            <div>
              <label class="eg-label">Email</label>
              <input pInputText formControlName="email" />
            </div>
            <div>
              <label class="eg-label">Phone</label>
              <input pInputText formControlName="phone" />
            </div>
            <div>
              <label class="eg-label">Nationality</label>
              <input pInputText formControlName="nationality" />
            </div>
            <div style="grid-column: 1 / -1;">
              <label class="eg-label">Address</label>
              <input pInputText formControlName="address" />
            </div>
            <div>
              <label class="eg-label">City</label>
              <input pInputText formControlName="city" />
            </div>
          </div>

          <h4 style="margin: 18px 0 8px;">Social media</h4>
          <div formGroupName="social" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><label class="eg-label"><i class="pi pi-facebook" style="margin-right:6px;"></i>Facebook</label><input pInputText formControlName="facebook" placeholder="https://facebook.com/you" /></div>
            <div><label class="eg-label"><i class="pi pi-twitter" style="margin-right:6px;"></i>Twitter / X</label><input pInputText formControlName="twitter" placeholder="https://x.com/you" /></div>
            <div><label class="eg-label"><i class="pi pi-instagram" style="margin-right:6px;"></i>Instagram</label><input pInputText formControlName="instagram" placeholder="https://instagram.com/you" /></div>
            <div><label class="eg-label"><i class="pi pi-linkedin" style="margin-right:6px;"></i>LinkedIn</label><input pInputText formControlName="linkedin" placeholder="https://linkedin.com/in/you" /></div>
            <div><label class="eg-label"><i class="pi pi-youtube" style="margin-right:6px;"></i>YouTube</label><input pInputText formControlName="youtube" /></div>
            <div><label class="eg-label"><i class="pi pi-whatsapp" style="margin-right:6px;"></i>WhatsApp</label><input pInputText formControlName="whatsapp" placeholder="+92 300 1234567" /></div>
          </div>

          <div style="margin-top: 18px;">
            <p-button type="submit" label="Save changes" icon="pi pi-save" styleClass="p-button-primary"></p-button>
          </div>
        </form>
      </div>

      <div style="display: flex; flex-direction: column; gap: 18px;">
        <div class="eg-card">
          <h3>Preferences</h3>
          <div class="pref-row">
            <div>
              <div class="pref-title">Donate anonymously by default</div>
              <div class="muted" style="font-size: 0.82rem;">You can override this on each donation.</div>
            </div>
            <p-toggleswitch [(ngModel)]="anonymous" name="anonymous"></p-toggleswitch>
          </div>
          <div class="pref-row">
            <div><div class="pref-title">Email me when followed categories get new requests</div></div>
            <p-toggleswitch [(ngModel)]="emailFollow" name="emailFollow"></p-toggleswitch>
          </div>
          <div class="pref-row" style="border-bottom: none;">
            <div><div class="pref-title">SMS for fund release confirmations</div></div>
            <p-toggleswitch [(ngModel)]="smsRelease" name="smsRelease"></p-toggleswitch>
          </div>

          <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
            <a routerLink="/donor/change-password">
              <p-button label="Change password" icon="pi pi-key" severity="secondary" [outlined]="true"></p-button>
            </a>
          </div>
        </div>

        <app-bank-details [value]="bank" (save)="onBankSave($event)"></app-bank-details>
      </div>
    </div>
  `,
  styles: [`
    .eg-label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    .pref-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 0; border-bottom: 1px solid #e5e7eb;
    }
    .pref-title { font-weight: 600; }
  `],
})
export class DonorProfile implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(UserStoreService);
  auth = inject(AuthService);

  anonymous = false;
  emailFollow = true;
  smsRelease = true;
  avatarUrl = '';
  bank: BankDetails | null = null;

  form = this.fb.nonNullable.group({
    name: [''],
    email: [''],
    phone: [''],
    nationality: [''],
    address: [''],
    city: [''],
    social: this.fb.nonNullable.group({
      facebook: [''],
      twitter: [''],
      instagram: [''],
      linkedin: [''],
      youtube: [''],
      whatsapp: [''],
    }),
  });

  ngOnInit(): void {
    const u = this.auth.user();
    const p = this.store.profile();
    this.form.patchValue({
      name: u?.name ?? '',
      email: p.email ?? '',
      phone: p.phone ?? '',
      nationality: u?.nationality ?? '',
      address: p.address ?? '',
      city: p.city ?? '',
      social: {
        facebook: p.social?.facebook ?? '',
        twitter: p.social?.twitter ?? '',
        instagram: p.social?.instagram ?? '',
        linkedin: p.social?.linkedin ?? '',
        youtube: p.social?.youtube ?? '',
        whatsapp: p.social?.whatsapp ?? '',
      },
    });
    this.anonymous = !!u?.isAnonymous;
    this.bank = p.bank ?? null;
  }

  save() {
    const v = this.form.getRawValue();
    this.store.saveProfile({
      email: v.email,
      phone: v.phone,
      address: v.address,
      city: v.city,
      social: v.social,
    });
  }

  onBankSave(b: BankDetails) {
    this.bank = b;
    this.store.saveBank(b);
  }
}
