import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ContentStoreService } from '../../core/services/content-store.service';

@Component({
  selector: 'app-events-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main>
      <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">{{ slug() ? event()?.title : 'Events' }}</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            @if (slug()) {
              <li><a routerLink="/events">Events</a></li>
              <li><span class="separator"><i class="flaticon-right"></i></span></li>
              <li>{{ event()?.title }}</li>
            } @else {
              <li>Events</li>
            }
          </ul>
        </div>
      </section>

      <section class="ul-section-spacing">
        <div class="ul-container">
          @if (slug()) {
            @if (event(); as e) {
              <article class="event-detail">
                @if (e.coverImageUrl) { <img class="cover" [src]="e.coverImageUrl" alt="" /> }
                <div class="meta">
                  <span><i class="pi pi-calendar"></i> {{ e.startsAt | date: 'medium' }}</span>
                  <span><i class="pi pi-map-marker"></i> {{ e.venue }} · {{ e.city }}</span>
                </div>
                <h1>{{ e.title }}</h1>
                <p class="lead">{{ e.description }}</p>
                <div [innerHTML]="e.contentHtml"></div>
                @if (e.registerUrl) {
                  <div style="margin-top: 24px;">
                    <a [href]="e.registerUrl" target="_blank" rel="noopener" class="ul-btn">
                      <i class="flaticon-fast-forward-double-right-arrows-symbol"></i> Register
                    </a>
                  </div>
                }
              </article>
            } @else {
              <p>This event is no longer available. <a routerLink="/events">See all events</a>.</p>
            }
          } @else {
            @if (events().length) {
              <div class="event-grid">
                @for (e of events(); track e.id) {
                  <a class="event-card" [routerLink]="['/events', e.slug]">
                    <div class="cover" [style.background-image]="e.coverImageUrl ? 'url(' + e.coverImageUrl + ')' : null">
                      @if (!e.coverImageUrl) { <i class="pi pi-calendar"></i> }
                    </div>
                    <div class="body">
                      <span class="date">{{ e.startsAt | date: 'mediumDate' }}</span>
                      <h3>{{ e.title }}</h3>
                      <p>{{ e.description }}</p>
                      <div class="venue"><i class="pi pi-map-marker"></i> {{ e.venue }} · {{ e.city }}</div>
                    </div>
                  </a>
                }
              </div>
            } @else {
              <div style="text-align: center; padding: 60px 0;">
                <h3>No upcoming events.</h3>
                <p>Check back soon — we're planning new community drives.</p>
              </div>
            }
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .event-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
    .event-card {
      background: #fff; border: 1px solid #e5e7eb; border-radius: 14px;
      overflow: hidden; text-decoration: none; color: inherit;
      display: flex; flex-direction: column;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .event-card:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(0,0,0,0.08); }
    .event-card .cover { height: 180px; background: #f3f4f6 center/cover; display: grid; place-items: center; color: #d1d5db; font-size: 2rem; }
    .event-card .body { padding: 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .event-card .date { background: rgba(244,123,41,0.12); color: #c95913; padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; align-self: flex-start; text-transform: uppercase; letter-spacing: 0.04em; }
    .event-card h3 { margin: 0; font-size: 1.1rem; font-weight: 700; color: #1c2331; }
    .event-card p { color: #6b7280; font-size: 0.9rem; line-height: 1.5; margin: 0; flex: 1; }
    .event-card .venue { font-size: 0.82rem; color: #6b7280; }

    .event-detail {
      max-width: 880px; margin: 0 auto; background: #fff; border-radius: 16px;
      padding: 40px 32px; box-shadow: 0 8px 24px rgba(0,0,0,0.04);
    }
    .event-detail .cover { width: 100%; max-height: 360px; object-fit: cover; border-radius: 12px; margin-bottom: 22px; }
    .event-detail .meta { display: flex; gap: 18px; flex-wrap: wrap; color: #6b7280; font-size: 0.92rem; margin-bottom: 12px; }
    .event-detail h1 { font-size: 2rem; color: #1c2331; margin: 0 0 12px; }
    .event-detail .lead { color: #4b5563; font-size: 1.08rem; margin: 0 0 24px; }
  `],
})
export class EventsPage {
  private route = inject(ActivatedRoute);
  private store = inject(ContentStoreService);

  slug = toSignal(this.route.paramMap.pipe(map(p => p.get('slug'))), { initialValue: null });

  events = this.store.publishedEvents;
  event = computed(() => {
    const s = this.slug();
    return s ? this.store.events().find(e => e.slug === s || String(e.id) === s) : undefined;
  });
}
