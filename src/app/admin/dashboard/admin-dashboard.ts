import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/services/auth.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, ChartModule, TagModule, PkrCurrencyPipe, StatusBadgeComponent],
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard implements OnInit {
  auth = inject(AuthService);
  mock = inject(MockDataService);

  totals = signal({ funds: 1840000, monthly: 320000, donors: 412, beneficiaries: 96 });
  pendingBeneficiaries = signal<any[]>([]);
  pendingRequests = signal<any[]>([]);
  pendingDisbursements = signal<any[]>([]);

  level = computed(() => this.auth.adminLevel());

  donutData: any;
  donutOptions: any;
  trendData: any;
  trendOptions: any;

  ngOnInit() {
    this.mock.getBeneficiaries().subscribe(b => this.pendingBeneficiaries.set(b.filter(x => x.status === 'pending')));
    this.mock.getRequests().subscribe(r => {
      this.pendingRequests.set(r.filter(x => x.status === 'pending_review'));
      this.pendingDisbursements.set(r.filter(x => x.status === 'fully_funded' && (x.disbursementMethod === 'easypaisa' || x.disbursementMethod === 'jazzcash')));
    });

    this.donutData = {
      labels: ['Medical', 'Education', 'Groceries', 'Welfare', 'Misc'],
      datasets: [{
        data: [620000, 420000, 280000, 180000, 60000],
        backgroundColor: ['#f47b29', '#60a5fa', '#10b981', '#f59e0b', '#a78bfa'],
        borderWidth: 0,
      }],
    };
    this.donutOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
    };

    this.trendData = {
      labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      datasets: [{
        label: 'Monthly donations (PKR)',
        data: [180000, 220000, 240000, 280000, 305000, 320000],
        backgroundColor: 'rgba(244, 123, 41, 0.6)',
        borderColor: '#f47b29',
        tension: 0.3,
        fill: true,
      }],
    };
    this.trendOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { ticks: { callback: (v: number) => 'PKR ' + (v / 1000) + 'k' } } },
    };
  }

  canSee(...levels: string[]): boolean {
    const l = this.level();
    return l !== null && levels.includes(l);
  }
}
