import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MockDataService } from '../../core/services/mock-data.service';
import { AuditLog } from '../../core/models';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, TagModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Audit log</h1>
        <div class="crumbs">{{ logs().length }} entries</div>
      </div>
      <p-button label="Export" icon="pi pi-download" severity="secondary"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="logs()" [rows]="20" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>When</th>
            <th>Admin</th>
            <th>Action</th>
            <th>Target</th>
            <th>IP address</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-l>
          <tr>
            <td>{{ l.createdAt | date: 'medium' }}</td>
            <td>{{ l.adminName }}</td>
            <td><p-tag [value]="l.action" severity="info"></p-tag></td>
            <td>{{ l.targetType }}#{{ l.targetId }}</td>
            <td class="muted">{{ l.ipAddress }}</td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `,
})
export class AuditLogPage implements OnInit {
  logs = signal<AuditLog[]>([]);
  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getAuditLogs().subscribe(l => this.logs.set(l)); }
}
