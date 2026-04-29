import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ContentStoreService } from '../../core/services/content-store.service';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-success-stories',
  standalone: true,
  imports: [CommonModule, RouterLink, PkrCurrencyPipe],
  template: `
    <main>
      <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">{{ slugParam() ? story()?.title : 'Success Stories' }}</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            @if (slugParam()) {
              <li><a routerLink="/success-stories">Success Stories</a></li>
              <li><span class="separator"><i class="flaticon-right"></i></span></li>
              <li>{{ story()?.title }}</li>
            } @else {
              <li>Success Stories</li>
            }
          </ul>
        </div>
      </section>

      <section class="ul-section-spacing">
        <div class="ul-container">
          @if (slugParam()) {
            @if (story(); as s) {
              <article class="story-detail">
                @if (s.coverImageUrl) {
                  <img class="story-cover" [src]="s.coverImageUrl" alt="" />
                }
                <div class="story-meta">
                  <span class="badge">{{ s.category }}</span>
                  <span>· {{ s.city }}</span>
                  <span>· {{ s.amountRaised | pkr }} raised</span>
                  <span>· {{ s.publishedAt | date: 'longDate' }}</span>
                </div>
                <h1>{{ s.title }}</h1>
                <p class="lead">{{ s.summary }}</p>

                <div class="impact-card">
                  <div><span>Beneficiary</span><strong>{{ s.beneficiaryName }}</strong></div>
                  <div><span>City</span><strong>{{ s.city }}</strong></div>
                  <div><span>Amount raised</span><strong>{{ s.amountRaised | pkr }}</strong></div>
                </div>

                <div class="story-content" [innerHTML]="s.contentHtml"></div>

                @if (s.galleryUrls && s.galleryUrls.length) {
                  <h2 style="margin: 28px 0 12px;">Gallery</h2>
                  <div class="story-gallery">
                    @for (img of s.galleryUrls; track img) {
                      <a [href]="img" target="_blank" rel="noopener" class="gallery-tile" [style.background-image]="'url(' + img + ')'">
                        <i class="pi pi-eye"></i>
                      </a>
                    }
                  </div>
                }

                <div class="story-cta">
                  <a routerLink="/success-stories" class="ul-btn">
                    <i class="flaticon-fast-forward-double-right-arrows-symbol"></i> Back to all stories
                  </a>
                  <a routerLink="/browse" class="ul-btn ul-btn-outline">
                    <i class="flaticon-fast-forward-double-right-arrows-symbol"></i> Donate to a similar request
                  </a>
                </div>
              </article>
            } @else {
              <p>This story is no longer available. <a routerLink="/success-stories">See all stories</a>.</p>
            }
          } @else {
            @if (stories().length) {
              <div class="story-grid">
                @for (s of stories(); track s.id) {
                  <a class="story-card" [routerLink]="['/success-stories', s.id]">
                    <div class="cover" [style.background-image]="s.coverImageUrl ? 'url(' + s.coverImageUrl + ')' : null">
                      @if (!s.coverImageUrl) { <i class="pi pi-star"></i> }
                    </div>
                    <div class="body">
                      <span class="badge">{{ s.category }}</span>
                      <h3>{{ s.title }}</h3>
                      <p>{{ s.summary }}</p>
                      <div class="meta">
                        <span><strong>{{ s.amountRaised | pkr }}</strong> raised</span>
                        <span>{{ s.city }}</span>
                      </div>
                    </div>
                  </a>
                }
              </div>
            } @else {
              <div style="text-align: center; padding: 60px 0;">
                <h3>No success stories yet.</h3>
                <p>Stories from our beneficiaries will appear here as donations make a difference.</p>
              </div>
            }
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .story-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }
    .story-card {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .story-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px rgba(0,0,0,0.08);
    }
    .story-card .cover {
      height: 180px;
      background: #f3f4f6 center/cover;
      display: grid;
      place-items: center;
      color: #d1d5db;
      font-size: 2rem;
    }
    .story-card .body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .story-card h3 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
      color: #1c2331;
    }
    .story-card p {
      color: #6b7280;
      font-size: 0.92rem;
      line-height: 1.45;
      margin: 0;
      flex: 1;
    }
    .story-card .meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;
      color: #6b7280;
    }
    .badge {
      display: inline-block;
      align-self: flex-start;
      background: rgba(244, 123, 41, 0.12);
      color: #c95913;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .story-detail {
      max-width: 880px;
      margin: 0 auto;
      background: #fff;
      border-radius: 16px;
      padding: 40px 32px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.04);
    }
    .story-cover {
      width: 100%;
      max-height: 360px;
      object-fit: cover;
      border-radius: 12px;
      margin-bottom: 22px;
    }
    .story-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 12px;
    }
    .story-detail h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1c2331;
      margin: 0 0 12px;
    }
    .story-detail .lead {
      color: #4b5563;
      font-size: 1.08rem;
      margin: 0 0 24px;
    }
    .story-content {
      color: #2d2d2d;
      font-size: 1rem;
      line-height: 1.7;
    }
    .story-content :is(h2, h3) { color: #1c2331; margin-top: 1.6em; }
    .story-content blockquote {
      border-left: 3px solid #f47b29;
      background: #faf5f0;
      padding: 12px 16px;
      border-radius: 8px;
      color: #4b5563;
      margin: 1.2em 0;
    }
    .story-content img { max-width: 100%; border-radius: 10px; margin: 12px 0; }

    .impact-card {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin: 18px 0 24px;
      padding: 16px;
      background: #faf5f0;
      border: 1px solid #f1e4d4;
      border-radius: 12px;
    }
    .impact-card span {
      display: block;
      font-size: 0.78rem;
      color: #c95913;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 600;
    }
    .impact-card strong { font-size: 1rem; color: #1c2331; }

    .story-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 10px;
    }
    .gallery-tile {
      position: relative;
      aspect-ratio: 1 / 1;
      background-size: cover;
      background-position: center;
      border-radius: 10px;
      display: grid;
      place-items: center;
      color: #fff;
      text-decoration: none;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .gallery-tile i {
      opacity: 0;
      background: rgba(0,0,0,0.55);
      width: 40px; height: 40px;
      border-radius: 999px;
      display: grid; place-items: center;
      transition: opacity 0.15s ease;
    }
    .gallery-tile:hover i { opacity: 1; }
    .gallery-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0,0,0,0.15); }

    .story-cta { margin-top: 32px; display: flex; gap: 10px; flex-wrap: wrap; }
    @media (max-width: 600px) {
      .impact-card { grid-template-columns: 1fr; }
    }
  `],
})
export class SuccessStoriesPage {
  private route = inject(ActivatedRoute);
  private contentStore = inject(ContentStoreService);

  slugParam = toSignal(
    this.route.paramMap.pipe(map(p => p.get('slug'))),
    { initialValue: null },
  );

  stories = this.contentStore.publishedStories;

  story = computed(() => {
    const id = this.slugParam();
    return id ? this.contentStore.getStory(id) : undefined;
  });
}
