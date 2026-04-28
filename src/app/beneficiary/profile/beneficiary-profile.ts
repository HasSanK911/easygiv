import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-beneficiary-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ButtonModule, InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TagModule],
  template: `
    <div class="page-header">
      <div>
        <h1>My profile</h1>
        <div class="crumbs">View and update your account details.</div>
      </div>
      <p-tag value="Verified" severity="success" icon="pi pi-verified"></p-tag>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 18px;">
      <div class="eg-card" style="text-align: center;">
        <div style="width: 110px; height: 110px; border-radius: 50%; background: #f3f4f6; margin: 0 auto 14px; display: grid; place-items: center; color: #9ca3af;">
          <i class="pi pi-user" style="font-size: 2.5rem;"></i>
        </div>
        <h3 style="margin: 0;">{{ auth.user()?.name }}</h3>
        <p class="muted" style="margin: 4px 0 12px;">{{ auth.user()?.phone }}</p>
        <p-button label="Change profile photo" icon="pi pi-camera" severity="secondary" [outlined]="true" size="small"></p-button>
      </div>

      <div class="eg-card">
        <h3>Personal information</h3>
        <form [formGroup]="form">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">Full name</label>
              <input pInputText formControlName="fullName" style="width: 100%;" />
            </div>
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">Phone</label>
              <input pInputText formControlName="phone" style="width: 100%;" />
            </div>
            <div style="grid-column: 1 / -1;">
              <label style="display:block; font-weight:600; margin-bottom: 6px;">Address</label>
              <textarea pTextarea formControlName="address" rows="2" style="width: 100%;"></textarea>
            </div>
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">City</label>
              <input pInputText formControlName="city" style="width: 100%;" />
            </div>
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">Family size</label>
              <p-inputnumber formControlName="familySize" [min]="1" [max]="30" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
            </div>
            <div style="grid-column: 1 / -1;">
              <label style="display:block; font-weight:600; margin-bottom: 6px;">Family circumstances</label>
              <textarea pTextarea formControlName="familyCircumstances" rows="4" style="width: 100%;"></textarea>
            </div>
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">EasyPaisa number</label>
              <input pInputText formControlName="easypaisaNumber" style="width: 100%;" />
            </div>
            <div>
              <label style="display:block; font-weight:600; margin-bottom: 6px;">JazzCash number</label>
              <input pInputText formControlName="jazzcashNumber" style="width: 100%;" />
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px; background: #f9fafb; border-radius: 10px; margin-top: 18px;">
            <div>
              <div style="font-weight: 600;">Anonymous mode</div>
              <div class="muted" style="font-size: 0.82rem;">Hide your name and photo from public requests.</div>
            </div>
            <p-toggleswitch [(ngModel)]="anonymous" name="anonymous"></p-toggleswitch>
          </div>

          <div style="margin-top: 16px; display: flex; gap: 10px;">
            <p-button label="Save changes" styleClass="p-button-primary"></p-button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class BeneficiaryProfile {
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  anonymous = false;

  form = this.fb.nonNullable.group({
    fullName: [this.auth.user()?.name ?? ''],
    phone: [this.auth.user()?.phone ?? ''],
    address: ['House 12, Street 5, Model Town'],
    city: ['Lahore'],
    familySize: [4],
    familyCircumstances: ['Single mother with 3 dependents.'],
    easypaisaNumber: ['03011112222'],
    jazzcashNumber: [''],
  });
}
