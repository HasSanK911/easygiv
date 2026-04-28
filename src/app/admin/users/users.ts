import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService } from '../../core/services/mock-data.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, InputTextModule,
    SelectModule, TagModule, DialogModule, TooltipModule, StatusBadgeComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>User management</h1>
        <div class="crumbs">{{ filtered().length }} users</div>
      </div>
      @if (auth.hasAdminLevel('super')) {
        <p-button label="Export CSV" icon="pi pi-download" severity="secondary" [outlined]="true" (onClick)="exportCsv()"></p-button>
      }
    </div>

    <div class="eg-card" style="margin-bottom: 18px;">
      <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px;">
        <input pInputText [(ngModel)]="search" placeholder="Search by name, email, phone..." style="width: 100%;" />
        <p-select [(ngModel)]="roleFilter" [options]="roles" optionLabel="label" optionValue="value" placeholder="Role" styleClass="w-full"></p-select>
        <p-select [(ngModel)]="statusFilter" [options]="statuses" optionLabel="label" optionValue="value" placeholder="Status" styleClass="w-full"></p-select>
      </div>
    </div>

    <div class="eg-card">
      <p-table [value]="filtered()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Name</th>
            <th>Contact</th>
            <th>Role</th>
            <th>Status</th>
            <th>Joined</th>
            <th style="width: 180px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-u>
          <tr>
            <td><strong>{{ u.name }}</strong></td>
            <td>
              @if (u.email) { <div>{{ u.email }}</div> }
              @if (u.phone) { <div class="muted" style="font-size: 0.82rem;">{{ u.phone }}</div> }
            </td>
            <td>
              <p-tag [value]="u.role" severity="info"></p-tag>
              @if (u.adminLevel) { <p-tag [value]="u.adminLevel" severity="warn" style="margin-left: 4px;"></p-tag> }
            </td>
            <td><app-status-badge [status]="u.status"></app-status-badge></td>
            <td>{{ u.createdAt | date: 'mediumDate' }}</td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-eye" severity="secondary" [text]="true" size="small" pTooltip="View details" (onClick)="openView(u)"></p-button>
                @if (auth.hasAdminLevel('super') || auth.hasAdminLevel('support')) {
                  <p-button icon="pi pi-key" severity="secondary" [text]="true" size="small" pTooltip="Reset password" (onClick)="openReset(u)"></p-button>
                  @if (u.status !== 'suspended') {
                    <p-button icon="pi pi-ban" severity="danger" [text]="true" size="small" pTooltip="Suspend" (onClick)="confirmSuspend(u)"></p-button>
                  } @else {
                    <p-button icon="pi pi-check-circle" severity="success" [text]="true" size="small" pTooltip="Re-activate" (onClick)="reactivate(u)"></p-button>
                  }
                }
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="6" style="text-align:center;padding:30px;" class="muted">No users found.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog header="User details" [(visible)]="showView" [modal]="true" [style]="{ width: '520px' }" [draggable]="false">
      @if (selected(); as u) {
        <div class="kv-grid">
          <div class="muted">Name</div><div>{{ u.name }}</div>
          <div class="muted">Email</div><div>{{ u.email || '—' }}</div>
          <div class="muted">Phone</div><div>{{ u.phone || '—' }}</div>
          <div class="muted">Role</div><div style="text-transform: capitalize;">{{ u.role }}</div>
          <div class="muted">Admin level</div><div>{{ u.adminLevel || '—' }}</div>
          <div class="muted">Status</div><div><app-status-badge [status]="u.status"></app-status-badge></div>
          <div class="muted">Nationality</div><div>{{ u.nationality || '—' }}</div>
          <div class="muted">Joined</div><div>{{ u.createdAt | date: 'mediumDate' }}</div>
        </div>
      }
      <ng-template pTemplate="footer">
        <p-button label="Close" severity="secondary" [text]="true" (onClick)="showView=false"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Confirm action" [(visible)]="showConfirm" [modal]="true" [style]="{ width: '440px' }" [draggable]="false">
      <p>{{ confirmText }}</p>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="showConfirm=false"></p-button>
        <p-button [label]="confirmCta" icon="pi pi-check" styleClass="p-button-primary" (onClick)="runConfirm()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .row-actions { display: flex; gap: 4px; flex-wrap: wrap; }
    .kv-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 8px 16px; }
  `],
})
export class AdminUsers implements OnInit {
  auth = inject(AuthService);
  mock = inject(MockDataService);

  users = signal<User[]>([]);
  selected = signal<User | null>(null);
  showView = false;
  showConfirm = false;
  confirmText = '';
  confirmCta = 'Confirm';
  private confirmAction: (() => void) | null = null;

  search = '';
  roleFilter: string | null = null;
  statusFilter: string | null = null;

  roles = [
    { label: 'All roles', value: null },
    { label: 'Donor', value: 'donor' },
    { label: 'Beneficiary', value: 'beneficiary' },
    { label: 'Admin', value: 'admin' },
  ];

  statuses = [
    { label: 'All statuses', value: null },
    { label: 'Pending', value: 'pending' },
    { label: 'Active', value: 'active' },
    { label: 'Suspended', value: 'suspended' },
    { label: 'Rejected', value: 'rejected' },
  ];

  ngOnInit() { this.mock.getUsers().subscribe(u => this.users.set([...u])); }

  filtered() {
    const s = this.search.toLowerCase();
    return this.users().filter(u => {
      if (s && !(`${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(s))) return false;
      if (this.roleFilter && u.role !== this.roleFilter) return false;
      if (this.statusFilter && u.status !== this.statusFilter) return false;
      return true;
    });
  }

  openView(u: User) {
    this.selected.set(u);
    this.showView = true;
  }

  openReset(u: User) {
    this.selected.set(u);
    this.confirmText = `Send password reset link to ${u.name}?`;
    this.confirmCta = 'Send link';
    this.confirmAction = () => {
      // TODO: Wire to backend POST /admin/users/{id}/password-reset
    };
    this.showConfirm = true;
  }

  confirmSuspend(u: User) {
    this.selected.set(u);
    this.confirmText = `Suspend ${u.name}? They will not be able to sign in until re-activated.`;
    this.confirmCta = 'Suspend';
    this.confirmAction = () => {
      const list = this.users().map(x => x.id === u.id ? { ...x, status: 'suspended' as const } : x);
      this.users.set(list);
    };
    this.showConfirm = true;
  }

  reactivate(u: User) {
    this.selected.set(u);
    this.confirmText = `Re-activate ${u.name}?`;
    this.confirmCta = 'Re-activate';
    this.confirmAction = () => {
      const list = this.users().map(x => x.id === u.id ? { ...x, status: 'active' as const } : x);
      this.users.set(list);
    };
    this.showConfirm = true;
  }

  runConfirm() {
    this.confirmAction?.();
    this.showConfirm = false;
    this.confirmAction = null;
  }

  exportCsv() {
    const rows = [
      ['ID', 'Name', 'Email', 'Phone', 'Role', 'Admin level', 'Status', 'Joined'],
      ...this.filtered().map(u => [u.id, u.name, u.email ?? '', u.phone ?? '', u.role, u.adminLevel ?? '', u.status, u.createdAt]),
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
