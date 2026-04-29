import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService } from '../../core/services/mock-data.service';
import { AuthService } from '../../core/services/auth.service';
import { Donation } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ListToolbarComponent, ToolbarFilter } from '../../shared/components/list-toolbar/list-toolbar.component';
import { exportToCsv, exportToExcel, exportToPdf, printList } from '../../shared/utils/export-utils';
import { downloadDonationReceipt } from '../../shared/utils/receipt';

@Component({
  selector: 'app-donor-donations',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, TabsModule, TooltipModule,
    PkrCurrencyPipe, StatusBadgeComponent, ListToolbarComponent,
  ],
  templateUrl: './donor-donations.html',
})
export class DonorDonations implements OnInit {
  private auth = inject(AuthService);

  all = signal<Donation[]>([]);

  search = '';
  methodFilter: string | null = null;
  statusFilter: string | null = null;

  filters: ToolbarFilter[] = [
    {
      key: 'method',
      label: 'Method',
      value: null,
      options: [
        { label: 'All methods', value: null },
        { label: 'Stripe', value: 'stripe' },
        { label: 'PayPal', value: 'paypal' },
        { label: 'EasyPaisa', value: 'easypaisa' },
        { label: 'JazzCash', value: 'jazzcash' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      key: 'status',
      label: 'Status',
      value: null,
      options: [
        { label: 'All statuses', value: null },
        { label: 'Completed', value: 'completed' },
        { label: 'Pending', value: 'pending' },
        { label: 'Failed', value: 'failed' },
        { label: 'Refunded', value: 'refunded' },
      ],
    },
  ];

  filtered = computed(() => {
    const s = this.search.toLowerCase();
    return this.all().filter(d => {
      if (s && !(`${d.requestTitle ?? ''} ${d.message ?? ''}`.toLowerCase().includes(s))) return false;
      if (this.methodFilter && d.paymentMethod !== this.methodFilter) return false;
      if (this.statusFilter && d.status !== this.statusFilter) return false;
      return true;
    });
  });
  oneTime = computed(() => this.filtered().filter(d => !d.isRecurring));
  recurring = computed(() => this.filtered().filter(d => d.isRecurring));

  constructor(public mock: MockDataService) {}

  ngOnInit(): void {
    this.mock.getMyDonations(1).subscribe(d => this.all.set(d));
  }

  onFilter(e: { key: string; value: string | number | null }) {
    if (e.key === 'method') this.methodFilter = e.value as string | null;
    if (e.key === 'status') this.statusFilter = e.value as string | null;
  }

  /* Receipt download */
  downloadReceipt(d: Donation) {
    const user = this.auth.user();
    downloadDonationReceipt({
      receiptNumber: 'EG-' + String(d.id).padStart(6, '0'),
      donorName: user?.name ?? 'Donor',
      donorEmail: user?.email ?? null,
      paymentMethod: this.methodLabel(d.paymentMethod),
      paymentRef: null,
      requestTitle: d.requestTitle ?? '—',
      beneficiaryName: null,
      amountPkr: d.amount,
      message: d.message,
      isAnonymous: !!d.isAnonymous,
      donatedAt: d.createdAt,
    });
  }

  private methodLabel(m: string | null | undefined): string {
    switch (m) {
      case 'stripe': return 'Credit / Debit Card';
      case 'paypal': return 'PayPal';
      case 'easypaisa': return 'EasyPaisa';
      case 'jazzcash': return 'JazzCash';
      default: return 'Other';
    }
  }

  /* Bulk exports */
  private exportColumns() {
    return [
      { header: 'Date', field: (r: Donation) => new Date(r.createdAt).toLocaleDateString() },
      { header: 'Request', field: 'requestTitle' as const },
      { header: 'Amount (PKR)', field: 'amount' as const },
      { header: 'Method', field: (r: Donation) => this.methodLabel(r.paymentMethod) },
      { header: 'Type', field: (r: Donation) => r.isRecurring ? 'Monthly recurring' : 'One-time' },
      { header: 'Status', field: 'status' as const },
    ];
  }
  exportCsv()   { exportToCsv('my-donations',   this.filtered(), this.exportColumns()); }
  exportExcel() { exportToExcel('my-donations', this.filtered(), this.exportColumns()); }
  exportPdf()   { exportToPdf('My donations',   this.filtered(), this.exportColumns()); }
  printAll()    { printList('My donations',    this.filtered(), this.exportColumns()); }
}
