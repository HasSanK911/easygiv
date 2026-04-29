import { Component, Input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ADMIN_NAV, AdminNavItem, adminLabelFor } from '../shared/admin-permissions';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="admin-sidebar" [class.collapsed]="collapsed" [class.mobile-open]="mobileOpen">
      <div class="brand">
        <img src="img/easygiv_logo.png" alt="Easygiv" class="brand-logo" />
      </div>

      <nav class="nav">
        @for (group of grouped(); track group.section) {
          <div class="nav-group">
            <div class="section-label">{{ group.section }}</div>
            @for (item of group.items; track item.route) {
              <a
                class="nav-item"
                [routerLink]="item.route"
                routerLinkActive="active"
                [title]="collapsed ? item.label : ''"
              >
                <i class="nav-icon" [class]="'nav-icon ' + item.icon"></i>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            }
          </div>
        }
      </nav>

      <div class="sidebar-footer">
        <div class="who" [title]="collapsed ? levelLabel() : ''">
          @if (!collapsed) {
            <span class="muted">Logged in as</span>
            <strong>{{ levelLabel() }}</strong>
          }
        </div>
        <button
          type="button"
          class="nav-item logout-btn"
          (click)="auth.logout()"
          title="Sign out"
        >
          <i class="nav-icon pi pi-sign-out"></i>
          <span class="nav-label">Sign out</span>
        </button>
      </div>
    </aside>
  `,
})
export class AdminSidebar {
  @Input() collapsed = false;
  @Input() mobileOpen = false;

  auth = inject(AuthService);

  levelLabel = computed(() => adminLabelFor(this.auth.adminLevel()));

  grouped = computed(() => {
    const level = this.auth.adminLevel();
    const items = ADMIN_NAV.filter(n => !level || n.allowed.includes(level));
    const groups: Record<string, AdminNavItem[]> = {};
    for (const it of items) {
      const key = it.section ?? 'General';
      (groups[key] ??= []).push(it);
    }
    return Object.entries(groups).map(([section, items]) => ({ section, items }));
  });
}
