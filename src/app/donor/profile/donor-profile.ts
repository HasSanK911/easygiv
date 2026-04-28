import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { CardModule } from 'primeng/card';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-donor-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToggleSwitchModule, CardModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Profile & settings</h1>
        <div class="crumbs">Manage your account preferences.</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px;">
      <div class="eg-card">
        <h3>Account information</h3>
        <form [formGroup]="form">
          <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block; font-weight:600; margin-bottom: 6px;">Full name</label>
            <input pInputText formControlName="name" style="width: 100%;" />
          </div>
          <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block; font-weight:600; margin-bottom: 6px;">Email</label>
            <input pInputText formControlName="email" style="width: 100%;" />
          </div>
          <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block; font-weight:600; margin-bottom: 6px;">Phone</label>
            <input pInputText formControlName="phone" style="width: 100%;" />
          </div>
          <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block; font-weight:600; margin-bottom: 6px;">Nationality</label>
            <input pInputText formControlName="nationality" style="width: 100%;" />
          </div>
          <p-button label="Save changes" styleClass="p-button-primary"></p-button>
        </form>
      </div>

      <div class="eg-card">
        <h3>Preferences</h3>
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid #e5e7eb;">
          <div>
            <div style="font-weight: 600;">Donate anonymously by default</div>
            <div class="muted" style="font-size: 0.82rem;">You can override this on each donation.</div>
          </div>
          <p-toggleswitch [(ngModel)]="anonymous" name="anonymous"></p-toggleswitch>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid #e5e7eb;">
          <div>
            <div style="font-weight: 600;">Email me when followed categories get new requests</div>
          </div>
          <p-toggleswitch [(ngModel)]="emailFollow" name="emailFollow"></p-toggleswitch>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 0;">
          <div>
            <div style="font-weight: 600;">SMS for fund release confirmations</div>
          </div>
          <p-toggleswitch [(ngModel)]="smsRelease" name="smsRelease"></p-toggleswitch>
        </div>

        <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 8px; display: flex; gap: 8px;">
          <p-button label="Change password" icon="pi pi-key" severity="secondary" [outlined]="true"></p-button>
          <p-button label="Sign out" icon="pi pi-sign-out" severity="danger" [text]="true" (onClick)="auth.logout()"></p-button>
        </div>
      </div>
    </div>
  `,
})
export class DonorProfile {
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  anonymous = false;
  emailFollow = true;
  smsRelease = true;

  form = this.fb.nonNullable.group({
    name: [this.auth.user()?.name ?? ''],
    email: [this.auth.user()?.email ?? ''],
    phone: [this.auth.user()?.phone ?? ''],
    nationality: [this.auth.user()?.nationality ?? ''],
  });
}
