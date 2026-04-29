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

const FALLBACK_HERO = 'img/donation-details-img.jpg';
const FALLBACK_THUMB = 'img/donation-1.jpg';

@Component({
  selector: 'app-request-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TagModule, TabsModule, PkrCurrencyPipe, StatusBadgeComponent],
  template: `
    <main>
      <!-- BREADCRUMBS SECTION START -->
      <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">{{ request()?.title || 'Donation Request' }}</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            <li><a routerLink="/browse">Browse Requests</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            <li>{{ request()?.title || 'Request' }}</li>
          </ul>
        </div>
      </section>
      <!-- BREADCRUMBS SECTION END -->

      <section style="background: #f5f7fb; padding: 60px 0;">
        <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 0 16px;">
          @if (request(); as r) {
            <div class="rd-grid">
              <div>
                <div class="eg-card rd-main">
                  <!-- Hero image — uses native <img> with onError fallback so a
                       missing/wrong path drops to a known-good asset instead
                       of leaving an empty 320px placeholder. -->
                  <div class="rd-hero">
                    <img
                      [src]="r.imageUrl || fallbackHero"
                      [alt]="r.title"
                      (error)="onImgError($event)"
                    />
                    <div class="rd-hero-overlay">
                      <app-status-badge [status]="r.urgency"></app-status-badge>
                      @if (r.isZakatEligible) { <p-tag value="Zakat-eligible" severity="info"></p-tag> }
                      <p-tag [value]="r.category?.name || 'Category'" severity="secondary"></p-tag>
                    </div>
                  </div>

                  <div class="rd-body">
                    <h1>{{ r.title }}</h1>
                    <div class="muted rd-meta">
                      <span><i class="pi pi-map-marker"></i> {{ r.city }}</span>
                      <span><i class="pi pi-calendar"></i> Posted {{ r.createdAt | date: 'mediumDate' }}</span>
                      <span><i class="pi pi-user"></i> {{ r.beneficiaryName }}</span>
                    </div>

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

              <aside class="eg-card rd-aside">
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
    </main>
  `,
  styles: [`
    .rd-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 22px;
      align-items: start;
    }
    .rd-main { padding: 0; overflow: hidden; }
    .rd-hero {
      position: relative;
      width: 100%;
      height: 360px;
      background: #f3f4f6;
    }
    .rd-hero img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .rd-hero-overlay {
      position: absolute;
      bottom: 14px; left: 14px;
      display: flex; gap: 6px; flex-wrap: wrap;
    }
    .rd-body { padding: 22px; }
    .rd-body h1 { margin: 0 0 8px; font-size: 1.6rem; line-height: 1.25; }
    .rd-meta {
      display: flex; gap: 16px; flex-wrap: wrap;
      font-size: 0.85rem; margin-bottom: 18px;
    }
    .rd-meta i { margin-right: 4px; color: var(--eg-primary, #f47b29); }
    .rd-aside {
      position: sticky;
      top: 100px;
    }
    @media (max-width: 992px) {
      .rd-grid { grid-template-columns: 1fr; }
      .rd-aside { position: static; }
    }
    @media (max-width: 600px) {
      .rd-hero { height: 220px; }
      .rd-body h1 { font-size: 1.25rem; }
    }
  `],
})
export class RequestDetail implements OnInit {
  request = signal<DonationRequest | null>(null);
  fallbackHero = FALLBACK_HERO;
  constructor(private route: ActivatedRoute, public mock: MockDataService) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.mock.getRequest(id).subscribe(r => this.request.set(r ?? null));
  }

  /**
   * Two-stage fallback: try the high-quality donation-details image first,
   * then a generic donation thumbnail, then hide the broken element.
   */
  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(FALLBACK_HERO)) {
      img.src = FALLBACK_HERO;
    } else if (!img.src.endsWith(FALLBACK_THUMB)) {
      img.src = FALLBACK_THUMB;
    } else {
      img.style.display = 'none';
    }
  }
}
