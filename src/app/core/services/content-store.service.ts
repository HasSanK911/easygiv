import { Injectable, computed, signal } from '@angular/core';
import { BlogPost, SuccessStory } from '../models';

const BLOG_KEY = 'easygiv_blogs';
const STORY_KEY = 'easygiv_stories';

const SEED_BLOGS: BlogPost[] = [
  {
    id: 1,
    title: 'Give Education, It’s The Best Gift Ever.',
    slug: 'give-education-the-best-gift',
    author: 'Admin',
    category: 'Education',
    excerpt: 'Why supporting a child\'s schooling is the most lasting form of charity you can give.',
    contentHtml: '<p>Education breaks the cycle of poverty in a single generation. Through Easygiv we have helped hundreds of children stay in school by paying tuition, books, and uniforms directly to the institution.</p><p>Every PKR 5,000 covers a full month of fees for a primary-school student in most districts of Pakistan.</p><h3>How your donation helps</h3><ul><li>School fees paid directly to the institution</li><li>Books and uniforms for the term</li><li>Transport stipends where needed</li></ul>',
    coverImageUrl: 'img/blog-1.jpg',
    isPublished: true,
    publishedAt: '2026-04-10T10:00:00Z',
    createdAt: '2026-04-10T10:00:00Z',
    updatedAt: '2026-04-10T10:00:00Z',
  },
  {
    id: 2,
    title: 'Don’t treat oceans as universal garbage cans',
    slug: 'oceans-not-garbage',
    author: 'Admin',
    category: 'Environment',
    excerpt: 'Coastal cleanups funded by donors are removing tons of plastic from Pakistan\'s shoreline.',
    contentHtml: '<p>Plastic pollution is a public-health emergency. Our partner cleanup drives have removed more than 12 tons of plastic from beaches around Karachi this year alone.</p>',
    coverImageUrl: 'img/blog-2.jpg',
    isPublished: true,
    publishedAt: '2026-03-22T10:00:00Z',
    createdAt: '2026-03-22T10:00:00Z',
    updatedAt: '2026-03-22T10:00:00Z',
  },
  {
    id: 3,
    title: 'The sun and the sand makes beaches beautiful',
    slug: 'sun-sand-beaches',
    author: 'Admin',
    category: 'Community',
    excerpt: 'Community-led tourism initiatives are creating jobs in Pakistan\'s coastal villages.',
    contentHtml: '<p>Sustainable, community-led tourism is creating new income for fishing villages along the Makran coast. We\'ve seeded three pilot programs this quarter.</p>',
    coverImageUrl: 'img/blog-3.jpg',
    isPublished: true,
    publishedAt: '2026-02-14T10:00:00Z',
    createdAt: '2026-02-14T10:00:00Z',
    updatedAt: '2026-02-14T10:00:00Z',
  },
];

const SEED_STORIES: SuccessStory[] = [
  {
    id: 1,
    title: 'Aisha\'s mother starts chemotherapy',
    slug: 'aishas-mother-chemotherapy',
    beneficiaryName: 'Aisha Khan',
    category: 'Medical',
    amountRaised: 250000,
    city: 'Lahore',
    summary: 'Thanks to 38 donors, Aisha\'s mother started her chemo at Shaukat Khanum within a week of approval.',
    contentHtml: '<p>When Aisha submitted her request, doctors had given her family less than two weeks to start treatment. Within five days of approval the request reached its PKR 250,000 goal — funded by 38 donors.</p><p>Funds were released directly to the hospital and the first cycle of chemotherapy started on schedule.</p>',
    coverImageUrl: 'img/donations-img-1.png',
    isPublished: true,
    publishedAt: '2026-04-15T10:00:00Z',
    createdAt: '2026-04-15T10:00:00Z',
    updatedAt: '2026-04-15T10:00:00Z',
  },
  {
    id: 2,
    title: '3 children back in school, fully funded',
    slug: 'three-children-back-in-school',
    beneficiaryName: 'Beneficiary #12',
    category: 'Education',
    amountRaised: 80000,
    city: 'Karachi',
    summary: 'A widowed mother of three saw her school-fees request fully funded in 9 days.',
    contentHtml: '<p>22 donors covered an entire year of tuition for three siblings whose mother had been worried about pulling them out of school.</p>',
    coverImageUrl: 'img/donations-img-2.png',
    isPublished: true,
    publishedAt: '2026-04-20T10:00:00Z',
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-04-20T10:00:00Z',
  },
];

function loadList<T>(key: string, seed: T[]): T[] {
  if (typeof localStorage === 'undefined') return seed;
  const raw = localStorage.getItem(key);
  if (!raw) return seed;
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return seed;
  }
}

function persist(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / blocked — ignore
  }
}

@Injectable({ providedIn: 'root' })
export class ContentStoreService {
  private blogsSignal = signal<BlogPost[]>(loadList<BlogPost>(BLOG_KEY, SEED_BLOGS));
  private storiesSignal = signal<SuccessStory[]>(loadList<SuccessStory>(STORY_KEY, SEED_STORIES));

  blogs = computed(() => this.blogsSignal());
  publishedBlogs = computed(() =>
    this.blogsSignal()
      .filter(b => b.isPublished)
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')),
  );
  stories = computed(() => this.storiesSignal());
  publishedStories = computed(() =>
    this.storiesSignal()
      .filter(s => s.isPublished)
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')),
  );

  getBlog(idOrSlug: string | number): BlogPost | undefined {
    const list = this.blogsSignal();
    if (typeof idOrSlug === 'number') return list.find(b => b.id === idOrSlug);
    const id = Number(idOrSlug);
    if (!Number.isNaN(id)) {
      const byId = list.find(b => b.id === id);
      if (byId) return byId;
    }
    return list.find(b => b.slug === idOrSlug);
  }

  getStory(idOrSlug: string | number): SuccessStory | undefined {
    const list = this.storiesSignal();
    if (typeof idOrSlug === 'number') return list.find(s => s.id === idOrSlug);
    const id = Number(idOrSlug);
    if (!Number.isNaN(id)) {
      const byId = list.find(s => s.id === id);
      if (byId) return byId;
    }
    return list.find(s => s.slug === idOrSlug);
  }

  saveBlog(input: Partial<BlogPost> & { id?: number }) {
    const list = this.blogsSignal();
    const now = new Date().toISOString();
    if (input.id) {
      const next = list.map(b => b.id === input.id ? this.mergeBlog(b, input, now) : b);
      this.blogsSignal.set(next);
      persist(BLOG_KEY, next);
      return;
    }
    const id = (Math.max(0, ...list.map(b => b.id)) || 0) + 1;
    const created: BlogPost = {
      id,
      title: input.title ?? 'Untitled',
      slug: input.slug || this.slugify(input.title ?? `post-${id}`),
      author: input.author ?? 'Admin',
      category: input.category ?? 'General',
      excerpt: input.excerpt ?? '',
      contentHtml: input.contentHtml ?? '',
      coverImageUrl: input.coverImageUrl ?? null,
      isPublished: input.isPublished ?? false,
      publishedAt: input.isPublished ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...list];
    this.blogsSignal.set(next);
    persist(BLOG_KEY, next);
  }

  deleteBlog(id: number) {
    const next = this.blogsSignal().filter(b => b.id !== id);
    this.blogsSignal.set(next);
    persist(BLOG_KEY, next);
  }

  saveStory(input: Partial<SuccessStory> & { id?: number }) {
    const list = this.storiesSignal();
    const now = new Date().toISOString();
    if (input.id) {
      const next = list.map(s => s.id === input.id ? this.mergeStory(s, input, now) : s);
      this.storiesSignal.set(next);
      persist(STORY_KEY, next);
      return;
    }
    const id = (Math.max(0, ...list.map(s => s.id)) || 0) + 1;
    const created: SuccessStory = {
      id,
      title: input.title ?? 'Untitled story',
      slug: input.slug || this.slugify(input.title ?? `story-${id}`),
      beneficiaryName: input.beneficiaryName ?? '',
      category: input.category ?? 'General',
      amountRaised: input.amountRaised ?? 0,
      city: input.city ?? '',
      summary: input.summary ?? '',
      contentHtml: input.contentHtml ?? '',
      coverImageUrl: input.coverImageUrl ?? null,
      isPublished: input.isPublished ?? false,
      publishedAt: input.isPublished ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...list];
    this.storiesSignal.set(next);
    persist(STORY_KEY, next);
  }

  deleteStory(id: number) {
    const next = this.storiesSignal().filter(s => s.id !== id);
    this.storiesSignal.set(next);
    persist(STORY_KEY, next);
  }

  private mergeBlog(prev: BlogPost, input: Partial<BlogPost>, now: string): BlogPost {
    const becomingPublished = input.isPublished === true && !prev.isPublished;
    return {
      ...prev,
      ...input,
      slug: input.slug || prev.slug,
      publishedAt: becomingPublished ? now : input.publishedAt ?? prev.publishedAt,
      updatedAt: now,
    } as BlogPost;
  }

  private mergeStory(prev: SuccessStory, input: Partial<SuccessStory>, now: string): SuccessStory {
    const becomingPublished = input.isPublished === true && !prev.isPublished;
    return {
      ...prev,
      ...input,
      slug: input.slug || prev.slug,
      publishedAt: becomingPublished ? now : input.publishedAt ?? prev.publishedAt,
      updatedAt: now,
    } as SuccessStory;
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 80) || 'untitled';
  }
}
