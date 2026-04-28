import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { MockDataService } from '../../core/services/mock-data.service';
import { Donation } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-received-donations',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, PkrCurrencyPipe],
  template: `
    <div class="page-header">
      <div>
        <h1>Received donations</h1>
        <div class="crumbs">All donations received against your requests.</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="icon"><i class="pi pi-wallet"></i></div>
        <div>
          <div class="label">Total received</div>
          <div class="value">{{ total() | pkr }}</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="icon success"><i class="pi pi-users"></i></div>
        <div>
          <div class="label">Unique donors</div>
          <div class="value">{{ donors() }}</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="icon info"><i class="pi pi-list"></i></div>
        <div>
          <div class="label">Total donations</div>
          <div class="value">{{ donations().length }}</div>
        </div>
      </div>
    </div>

    <div class="eg-card">
      <p-table [value]="donations()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Date</th>
            <th>Donor</th>
            <th>Request</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Message</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-d>
          <tr>
            <td>{{ d.createdAt | date: 'mediumDate' }}</td>
            <td>{{ d.isAnonymous ? 'Anonymous' : d.donorName }}</td>
            <td>{{ d.requestTitle }}</td>
            <td><strong>{{ d.amount | pkr }}</strong></td>
            <td style="text-transform: capitalize;">{{ d.paymentMethod }}</td>
            <td class="muted">{{ d.message || '—' }}</td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="6" style="text-align: center; padding: 30px;" class="muted">No donations received yet.</td></tr>
        </ng-template>
      </p-table>
    </div>
  `,
})
export class ReceivedDonations implements OnInit {
  donations = signal<Donation[]>([]);
  total = signal(0);
  donors = signal(0);

  constructor(public mock: MockDataService) {}

  ngOnInit() {
    // demo: show all donations as if they were against this beneficiary's requests
    this.mock.getMyDonations(1).subscribe(d => {
      this.donations.set(d);
      this.total.set(d.reduce((s, x) => s + x.amount, 0));
      this.donors.set(new Set(d.map(x => x.donorId)).size);
    });
  }
}
