import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentStoreService } from '../../core/services/content-store.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, PkrCurrencyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private store = inject(ContentStoreService);
  private mock = inject(MockDataService);

  /** Latest 4 published blog posts shown in the homepage slider. */
  latestBlogs = computed(() => this.store.publishedBlogs().slice(0, 4));

  /** Active donation requests shown in the donations slider. */
  donations = signal<DonationRequest[]>([]);
  /** Top 4 published events shown in the events grid. */
  events = computed(() => this.store.publishedEvents().slice(0, 4));

  ngOnInit(): void {
    this.mock.getRequests().subscribe(list => {
      this.donations.set(
        list.filter(r => r.status === 'active' || r.status === 'partially_funded' || r.status === 'fully_funded'),
      );
    });
  }

  monthOf(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-US', { month: 'short' });
  }
  dayOf(iso: string | null): string {
    if (!iso) return '—';
    return String(new Date(iso).getDate()).padStart(2, '0');
  }

  /**
   * Two-stage fallback for donation/event cards: try a known-good asset
   * if the bound src 404s, then hide the broken image element.
   */
  onCardImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const fallback = 'img/donation-1.jpg';
    if (!img.src.endsWith(fallback)) {
      img.src = fallback;
    } else {
      img.style.display = 'none';
    }
  }
}
