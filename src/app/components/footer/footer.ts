import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ContentStoreService } from '../../core/services/content-store.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  private store = inject(ContentStoreService);

  /** Most recent 2 published blog posts shown in the footer "Recent Posts" widget. */
  recentPosts = computed(() => this.store.publishedBlogs().slice(0, 2));

  /** Live copyright year — replaces the legacy vendor JS that filled #footer-copyright-year. */
  year = new Date().getFullYear();

  preventSubmit(event: Event): void {
    event.preventDefault();
  }
}
