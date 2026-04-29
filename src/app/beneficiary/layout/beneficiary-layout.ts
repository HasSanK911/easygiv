import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-beneficiary-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="portal-wrap">
      <aside class="side-nav">
        <div class="portal-brand">
          <img src="img/easygiv_logo.png" alt="Easygiv" class="brand-logo" />
          <span class="brand-text">Easygiv</span>
        </div>
        <div class="portal-nav-links">
          <a routerLink="/beneficiary/dashboard" routerLinkActive="active"><i class="pi pi-th-large"></i><span>Dashboard</span></a>
          <a routerLink="/beneficiary/create-request" routerLinkActive="active"><i class="pi pi-plus-circle"></i><span>New Request</span></a>
          <a routerLink="/beneficiary/my-requests" routerLinkActive="active"><i class="pi pi-list"></i><span>My Requests</span></a>
          <a routerLink="/beneficiary/received" routerLinkActive="active"><i class="pi pi-wallet"></i><span>Received Donations</span></a>
          <a routerLink="/beneficiary/profile" routerLinkActive="active"><i class="pi pi-user"></i><span>Profile</span></a>
        </div>
        <div class="portal-nav-footer">
          <div class="who">
            Signed in as<br />
            <strong>{{ auth.user()?.name }}</strong>
          </div>
          <button type="button" class="logout-btn" (click)="auth.logout()">
            <i class="pi pi-sign-out"></i><span>Sign out</span>
          </button>
        </div>
      </aside>
      <main class="portal-content">
        <router-outlet />
      </main>
    </div>
  `,
})
export class BeneficiaryLayout {
  auth = inject(AuthService);
}
