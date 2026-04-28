import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-request-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TagModule, TabsModule, PkrCurrencyPipe, StatusBadgeComponent],
  template: `
    <section style="background: #f5f7fb; padding: 60px 0;">
      <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 0 16px;">
        @if (request(); as r) {
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 22px; align-items: start;">
            <div>
              <div class="eg-card" style="padding: 0; overflow: hidden;">
                <div style="height: 320px; background-size: cover; background-position: center;" [style.background-image]="'url(' + (r.imageUrl || 'img/donations-img-1.png') + ')'"></div>
                <div style="padding: 22px;">
                  <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px;">
                    <app-status-badge [status]="r.urgency"></app-status-badge>
                    @if (r.isZakatEligible) { <p-tag value="Zakat-eligible" severity="info"></p-tag> }
                    <p-tag [value]="r.category?.name || 'Category'" severity="secondary"></p-tag>
                  </div>
                  <h1 style="margin: 0 0 6px;">{{ r.title }}</h1>
                  <div class="muted" style="margin-bottom: 16px;"><i class="pi pi-map-marker" style="margin-right: 4px;"></i>{{ r.city }} · Posted {{ r.createdAt | date: 'mediumDate' }}</div>

                  <p-tabs value="story">
                    <p-tablist>
                      <p-tab value="story">Story</p-tab>
                      <p-tab value="updates">Updates</p-tab>
                      <p-tab value="donors">Donors</p-tab>
                    </p-tablist>
                    <p-tabpanels>
                      <p-tabpanel value="story">
                        <p style="line-height: 1.7;">{{ r.description }}</p>
                      </p-tabpanel>
                      <p-tabpanel value="updates">
                        <div class="muted">No updates yet.</div>
                      </p-tabpanel>
                      <p-tabpanel value="donors">
                        <div class="muted">{{ r.donorsCount || 0 }} donors have contributed.</div>
                      </p-tabpanel>
                    </p-tabpanels>
                  </p-tabs>
                </div>
              </div>
            </div>

            <aside class="eg-card" style="position: sticky; top: 100px;">
              <div style="font-size: 0.82rem; color: #6b7280;">Raised so far</div>
              <div style="font-size: 1.8rem; font-weight: 800; color: #2d2d2d;">{{ r.amountFunded | pkr }}</div>
              <div class="muted" style="font-size: 0.85rem;">of {{ r.amountRequested | pkr }} goal</div>
              <div class="progress-track" style="margin: 12px 0;">
                <div class="progress-fill" [style.width.%]="r.fundingPercentage"></div>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 16px;">
                <span><strong>{{ r.donorsCount || 0 }}</strong> donors</span>
                <span><strong>{{ r.fundingPercentage }}%</strong> funded</span>
              </div>
              <a [routerLink]="['/donor/donate', r.id]"><p-button label="Donate now" icon="pi pi-heart" styleClass="p-button-primary full-width"></p-button></a>
              <div style="margin-top: 8px;">
                <p-button label="Share" icon="pi pi-share-alt" severity="secondary" [outlined]="true" styleClass="full-width"></p-button>
              </div>
            </aside>
          </div>
        } @else {
          <div class="eg-card">Loading...</div>
        }
      </div>
    </section>
  `,
})
export class RequestDetail implements OnInit {
  request = signal<DonationRequest | null>(null);
  constructor(private route: ActivatedRoute, public mock: MockDataService) {}
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.mock.getRequest(id).subscribe(r => this.request.set(r ?? null));
  }
}
