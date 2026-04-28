import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentStoreService } from '../../core/services/content-store.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private store = inject(ContentStoreService);

  /** Latest 4 published blog posts shown in the homepage slider. */
  latestBlogs = computed(() => this.store.publishedBlogs().slice(0, 4));

  monthOf(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-US', { month: 'short' });
  }
  dayOf(iso: string | null): string {
    if (!iso) return '—';
    return String(new Date(iso).getDate()).padStart(2, '0');
  }
}
