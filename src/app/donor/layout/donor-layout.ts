import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-donor-layout',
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
          <a routerLink="/donor/dashboard" routerLinkActive="active"><i class="pi pi-th-large"></i><span>Dashboard</span></a>
          <a routerLink="/donor/browse" routerLinkActive="active"><i class="pi pi-search"></i><span>Browse Requests</span></a>
          <a routerLink="/donor/donations" routerLinkActive="active"><i class="pi pi-history"></i><span>My Donations</span></a>
          <a routerLink="/donor/follows" routerLinkActive="active"><i class="pi pi-bookmark"></i><span>Followed Categories</span></a>
          <a routerLink="/donor/notifications" routerLinkActive="active"><i class="pi pi-bell"></i><span>Notifications</span></a>
          <a routerLink="/donor/profile" routerLinkActive="active"><i class="pi pi-user"></i><span>Profile &amp; Settings</span></a>
          <a routerLink="/donor/change-password" routerLinkActive="active"><i class="pi pi-key"></i><span>Change Password</span></a>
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
export class DonorLayout {
  auth = inject(AuthService);
}
