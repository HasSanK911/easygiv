import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { MockDataService } from '../../core/services/mock-data.service';
import { Category, DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-browse-requests',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ButtonModule, InputTextModule, SelectModule, CheckboxModule, PkrCurrencyPipe, StatusBadgeComponent],
  template: `
    <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">Browse Requests</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            <li><a routerLink="/browse">Browse Requests</a></li>
           
          </ul>
        </div>
      </section>
    <section style="background: #f5f7fb; padding: 60px 0;">
      <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 0 16px;">
        <div class="page-header">
          <div>
            <h1>Browse donation requests</h1>
            <div class="crumbs">{{ filtered().length }} active requests</div>
          </div>
        </div>

        <div class="eg-card" style="margin-bottom: 18px;">
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 12px; align-items: center;">
            <input pInputText [ngModel]="search()" (ngModelChange)="search.set($event)" placeholder="Search requests..." style="width: 100%;" />
            <p-select [options]="catOptions()" [ngModel]="selectedCategory()" (ngModelChange)="selectedCategory.set($event)" optionLabel="label" optionValue="value" placeholder="Category" styleClass="w-full"></p-select>
            <p-select [options]="urgencies" [ngModel]="urgencyFilter()" (ngModelChange)="urgencyFilter.set($event)" optionLabel="label" optionValue="value" placeholder="Urgency" styleClass="w-full"></p-select>
            <p-checkbox [ngModel]="zakatOnly()" (ngModelChange)="zakatOnly.set($event)" [binary]="true" inputId="z2" label="Zakat-eligible"></p-checkbox>
          </div>
        </div>

        <div class="requests-grid">
          @for (r of filtered(); track r.id) {
            <article class="request-card">
              <div class="image" [style.backgroundImage]="'url(' + (r.imageUrl || 'img/donations-img-1.png') + ')'"></div>
              <div class="body">
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                  <app-status-badge [status]="r.urgency"></app-status-badge>
                  @if (r.isZakatEligible) { <app-status-badge status="approved"></app-status-badge> }
                  <span class="muted" style="font-size: 0.78rem;">{{ r.category?.name }}</span>
                </div>
                <h4>{{ r.title }}</h4>
                <p class="muted" style="font-size: 0.85rem; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">{{ r.description }}</p>
                <div>
                  <div class="amounts">
                    <span>Raised <strong>{{ r.amountFunded | pkr }}</strong></span>
                    <span>Goal <strong>{{ r.amountRequested | pkr }}</strong></span>
                  </div>
                  <div class="progress-track" style="margin-top: 6px;">
                    <div class="progress-fill" [style.width.%]="r.fundingPercentage"></div>
                  </div>
                </div>
                <div class="actions">
                  <a [routerLink]="['/request', r.id]"><p-button label="Details" severity="secondary" [text]="true"></p-button></a>
                  <a [routerLink]="['/request', r.id]"><p-button label="Donate" icon="pi pi-heart" styleClass="p-button-primary"></p-button></a>
                </div>
              </div>
            </article>
          } @empty {
            <div class="eg-card" style="grid-column: 1 / -1; text-align: center; padding: 60px;">No requests match your filters.</div>
          }
        </div>
      </div>
    </section>
  `,
})
export class BrowseRequests implements OnInit {
  requests = signal<DonationRequest[]>([]);
  categories = signal<Category[]>([]);
  search = signal('');
  selectedCategory = signal<number | null>(null);
  urgencyFilter = signal<string | null>(null);
  zakatOnly = signal(false);

  urgencies = [
    { label: 'All urgencies', value: null },
    { label: 'Urgent only', value: 'urgent' },
    { label: 'Regular', value: 'regular' },
  ];

  catOptions = computed(() => [{ label: 'All categories', value: null }, ...this.categories().map(c => ({ label: c.name, value: c.id }))]);

  filtered = computed(() => {
    const term = this.search().toLowerCase();
    return this.requests().filter(r => {
      if (term && !r.title.toLowerCase().includes(term)) return false;
      if (this.selectedCategory() && r.categoryId !== this.selectedCategory()) return false;
      if (this.urgencyFilter() && r.urgency !== this.urgencyFilter()) return false;
      if (this.zakatOnly() && !r.isZakatEligible) return false;
      return r.status === 'active' || r.status === 'partially_funded' || r.status === 'fully_funded';
    });
  });

  constructor(public mock: MockDataService, private router: Router) {}
  ngOnInit() {
    this.mock.getRequests().subscribe(r => this.requests.set(r));
    this.mock.getCategories().subscribe(c => this.categories.set(c));
  }
}
