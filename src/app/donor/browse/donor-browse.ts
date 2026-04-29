import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { MockDataService } from '../../core/services/mock-data.service';
import { Category, DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-donor-browse',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, SelectModule, MultiSelectModule, CheckboxModule, PkrCurrencyPipe, StatusBadgeComponent],
  templateUrl: './donor-browse.html',
})
export class DonorBrowse implements OnInit {
  requests = signal<DonationRequest[]>([]);
  categories = signal<Category[]>([]);
  search = signal('');
  selectedCategories = signal<number[]>([]);
  urgencyFilter = signal<string | null>(null);
  zakatOnly = signal(false);

  urgencies = [
    { label: 'All', value: null },
    { label: 'Urgent only', value: 'urgent' },
    { label: 'Regular', value: 'regular' },
  ];

  filtered = computed(() => {
    const term = this.search().toLowerCase();
    return this.requests().filter(r => {
      if (term && !r.title.toLowerCase().includes(term) && !r.description.toLowerCase().includes(term)) return false;
      if (this.selectedCategories().length && !this.selectedCategories().includes(r.categoryId)) return false;
      if (this.urgencyFilter() && r.urgency !== this.urgencyFilter()) return false;
      if (this.zakatOnly() && !r.isZakatEligible) return false;
      return r.status === 'active' || r.status === 'partially_funded' || r.status === 'fully_funded';
    });
  });

  constructor(public mock: MockDataService, private router: Router) {}

  ngOnInit(): void {
    this.mock.getRequests().subscribe(r => this.requests.set(r));
    this.mock.getCategories().subscribe(c => this.categories.set(c));
  }

  open(id: number) { this.router.navigate(['/donor/request', id]); }
  donate(id: number) { this.router.navigate(['/donor/donate', id]); }
}
