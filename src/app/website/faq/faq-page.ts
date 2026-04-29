import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentStoreService } from '../../core/services/content-store.service';
import { FaqItem } from '../../core/models';

@Component({
  selector: 'app-faq-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main>
      <section class="ul-breadcrumb ul-section-spacing">
        <div class="ul-container">
          <h2 class="ul-breadcrumb-title">Frequently asked questions</h2>
          <ul class="ul-breadcrumb-nav">
            <li><a routerLink="/home">Home</a></li>
            <li><span class="separator"><i class="flaticon-right"></i></span></li>
            <li>FAQ</li>
          </ul>
        </div>
      </section>

      <section class="ul-section-spacing">
        <div class="ul-container faq-wrap">
          @if (groups().length) {
            @for (g of groups(); track g.category) {
              <h3 class="cat">{{ g.category }}</h3>
              <div class="acc">
                @for (f of g.items; track f.id) {
                  <details [open]="openId() === f.id" (toggle)="onToggle(f.id, $event)">
                    <summary>
                      <span>{{ f.question }}</span>
                      <i class="pi pi-chevron-down"></i>
                    </summary>
                    <p>{{ f.answer }}</p>
                  </details>
                }
              </div>
            }
          } @else {
            <p class="muted">No FAQ entries yet.</p>
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .faq-wrap { max-width: 880px; margin: 0 auto; }
    .cat { margin: 24px 0 8px; color: #1c2331; font-weight: 700; }
    .acc { display: flex; flex-direction: column; gap: 8px; }
    details {
      background: #fff; border: 1px solid #e5e7eb; border-radius: 12px;
      padding: 16px 20px; transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    details[open] { border-color: rgba(244,123,41,0.5); box-shadow: 0 4px 16px rgba(244,123,41,0.06); }
    summary {
      display: flex; align-items: center; justify-content: space-between;
      cursor: pointer; font-weight: 600; color: #1c2331; list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    summary i { transition: transform 0.2s ease; color: #f47b29; }
    details[open] summary i { transform: rotate(180deg); }
    details p { margin: 12px 0 0; color: #4b5563; line-height: 1.6; }
  `],
})
export class FaqPage {
  private store = inject(ContentStoreService);
  openId = signal<number | null>(null);

  groups = computed(() => {
    const items = this.store.publishedFaq();
    const map = new Map<string, FaqItem[]>();
    for (const f of items) {
      if (!map.has(f.category)) map.set(f.category, []);
      map.get(f.category)!.push(f);
    }
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  });

  onToggle(id: number, e: Event) {
    const det = e.target as HTMLDetailsElement;
    if (det.open) this.openId.set(id);
    else if (this.openId() === id) this.openId.set(null);
  }
}
