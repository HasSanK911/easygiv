import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentStoreService } from '../../../core/services/content-store.service';

@Component({
  selector: 'app-blogs-index',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blogs-index.html',
  styleUrl: './blogs-index.css',
})
export class BlogsIndex {
  private store = inject(ContentStoreService);

  posts = this.store.publishedBlogs;

  /** Mon abbreviation for the date badge shown on the cover. */
  monthOf = (iso: string | null) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString('en-US', { month: 'short' });
  };
  dayOf = (iso: string | null) => {
    if (!iso) return '—';
    return String(new Date(iso).getDate()).padStart(2, '0');
  };

  hasPosts = computed(() => this.posts().length > 0);
}
