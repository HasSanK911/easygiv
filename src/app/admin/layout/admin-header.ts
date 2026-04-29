import { Component, EventEmitter, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { PopoverModule } from 'primeng/popover';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { adminLabelFor } from '../shared/admin-permissions';
import { AppNotification, BeneficiaryProfile, DonationRequest, User } from '../../core/models';

interface SearchResult {
  type: 'request' | 'user' | 'beneficiary';
  id: number;
  title: string;
  subtitle: string;
  route: (string | number)[];
}

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TooltipModule, ButtonModule, MenuModule, BadgeModule,
    OverlayBadgeModule, DialogModule, PopoverModule, InputTextModule, TagModule,
  ],
  template: `
    <header class="admin-header">
      <div class="left">
        <p-button
          icon="pi pi-bars"
          severity="secondary"
          [outlined]="true"
          (onClick)="toggle.emit()"
          pTooltip="Toggle sidebar"
          ariaLabel="Toggle sidebar"
          styleClass="hdr-icon-btn"
        ></p-button>
        <div>
          <div class="header-title">{{ titleSignal() }}</div>
          <div class="muted" style="font-size: 0.78rem;">{{ levelLabel() }}</div>
        </div>
      </div>

      <div class="right">
        <p-button
          icon="pi pi-search"
          severity="secondary"
          [outlined]="true"
          pTooltip="Search"
          ariaLabel="Search"
          styleClass="hdr-icon-btn"
          (onClick)="openSearch()"
        ></p-button>

        @if (unreadCount() > 0) {
          <p-overlaybadge [value]="unreadCount().toString()" severity="danger">
            <p-button
              icon="pi pi-bell"
              severity="secondary"
              [outlined]="true"
              pTooltip="Notifications"
              ariaLabel="Notifications"
              styleClass="hdr-icon-btn"
              (onClick)="notifPopover.toggle($event)"
            ></p-button>
          </p-overlaybadge>
        } @else {
          <p-button
            icon="pi pi-bell"
            severity="secondary"
            [outlined]="true"
            pTooltip="Notifications"
            ariaLabel="Notifications"
            styleClass="hdr-icon-btn"
            (onClick)="notifPopover.toggle($event)"
          ></p-button>
        }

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

    <!-- ============== Notifications popover ============== -->
    <p-popover #notifPopover [style]="{ width: '380px' }" appendTo="body" styleClass="notif-popover">
      <div class="notif-head">
        <strong>Notifications</strong>
        @if (unreadCount() > 0) {
          <button type="button" class="link-btn" (click)="markAllRead()">Mark all as read</button>
        }
      </div>

      <div class="notif-body">
        @if (notifications().length === 0) {
          <div class="notif-empty">
            <i class="pi pi-bell-slash"></i>
            <p>No notifications yet.</p>
          </div>
        }
        @for (n of notifications(); track n.id) {
          <button type="button" class="notif-item" [class.unread]="!n.isRead" (click)="onNotifClick(n)">
            <div class="notif-icon" [class.read]="n.isRead">
              <i [class]="iconFor(n.type)"></i>
            </div>
            <div class="notif-text">
              <div class="title">{{ n.title }}</div>
              <div class="body">{{ n.body }}</div>
              <div class="when">{{ relativeTime(n.sentAt || n.createdAt) }}</div>
            </div>
            @if (!n.isRead) { <span class="dot"></span> }
          </button>
        }
      </div>

      <div class="notif-foot">
        <button type="button" class="link-btn" (click)="viewAll()">View all notifications</button>
      </div>
    </p-popover>

    <!-- ============== Search dialog ============== -->
    <p-dialog
      header="Search"
      [(visible)]="showSearch"
      [modal]="true"
      [style]="{ width: '640px' }"
      [draggable]="false"
      styleClass="search-dialog"
    >
      <div class="search-input">
        <i class="pi pi-search"></i>
        <input
          pInputText
          type="search"
          [(ngModel)]="searchTerm"
          (ngModelChange)="runSearch($event)"
          placeholder="Search requests, beneficiaries, users..."
          autocomplete="off"
          autofocus
        />
        @if (searchTerm) {
          <button type="button" class="clear-btn" (click)="clearSearch()" title="Clear">
            <i class="pi pi-times"></i>
          </button>
        }
      </div>

      <div class="search-results">
        @if (!searchTerm) {
          <div class="search-hint">
            <i class="pi pi-info-circle"></i>
            Start typing — searches across donation requests, beneficiaries, and users.
          </div>
        } @else if (searchResults().length === 0) {
          <div class="search-hint">
            <i class="pi pi-search-minus"></i>
            No matches for "{{ searchTerm }}".
          </div>
        } @else {
          @for (group of groupedResults(); track group.label) {
            <div class="result-group">
              <div class="result-group-title">{{ group.label }}</div>
              @for (r of group.items; track r.type + '-' + r.id) {
                <button type="button" class="result-item" (click)="goTo(r)">
                  <i [class]="iconForResult(r.type)"></i>
                  <div class="result-text">
                    <div class="title">{{ r.title }}</div>
                    <div class="subtitle">{{ r.subtitle }}</div>
                  </div>
                  <i class="pi pi-arrow-right"></i>
                </button>
              }
            </div>
          }
        }
      </div>
    </p-dialog>
  `,
  styles: [`
    /* ---------- Notifications popover ---------- */
    :host ::ng-deep .notif-popover .p-popover-content { padding: 0; }
    .notif-head {
      padding: 14px 16px;
      border-bottom: 1px solid var(--eg-border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .notif-body {
      max-height: 360px;
      overflow-y: auto;
    }
    .notif-empty {
      text-align: center; padding: 30px 16px; color: var(--eg-muted);
    }
    .notif-empty i { font-size: 1.8rem; color: #d1d5db; display: block; margin-bottom: 8px; }
    .notif-item {
      display: flex; gap: 12px; align-items: flex-start;
      width: 100%; padding: 12px 16px;
      background: transparent; border: none; border-bottom: 1px solid #f3f4f6;
      cursor: pointer; text-align: left; font: inherit;
      transition: background 0.15s ease;
      position: relative;
    }
    .notif-item:hover { background: var(--eg-bg); }
    .notif-item.unread { background: rgba(244, 123, 41, 0.04); }
    .notif-icon {
      width: 36px; height: 36px; border-radius: 999px;
      background: rgba(244,123,41,0.12); color: var(--eg-primary);
      display: inline-flex; align-items: center; justify-content: center;
      flex: none;
    }
    .notif-icon.read { background: #f3f4f6; color: #9ca3af; }
    .notif-text { flex: 1; min-width: 0; }
    .notif-text .title { font-weight: 600; color: var(--eg-text); font-size: 0.9rem; }
    .notif-text .body { color: var(--eg-muted); font-size: 0.82rem; margin-top: 2px; line-height: 1.4; }
    .notif-text .when { color: #9ca3af; font-size: 0.74rem; margin-top: 4px; }
    .notif-item .dot {
      width: 8px; height: 8px; border-radius: 999px;
      background: var(--eg-primary); flex: none;
      align-self: center;
    }
    .notif-foot {
      padding: 10px 16px; border-top: 1px solid var(--eg-border);
      display: flex; justify-content: center;
    }
    .link-btn {
      background: transparent; border: none; cursor: pointer;
      color: var(--eg-primary); font-weight: 600; font-size: 0.85rem;
      padding: 4px 8px; border-radius: 6px;
    }
    .link-btn:hover { background: rgba(244,123,41,0.08); }

    /* ---------- Search dialog ---------- */
    .search-input {
      position: relative;
      display: flex; align-items: center;
      margin-bottom: 14px;
    }
    .search-input > i.pi-search {
      position: absolute; left: 14px; color: #9ca3af; pointer-events: none;
    }
    .search-input input {
      width: 100%; padding: 12px 40px 12px 40px;
      border-radius: 10px; border: 1px solid var(--eg-border);
      background: #fff; font: inherit;
    }
    .search-input input:focus {
      outline: none; border-color: var(--eg-primary);
      box-shadow: 0 0 0 3px rgba(244,123,41,0.12);
    }
    .clear-btn {
      position: absolute; right: 8px;
      width: 28px; height: 28px; border-radius: 999px;
      background: #f3f4f6; color: #6b7280; border: none;
      display: grid; place-items: center; cursor: pointer;
    }
    .clear-btn:hover { background: #e5e7eb; }

    .search-results { max-height: 56vh; overflow-y: auto; }
    .search-hint {
      padding: 26px 16px; text-align: center; color: var(--eg-muted);
      display: flex; flex-direction: column; gap: 6px; align-items: center;
    }
    .search-hint i { font-size: 1.6rem; color: #d1d5db; }
    .result-group { margin-bottom: 12px; }
    .result-group-title {
      font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em;
      color: #9ca3af; padding: 6px 4px; font-weight: 700;
    }
    .result-item {
      display: flex; align-items: center; gap: 12px;
      width: 100%; padding: 10px 12px;
      background: #fff; border: 1px solid var(--eg-border); border-radius: 10px;
      cursor: pointer; text-align: left; font: inherit;
      margin-bottom: 6px;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .result-item:hover { background: var(--eg-bg); border-color: #d1d5db; }
    .result-item > i:first-child {
      width: 36px; height: 36px; border-radius: 8px;
      background: rgba(244,123,41,0.12); color: var(--eg-primary);
      display: inline-flex; align-items: center; justify-content: center;
      flex: none; font-size: 1rem;
    }
    .result-item > i:last-child { color: #9ca3af; font-size: 0.85rem; }
    .result-text { flex: 1; min-width: 0; }
    .result-text .title { font-weight: 600; color: var(--eg-text); font-size: 0.92rem; }
    .result-text .subtitle { color: var(--eg-muted); font-size: 0.78rem; margin-top: 2px; }
  `],
})
export class AdminHeader {
  @Output() toggle = new EventEmitter<void>();

  private router = inject(Router);
  private mock = inject(MockDataService);
  auth = inject(AuthService);

  titleSignal = computed(() => 'Admin Panel');
  levelLabel = computed(() => adminLabelFor(this.auth.adminLevel()));
  initials = computed(() => {
    const n = this.auth.user()?.name ?? 'A';
    return n.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
  });

  /* ---------- Notifications ---------- */
  notifications = signal<AppNotification[]>([]);
  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);

  constructor() {
    // Load admin notifications. Mock service indexes notifications by user id;
    // pull a wide net so the bell shows something for every demo admin user.
    this.mock.getNotifications(1).subscribe(list => {
      this.notifications.set([...list]);
    });
  }

  markAllRead() {
    this.notifications.set(this.notifications().map(n => ({ ...n, isRead: true })));
  }

  onNotifClick(n: AppNotification) {
    // Mark this one as read and route to a sensible target based on type.
    this.notifications.set(
      this.notifications().map(x => x.id === n.id ? { ...x, isRead: true } : x),
    );
    const data: Record<string, unknown> = n.data ?? {};
    if (n.type.startsWith('beneficiary.')) {
      this.router.navigate(['/admin/beneficiary-approvals']);
    } else if (n.type.startsWith('request.') || n.type === 'new_request_in_category') {
      const requestId = data['requestId'];
      if (typeof requestId === 'number') {
        this.router.navigate(['/admin/request-review'], { queryParams: { requestId } });
      } else {
        this.router.navigate(['/admin/request-review']);
      }
    } else if (n.type.startsWith('disbursement.')) {
      this.router.navigate(['/admin/disbursements']);
    } else if (n.type.startsWith('donation')) {
      this.router.navigate(['/admin/reports']);
    } else {
      this.router.navigate(['/admin/dashboard']);
    }
  }

  viewAll() {
    this.router.navigate(['/admin/dashboard']);
  }

  iconFor(type: string): string {
    if (type.startsWith('beneficiary.')) return 'pi pi-id-card';
    if (type.startsWith('request.')) return 'pi pi-file-edit';
    if (type.startsWith('donation')) return 'pi pi-heart';
    if (type.startsWith('disbursement.')) return 'pi pi-wallet';
    if (type === 'new_request_in_category') return 'pi pi-bell';
    return 'pi pi-info-circle';
  }

  relativeTime(iso: string): string {
    if (!iso) return '';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + ' hr ago';
    const days = Math.round(hrs / 24);
    if (days < 7) return days + ' day' + (days === 1 ? '' : 's') + ' ago';
    return new Date(iso).toLocaleDateString();
  }

  /* ---------- Search ---------- */
  showSearch = false;
  searchTerm = '';
  searchResults = signal<SearchResult[]>([]);

  private requests: DonationRequest[] = [];
  private beneficiaries: BeneficiaryProfile[] = [];
  private users: User[] = [];
  private dataLoaded = false;

  groupedResults = computed(() => {
    const groups = {
      request: { label: 'Donation requests', items: [] as SearchResult[] },
      beneficiary: { label: 'Beneficiaries', items: [] as SearchResult[] },
      user: { label: 'Users', items: [] as SearchResult[] },
    };
    for (const r of this.searchResults()) groups[r.type].items.push(r);
    return Object.values(groups).filter(g => g.items.length > 0);
  });

  openSearch() {
    this.showSearch = true;
    this.searchTerm = '';
    this.searchResults.set([]);
    this.loadSearchData();
  }

  clearSearch() {
    this.searchTerm = '';
    this.searchResults.set([]);
  }

  private loadSearchData() {
    if (this.dataLoaded) return;
    this.mock.getRequests().subscribe(r => { this.requests = r; this.dataLoaded = true; });
    this.mock.getBeneficiaries().subscribe(b => this.beneficiaries = b);
    this.mock.getUsers().subscribe(u => this.users = u);
  }

  runSearch(term: string) {
    const q = term.trim().toLowerCase();
    if (!q) { this.searchResults.set([]); return; }

    const results: SearchResult[] = [];

    for (const r of this.requests) {
      if (
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.beneficiaryName?.toLowerCase().includes(q) ||
        r.city?.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'request',
          id: r.id,
          title: r.title,
          subtitle: `${r.beneficiaryName ?? '—'} · ${r.city ?? '—'} · ${r.status}`,
          route: ['/admin/request-review'],
        });
      }
    }

    for (const b of this.beneficiaries) {
      if (
        b.fullName?.toLowerCase().includes(q) ||
        b.cnicNumber?.toLowerCase().includes(q) ||
        b.phone?.toLowerCase().includes(q) ||
        b.city?.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'beneficiary',
          id: b.id,
          title: b.fullName ?? `Beneficiary #${b.id}`,
          subtitle: `${b.phone ?? '—'} · CNIC ${b.cnicNumber ?? '—'} · ${b.city ?? '—'}`,
          route: ['/admin/beneficiary-approvals'],
        });
      }
    }

    for (const u of this.users) {
      const haystack = `${u.name} ${u.email ?? ''} ${u.phone ?? ''} ${u.role}`.toLowerCase();
      if (haystack.includes(q)) {
        results.push({
          type: 'user',
          id: u.id,
          title: u.name,
          subtitle: `${u.role}${u.adminLevel ? ' (' + u.adminLevel + ')' : ''} · ${u.email ?? u.phone ?? '—'}`,
          route: ['/admin/users'],
        });
      }
    }

    this.searchResults.set(results.slice(0, 30));
  }

  iconForResult(type: SearchResult['type']): string {
    switch (type) {
      case 'request': return 'pi pi-file-edit';
      case 'beneficiary': return 'pi pi-id-card';
      case 'user': return 'pi pi-user';
    }
  }

  goTo(r: SearchResult) {
    this.showSearch = false;
    this.router.navigate(r.route);
  }

  /* ---------- User menu ---------- */
  menuItems: MenuItem[] = [
    {
      label: 'My Profile',
      icon: 'pi pi-user',
      command: () => this.router.navigate(['/admin/profile']),
    },
    { separator: true },
    {
      label: 'Sign out',
      icon: 'pi pi-sign-out',
      command: () => this.auth.logout(),
    },
  ];
}
