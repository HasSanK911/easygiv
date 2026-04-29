import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/services/auth.service';
import { UserStoreService } from '../../core/services/user-store.service';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';
import { BankDetails, BankDetailsComponent } from '../../shared/components/bank-details/bank-details.component';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule,
    TextareaModule, TooltipModule, TagModule, ImageUploadComponent, BankDetailsComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>My profile</h1>
        <div class="crumbs">Update your contact info, social links and Easygiv platform bank account.</div>
      </div>
      <p-tag [value]="auth.user()?.adminLevel || 'admin'" severity="warn" icon="pi pi-shield"></p-tag>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 18px;">
      <div class="eg-card" style="text-align: center;">
        <app-image-upload [(ngModel)]="avatarUrl" helpText="JPG/PNG up to 5MB"></app-image-upload>
        <h3 style="margin: 12px 0 4px;">{{ auth.user()?.name }}</h3>
        <p class="muted" style="margin: 0; font-size: 0.85rem; text-transform: capitalize;">{{ auth.user()?.adminLevel }} administrator</p>
      </div>

      <div class="eg-card">
        <h3>Contact info</h3>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <label>Full name</label>
              <input pInputText formControlName="name" />
            </div>
            <div>
              <label>Email</label>
              <input pInputText formControlName="email" type="email" />
            </div>
            <div>
              <label>Phone</label>
              <input pInputText formControlName="phone" />
            </div>
            <div>
              <label>City</label>
              <input pInputText formControlName="city" />
            </div>
            <div style="grid-column: 1 / -1;">
              <label>Office address</label>
              <textarea pTextarea formControlName="address" rows="2"></textarea>
            </div>
          </div>

          <h4 style="margin: 18px 0 8px;">Social media</h4>
          <div formGroupName="social" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><label><i class="pi pi-facebook" style="margin-right:6px;"></i>Facebook</label><input pInputText formControlName="facebook" placeholder="https://facebook.com/easygiv" /></div>
            <div><label><i class="pi pi-twitter" style="margin-right:6px;"></i>Twitter / X</label><input pInputText formControlName="twitter" /></div>
            <div><label><i class="pi pi-instagram" style="margin-right:6px;"></i>Instagram</label><input pInputText formControlName="instagram" /></div>
            <div><label><i class="pi pi-linkedin" style="margin-right:6px;"></i>LinkedIn</label><input pInputText formControlName="linkedin" /></div>
            <div><label><i class="pi pi-youtube" style="margin-right:6px;"></i>YouTube</label><input pInputText formControlName="youtube" /></div>
            <div><label><i class="pi pi-whatsapp" style="margin-right:6px;"></i>WhatsApp</label><input pInputText formControlName="whatsapp" /></div>
          </div>

          <div style="margin-top: 18px; display: flex; gap: 10px;">
            <p-button type="submit" label="Save changes" icon="pi pi-save" styleClass="p-button-primary"></p-button>
          </div>
        </form>
      </div>
    </div>

    <div style="margin-top: 18px;">
      <app-bank-details [value]="bank" (save)="onBankSave($event)"></app-bank-details>
    </div>
  `,
  styles: [`
    label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    input, textarea { width: 100%; }
  `],
})
export class AdminProfile implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(UserStoreService);
  auth = inject(AuthService);

  avatarUrl = '';
  bank: BankDetails | null = null;

  form = this.fb.nonNullable.group({
    name: [''],
    email: [''],
    phone: [''],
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
