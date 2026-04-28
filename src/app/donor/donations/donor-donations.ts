import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { MockDataService } from '../../core/services/mock-data.service';
import { Donation } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-donor-donations',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, TabsModule, PkrCurrencyPipe, StatusBadgeComponent],
  templateUrl: './donor-donations.html',
})
export class DonorDonations implements OnInit {
  all = signal<Donation[]>([]);
  oneTime = signal<Donation[]>([]);
  recurring = signal<Donation[]>([]);

  constructor(public mock: MockDataService) {}

  ngOnInit(): void {
    this.mock.getMyDonations(1).subscribe(d => {
      this.all.set(d);
      this.oneTime.set(d.filter(x => !x.isRecurring));
      this.recurring.set(d.filter(x => x.isRecurring));
    });
  }
}
