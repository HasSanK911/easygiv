import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ListToolbarComponent, ToolbarFilter } from '../../shared/components/list-toolbar/list-toolbar.component';
import { exportToCsv, exportToExcel, exportToPdf, printList } from '../../shared/utils/export-utils';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink, ButtonModule, TableModule, DialogModule,
    TagModule, TooltipModule, PkrCurrencyPipe, StatusBadgeComponent, ListToolbarComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>My donation requests</h1>
        <div class="crumbs">{{ requests().length }} requests</div>
      </div>
      <a routerLink="/beneficiary/create-request"><p-button label="New Request" icon="pi pi-plus" styleClass="p-button-primary"></p-button></a>
    </div>

    <app-list-toolbar
      [search]="search"
      searchPlaceholder="Search by title or description..."
      [filters]="filters"
      (searchChange)="search = $event"
      (filterChange)="onFilter($event)"
      (exportPdf)="exportPdf()"
      (exportExcel)="exportExcel()"
      (exportCsv)="exportCsv()"
      (print)="printAll()"
    ></app-list-toolbar>

    <div class="eg-card">
      <p-table [value]="filtered()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Goal</th>
            <th>Funded</th>
            <th>Status</th>
            <th>Submitted</th>
            <th style="width: 140px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-r>
          <tr>
            <td>{{ r.title }}</td>
            <td>{{ r.category?.name }}</td>
            <td>{{ r.amountRequested | pkr }}</td>
            <td>
              {{ r.amountFunded | pkr }}
              <div class="progress-track" style="margin-top: 4px;">
                <div class="progress-fill" [style.width.%]="r.fundingPercentage"></div>
              </div>
            </td>
            <td><app-status-badge [status]="r.status"></app-status-badge></td>
            <td>{{ r.createdAt | date: 'mediumDate' }}</td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-eye" severity="secondary" [text]="true" size="small" pTooltip="View" (onClick)="openView(r)"></p-button>
                @if (r.status === 'draft' || r.status === 'pending_review') {
                  <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit"></p-button>
                  <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Withdraw"></p-button>
                }
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="7"><div class="eg-empty"><i class="pi pi-inbox"></i>No requests match the current filters.</div></td></tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog header="Request details" [(visible)]="showView" [modal]="true" [style]="{ width: '720px' }" [draggable]="false">
      @if (selected(); as r) {
        <div style="display: grid; gap: 14px;">
          @if (r.imageUrl) {
            <div style="height: 220px; background-size: cover; background-position: center; border-radius: 12px;" [style.background-image]="'url(' + r.imageUrl + ')'"></div>
          }
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <p-tag [value]="r.urgency" [severity]="r.urgency === 'urgent' ? 'danger' : 'info'"></p-tag>
            <p-tag [value]="r.category?.name || 'Category'"></p-tag>
            @if (r.isZakatEligible) { <p-tag value="Zakat eligible" severity="success"></p-tag> }
            <app-status-badge [status]="r.status"></app-status-badge>
          </div>

          <h3 style="margin: 0;">{{ r.title }}</h3>
          <p class="muted" style="margin: 0; line-height: 1.5;">{{ r.description }}</p>

          <div class="kv">
            <div><span>City</span><strong>{{ r.city || '—' }}</strong></div>
            <div><span>Goal</span><strong>{{ r.amountRequested | pkr }}</strong></div>
            <div><span>Funded</span><strong>{{ r.amountFunded | pkr }} ({{ r.fundingPercentage }}%)</strong></div>
            <div><span>Disbursement</span><strong style="text-transform: capitalize;">{{ r.disbursementMethod }}</strong></div>
            <div><span>Donors</span><strong>{{ r.donorsCount }}</strong></div>
            <div><span>Submitted</span><strong>{{ r.createdAt | date: 'mediumDate' }}</strong></div>
            @if (r.targetDate) { <div><span>Target date</span><strong>{{ r.targetDate | date: 'mediumDate' }}</strong></div> }
            @if (r.approvedAt) { <div><span>Approved at</span><strong>{{ r.approvedAt | date: 'medium' }}</strong></div> }
          </div>

          <div class="progress-track"><div class="progress-fill" [style.width.%]="r.fundingPercentage"></div></div>
        </div>
      }
      <ng-template pTemplate="footer">
        <p-button label="Close" severity="secondary" [outlined]="true" (onClick)="showView = false"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .row-actions { display: flex; gap: 4px; }
    .kv { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; padding: 14px; background: #f9fafb; border-radius: 10px; }
    .kv > div { display: flex; flex-direction: column; }
    .kv span { color: #6b7280; font-size: 0.78rem; }
    .kv strong { color: #1c2331; font-size: 0.95rem; }
  `],
})
export class MyRequests implements OnInit {
  requests = signal<DonationRequest[]>([]);
  selected = signal<DonationRequest | null>(null);
  showView = false;

  search = '';
  statusFilter: string | null = null;

  filters: ToolbarFilter[] = [
    {
      key: 'status',
      label: 'Status',
      value: null,
      options: [
        { label: 'All statuses', value: null },
        { label: 'Pending review', value: 'pending_review' },
        { label: 'Active', value: 'active' },
        { label: 'Partially funded', value: 'partially_funded' },
        { label: 'Fully funded', value: 'fully_funded' },
        { label: 'Completed', value: 'completed' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Withdrawn', value: 'withdrawn' },
      ],
    },
  ];

  filtered = computed(() => {
    const s = this.search.toLowerCase();
    return this.requests().filter(r => {
      if (s && !`${r.title} ${r.description}`.toLowerCase().includes(s)) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getMyRequests(11).subscribe(r => this.requests.set(r)); }

  onFilter(e: { key: string; value: string | number | null }) {
    if (e.key === 'status') this.statusFilter = e.value as string | null;
  }

  openView(r: DonationRequest) {
    this.selected.set(r);
    this.showView = true;
  }

  private cols() {
    return [
      { header: 'Title', field: 'title' as const },
      { header: 'Category', field: (r: DonationRequest) => r.category?.name ?? '' },
      { header: 'Goal (PKR)', field: 'amountRequested' as const },
      { header: 'Funded (PKR)', field: 'amountFunded' as const },
      { header: 'Status', field: 'status' as const },
      { header: 'Submitted', field: (r: DonationRequest) => new Date(r.createdAt).toLocaleDateString() },
    ];
  }
  exportCsv()   { exportToCsv('my-requests', this.filtered(), this.cols()); }
  exportExcel() { exportToExcel('my-requests', this.filtered(), this.cols()); }
  exportPdf()   { exportToPdf('My donation requests', this.filtered(), this.cols()); }
  printAll()    { printList('My donation requests', this.filtered(), this.cols()); }
}
