import { Component, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, AdminHeader, AdminSidebar, TooltipModule],
  template: `
    <div class="admin-shell" [class.collapsed]="collapsed()">
      <app-admin-sidebar [collapsed]="collapsed()" [mobileOpen]="mobileOpen()"></app-admin-sidebar>
      <div class="mobile-overlay" [class.show]="mobileOpen()" (click)="mobileOpen.set(false)"></div>
      <div class="admin-content">
        <app-admin-header (toggle)="toggleSidebar()"></app-admin-header>
        <main class="admin-main">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AdminShell {
  collapsed = signal(false);
  mobileOpen = signal(false);
  isMobile = signal<boolean>(typeof window !== 'undefined' && window.innerWidth < 992);

  toggleSidebar() {
    if (this.isMobile()) {
      this.mobileOpen.set(!this.mobileOpen());
    } else {
      this.collapsed.set(!this.collapsed());
    }
  }

  @HostListener('window:resize')
  onResize() {
    const mob = window.innerWidth < 992;
    this.isMobile.set(mob);
    if (!mob) this.mobileOpen.set(false);
  }
}
