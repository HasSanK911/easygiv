import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-register-choose',
  standalone: true,
  imports: [RouterLink, CardModule, ButtonModule],
  template: `
    <h1>Create your account</h1>
    <p class="lead">Choose how you'd like to use Easygiv to get started.</p>

    <div style="display: grid; grid-template-columns: 1fr; gap: 16px; margin-top: 8px;">
      <a routerLink="/auth/register/donor" style="text-decoration: none;">
        <div class="role-tab" style="text-align: left; padding: 22px; display: flex; align-items: center; gap: 16px;">
          <div style="width: 56px; height: 56px; border-radius: 14px; background: rgba(244, 123, 41, 0.12); color: #f47b29; display: grid; place-items: center; flex: none;">
            <i class="pi pi-heart" style="font-size: 1.5rem;"></i>
          </div>
          <div style="flex: 1;">
            <div style="font-size: 1.05rem; font-weight: 700; color: #2d2d2d;">I want to donate</div>
            <div class="muted" style="font-size: 0.88rem;">Support verified beneficiaries with one-time or recurring donations.</div>
          </div>
          <i class="pi pi-angle-right" style="color: #9ca3af;"></i>
        </div>
      </a>

      <a routerLink="/auth/register/beneficiary" style="text-decoration: none;">
        <div class="role-tab" style="text-align: left; padding: 22px; display: flex; align-items: center; gap: 16px;">
          <div style="width: 56px; height: 56px; border-radius: 14px; background: rgba(96, 165, 250, 0.15); color: #2563eb; display: grid; place-items: center; flex: none;">
            <i class="pi pi-user" style="font-size: 1.5rem;"></i>
          </div>
          <div style="flex: 1;">
            <div style="font-size: 1.05rem; font-weight: 700; color: #2d2d2d;">I need help</div>
            <div class="muted" style="font-size: 0.88rem;">Register as a beneficiary, verify your CNIC and post a donation request.</div>
          </div>
          <i class="pi pi-angle-right" style="color: #9ca3af;"></i>
        </div>
      </a>
    </div>

    <div class="alt-action">
      Already have an account? <a routerLink="/auth/login">Sign in</a>
    </div>
  `,
})
export class RegisterChoose {}
