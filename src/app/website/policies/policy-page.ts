import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ContentStoreService } from '../../core/services/content-store.service';

@Component({
  selector: 'app-policy-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main>
      <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">{{ doc()?.title }}</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            <li>{{ doc()?.title }}</li>
          </ul>
        </div>
      </section>
      <section class="ul-section-spacing">
        <div class="ul-container">
          <article class="policy-doc">
            @if (doc()) {
              <div [innerHTML]="doc()!.contentHtml"></div>
              <p class="muted" style="margin-top: 24px; font-size: 0.82rem;">Last updated: {{ doc()!.updatedAt | date: 'longDate' }}</p>
            } @else {
              <p class="muted">This page hasn't been published yet.</p>
            }
          </article>
        </div>
      </section>
    </main>
  `,
  styles: [`
    .policy-doc {
      max-width: 880px;
      margin: 0 auto;
      background: #fff;
      border-radius: 16px;
      padding: 40px 32px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.04);
      color: #2d2d2d;
      line-height: 1.7;
    }
    .policy-doc :is(h2, h3) { color: #1c2331; margin-top: 1.6em; }
    .policy-doc ul, .policy-doc ol { padding-left: 1.4em; }
    .policy-doc blockquote {
      border-left: 3px solid #f47b29;
      background: #faf5f0;
      padding: 12px 16px;
      border-radius: 8px;
      color: #4b5563;
      margin: 1.2em 0;
    }
  `],
})
export class PolicyPage {
  private route = inject(ActivatedRoute);
  private store = inject(ContentStoreService);

  /** Source the policy key from the route data (set in app.routes). */
  private key = toSignal(this.route.data.pipe(map(d => (d['key'] as 'privacy' | 'terms') ?? 'privacy')), { initialValue: 'privacy' as 'privacy' | 'terms' });

  doc = computed(() => this.store.getPolicy(this.key()));
}
