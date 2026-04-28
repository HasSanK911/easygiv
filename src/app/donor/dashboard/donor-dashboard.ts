import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';
import { MockDataService } from '../../core/services/mock-data.service';
import { AuthService } from '../../core/services/auth.service';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { Donation } from '../../core/models';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TableModule, ChartModule, CardModule, PkrCurrencyPipe, StatusBadgeComponent],
  templateUrl: './donor-dashboard.html',
})
export class DonorDashboard implements OnInit {
  donations = signal<Donation[]>([]);
  totalDonated = signal(0);
  totalRequests = signal(0);
  recurringCount = signal(0);
  chartData: any;
  chartOptions: any;

  constructor(public mock: MockDataService, public auth: AuthService) {}

  ngOnInit(): void {
    this.mock.getMyDonations(1).subscribe(d => {
      this.donations.set(d);
      this.totalDonated.set(d.reduce((sum, x) => sum + x.amount, 0));
      this.totalRequests.set(new Set(d.map(x => x.requestId)).size);
      this.recurringCount.set(d.filter(x => x.isRecurring).length);
    });

    this.chartData = {
      labels: ['Medical', 'Education', 'Groceries', 'Welfare', 'Misc'],
      datasets: [
        {
          label: 'Donations by category',
          data: [30000, 12000, 1500, 0, 0],
          backgroundColor: ['#f47b29', '#60a5fa', '#10b981', '#f59e0b', '#a78bfa'],
        },
      ],
    };

    this.chartOptions = {
      responsive: true,
      plugins: { legend: { position: 'bottom' } },
    };
  }
}
