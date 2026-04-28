import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-pending',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  template: `
    <div style="text-align: center; padding: 30px 0;">
      <div style="width: 80px; height: 80px; border-radius: 50%; background: rgba(245, 158, 11, 0.15); color: #f59e0b; display: grid; place-items: center; margin: 0 auto 20px;">
        <i class="pi pi-clock" style="font-size: 2rem;"></i>
      </div>
      <h1>Account under review</h1>
      <p class="lead" style="max-width: 380px; margin: 0 auto 24px;">
        Thanks for registering as a beneficiary. Our verification team is reviewing your CNIC and details. You'll receive an SMS when your account is approved.
      </p>
      <a routerLink="/home"><p-button label="Back to home" icon="pi pi-home" styleClass="p-button-primary"></p-button></a>
    </div>
  `,
})
export class Pending {}
