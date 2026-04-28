import { Component, EventEmitter, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';
import { adminLabelFor } from '../shared/admin-permissions';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [CommonModule, ButtonModule, MenuModule, BadgeModule, OverlayBadgeModule],
  template: `
    <header class="admin-header">
      <div class="left">
        <button class="toggle-btn" (click)="toggle.emit()" aria-label="Toggle sidebar">
          <i class="pi pi-bars"></i>
        </button>
        <div>
          <div class="header-title">{{ titleSignal() }}</div>
          <div class="muted" style="font-size: 0.78rem;">{{ levelLabel() }}</div>
        </div>
      </div>

      <div class="right">
        <p-button icon="pi pi-search" severity="secondary" [text]="true" rounded="true" pTooltip="Search"></p-button>
        <p-overlaybadge value="3" severity="danger">
          <p-button icon="pi pi-bell" severity="secondary" [text]="true" rounded="true" pTooltip="Notifications"></p-button>
        </p-overlaybadge>

        <div class="user-chip" (click)="userMenu.toggle($event)">
          <div class="avatar">{{ initials() }}</div>
          <div style="display: flex; flex-direction: column; line-height: 1.2;">
            <span style="font-size: 0.85rem; font-weight: 600;">{{ auth.user()?.name }}</span>
            <span class="muted" style="font-size: 0.74rem;">{{ levelLabel() }}</span>
          </div>
          <i class="pi pi-angle-down" style="color: #9ca3af;"></i>
        </div>
        <p-menu #userMenu [model]="menuItems" [popup]="true" appendTo="body"></p-menu>
      </div>
    </header>
  `,
})
export class AdminHeader {
  @Output() toggle = new EventEmitter<void>();

  auth = inject(AuthService);
  titleSignal = computed(() => 'Admin Panel');
  levelLabel = computed(() => adminLabelFor(this.auth.adminLevel()));
  initials = computed(() => {
    const n = this.auth.user()?.name ?? 'A';
    return n.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
  });

  menuItems: MenuItem[] = [
    { label: 'My Profile', icon: 'pi pi-user' },
    { label: 'Account Settings', icon: 'pi pi-cog' },
  ];
}
