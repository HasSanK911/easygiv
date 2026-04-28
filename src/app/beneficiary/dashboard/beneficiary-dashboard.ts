import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { MockDataService } from '../../core/services/mock-data.service';
import { AuthService } from '../../core/services/auth.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-beneficiary-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TableModule, PkrCurrencyPipe, StatusBadgeComponent],
  templateUrl: './beneficiary-dashboard.html',
})
export class BeneficiaryDashboard implements OnInit {
  requests = signal<DonationRequest[]>([]);
  totalReceived = signal(0);
  activeCount = signal(0);
  pendingCount = signal(0);

  constructor(public mock: MockDataService, public auth: AuthService) {}

  ngOnInit(): void {
    // demo data using beneficiary id 11
    this.mock.getMyRequests(11).subscribe(r => {
      this.requests.set(r);
      this.totalReceived.set(r.reduce((s, x) => s + x.amountFunded, 0));
      this.activeCount.set(r.filter(x => x.status === 'active' || x.status === 'partially_funded').length);
      this.pendingCount.set(r.filter(x => x.status === 'pending_review').length);
    });
  }
}
