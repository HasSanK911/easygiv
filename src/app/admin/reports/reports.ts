import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TabsModule } from 'primeng/tabs';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, ChartModule, SelectModule, DatePickerModule, TabsModule, PkrCurrencyPipe],
  template: `
    <div class="page-header">
      <div>
        <h1>Reports</h1>
        <div class="crumbs">Generate and export financial reports.</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <p-button label="Export CSV" icon="pi pi-file" severity="secondary"></p-button>
        <p-button label="Export PDF" icon="pi pi-file-pdf" styleClass="p-button-primary"></p-button>
      </div>
    </div>

    <div class="eg-card" style="margin-bottom: 18px;">
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 12px;">
        <p-datepicker [(ngModel)]="dateFrom" placeholder="From" showIcon styleClass="w-full" inputStyleClass="w-full"></p-datepicker>
        <p-datepicker [(ngModel)]="dateTo" placeholder="To" showIcon styleClass="w-full" inputStyleClass="w-full"></p-datepicker>
        <p-select [(ngModel)]="category" [options]="categories" optionLabel="label" optionValue="value" placeholder="Category" styleClass="w-full"></p-select>
        <p-button label="Apply filters" icon="pi pi-filter" styleClass="p-button-primary"></p-button>
      </div>
    </div>

    <div class="eg-card">
      <p-tabs value="byCategory">
        <p-tablist>
          <p-tab value="byCategory">By category</p-tab>
          <p-tab value="trend">Monthly trend</p-tab>
          <p-tab value="topDonors">Top donors</p-tab>
          <p-tab value="disbursements">Disbursement log</p-tab>
        </p-tablist>
        <p-tabpanels>
          <p-tabpanel value="byCategory">
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 18px;">
              <p-chart type="bar" [data]="catData" [options]="catOptions" height="320"></p-chart>
              <p-table [value]="catRows">
                <ng-template pTemplate="header">
                  <tr><th>Category</th><th>Total</th></tr>
                </ng-template>
                <ng-template pTemplate="body" let-row>
                  <tr><td>{{ row.name }}</td><td>{{ row.total | pkr }}</td></tr>
                </ng-template>
              </p-table>
            </div>
          </p-tabpanel>
          <p-tabpanel value="trend">
            <p-chart type="line" [data]="trendData" [options]="trendOptions" height="320"></p-chart>
          </p-tabpanel>
          <p-tabpanel value="topDonors">
            <p-table [value]="topDonors">
              <ng-template pTemplate="header">
                <tr><th>Donor</th><th>Total donated</th><th>Donations</th></tr>
              </ng-template>
              <ng-template pTemplate="body" let-d>
                <tr><td>{{ d.name }}</td><td>{{ d.total | pkr }}</td><td>{{ d.count }}</td></tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
          <p-tabpanel value="disbursements">
            <p-table [value]="disbursements">
              <ng-template pTemplate="header">
                <tr><th>Date</th><th>Request</th><th>Method</th><th>Amount</th><th>Reference</th></tr>
              </ng-template>
              <ng-template pTemplate="body" let-d>
                <tr><td>{{ d.date | date }}</td><td>{{ d.request }}</td><td style="text-transform: capitalize;">{{ d.method }}</td><td>{{ d.amount | pkr }}</td><td>{{ d.reference }}</td></tr>
              </ng-template>
            </p-table>
          </p-tabpanel>
        </p-tabpanels>
      </p-tabs>
    </div>
  `,
})
export class AdminReports implements OnInit {
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  category: number | null = null;

  categories = [
    { label: 'All', value: null },
    { label: 'Medical', value: 2 },
    { label: 'Education', value: 3 },
    { label: 'Groceries', value: 1 },
  ];

  catData: any;
  catOptions: any;
  trendData: any;
  trendOptions: any;

  catRows = [
    { name: 'Medical', total: 620000 },
    { name: 'Education', total: 420000 },
    { name: 'Groceries', total: 280000 },
    { name: 'Welfare', total: 180000 },
    { name: 'Misc', total: 60000 },
  ];

  topDonors = [
    { name: 'Anonymous', total: 125000, count: 12 },
    { name: 'Sara Ahmed', total: 78000, count: 9 },
    { name: 'Ali Raza', total: 64000, count: 6 },
    { name: 'John Doe', total: 17000, count: 3 },
  ];

  disbursements = [
    { date: '2026-04-19', request: 'School fees for 3 children', method: 'easypaisa', amount: 80000, reference: 'EP-90412' },
    { date: '2026-04-15', request: 'Monthly groceries', method: 'jazzcash', amount: 6250, reference: 'JC-77131' },
  ];

  ngOnInit() {
    this.catData = {
      labels: this.catRows.map(c => c.name),
      datasets: [{ label: 'Total', data: this.catRows.map(c => c.total), backgroundColor: '#f47b29' }],
    };
    this.catOptions = { plugins: { legend: { display: false } } };

    this.trendData = {
      labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      datasets: [{
        label: 'Donations (PKR)',
        data: [180000, 220000, 240000, 280000, 305000, 320000],
        borderColor: '#f47b29',
        backgroundColor: 'rgba(244,123,41,0.2)',
        fill: true,
        tension: 0.3,
      }],
    };
    this.trendOptions = { plugins: { legend: { display: false } } };
  }
}
