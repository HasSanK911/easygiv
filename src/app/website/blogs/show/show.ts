import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { map } from 'rxjs';
import { ContentStoreService } from '../../../core/services/content-store.service';

@Component({
  selector: 'app-show',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './show.html',
  styleUrl: './show.css',
})
export class Show {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(ContentStoreService);

  readonly blogId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('blogId'))),
    { initialValue: null },
  );

  readonly post = computed(() => {
    const id = this.blogId();
    if (!id) return undefined;
    return this.store.getBlog(id);
  });

  readonly title = computed(() => this.post()?.title ?? 'Blog post');

  readonly heroImage = computed(() => this.post()?.coverImageUrl || 'img/blog-b-1.jpg');

  readonly recentPosts = computed(() =>
    this.store.publishedBlogs()
      .filter(p => p.id !== this.post()?.id)
      .slice(0, 3),
  );

  postTitle(id: string | number): string {
    return this.store.getBlog(id)?.title ?? 'Blog post';
  }

  preventSubmit(event: Event): void {
    event.preventDefault();
  }
}
