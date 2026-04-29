import { Injectable, computed, signal } from '@angular/core';
import { BlogPost, SuccessStory, AppEvent, FaqItem, Testimonial, ContentCategory, PolicyDoc } from '../models';

/* Bumped from "_v1" → "_v2" so existing localStorage with the old broken
   image paths gets discarded and the new seed kicks in. */
const BLOG_KEY = 'easygiv_blogs_v2';
const STORY_KEY = 'easygiv_stories_v2';
const EVENT_KEY = 'easygiv_events_v2';
const FAQ_KEY = 'easygiv_faq';
const TESTIMONIAL_KEY = 'easygiv_testimonials';
const CONTENT_CAT_KEY = 'easygiv_content_categories';
const POLICY_KEY = 'easygiv_policies';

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
    coverImageUrl: 'img/donation-1.jpg',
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
    coverImageUrl: 'img/donation-2.jpg',
    isPublished: true,
    publishedAt: '2026-04-20T10:00:00Z',
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-04-20T10:00:00Z',
  },
];

const SEED_EVENTS: AppEvent[] = [
  {
    id: 1,
    title: 'Lahore Iftar Drive 2026',
    slug: 'lahore-iftar-drive-2026',
    description: 'Pack and distribute 1,000 iftar boxes across underserved neighbourhoods.',
    contentHtml: '<p>Volunteer to pack iftar boxes at our Gulberg warehouse, then ride along to deliver them across 4 neighbourhoods. Lunch + transport provided.</p>',
    city: 'Lahore',
    venue: 'Easygiv Warehouse, Gulberg III',
    startsAt: '2026-05-12T17:00:00Z',
    endsAt: '2026-05-12T22:00:00Z',
    coverImageUrl: 'img/event-img.jpg',
    registerUrl: 'https://forms.example.com/iftar',
    isPublished: true,
    createdAt: '2026-04-01T10:00:00Z',
    updatedAt: '2026-04-01T10:00:00Z',
  },
  {
    id: 2,
    title: 'Karachi Health Camp',
    slug: 'karachi-health-camp',
    description: 'Free health screenings and basic medicines for 500 patients.',
    contentHtml: '<p>Partnering with local doctors to provide free check-ups and basic medication.</p>',
    city: 'Karachi',
    venue: 'Lyari Community Center',
    startsAt: '2026-06-08T08:00:00Z',
    endsAt: '2026-06-08T16:00:00Z',
    coverImageUrl: 'img/event-details.jpg',
    registerUrl: null,
    isPublished: true,
    createdAt: '2026-04-15T10:00:00Z',
    updatedAt: '2026-04-15T10:00:00Z',
  },
];

const SEED_FAQ: FaqItem[] = [
  { id: 1, question: 'How are beneficiaries verified?', answer: 'Each beneficiary submits CNIC documents. A Request Admin reviews them, contacts references, and only then approves the account.', category: 'Trust', sortOrder: 1, isPublished: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 2, question: 'Is my donation tax-deductible?', answer: 'Easygiv is a registered non-profit. You can request a tax-receipt for any donation from your donor dashboard.', category: 'Donations', sortOrder: 2, isPublished: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 3, question: 'What happens to unused funds?', answer: 'If a request is withdrawn before disbursement, donors are offered a refund or the option to redirect to another active request.', category: 'Donations', sortOrder: 3, isPublished: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
];

const SEED_TESTIMONIALS: Testimonial[] = [
  { id: 1, authorName: 'Sara Ahmed', authorRole: 'Monthly donor', quote: 'I love seeing exactly which family my donation went to. The SMS receipts close the loop.', rating: 5, photoUrl: 'img/user-1.png', isPublished: true, sortOrder: 1, createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-02-01T00:00:00Z' },
  { id: 2, authorName: 'Hassan Raza', authorRole: 'Beneficiary', quote: 'Easygiv kept my family from being evicted last winter. We can never repay this kindness.', rating: 5, photoUrl: 'img/user-2.png', isPublished: true, sortOrder: 2, createdAt: '2026-03-10T00:00:00Z', updatedAt: '2026-03-10T00:00:00Z' },
];

const SEED_CONTENT_CATS: ContentCategory[] = [
  { id: 1, name: 'Education', slug: 'education', scope: 'blog', isActive: true },
  { id: 2, name: 'Environment', slug: 'environment', scope: 'blog', isActive: true },
  { id: 3, name: 'Community', slug: 'community', scope: 'blog', isActive: true },
  { id: 4, name: 'Medical', slug: 'medical', scope: 'success_story', isActive: true },
  { id: 5, name: 'Education', slug: 'education-stories', scope: 'success_story', isActive: true },
  { id: 6, name: 'Welfare', slug: 'welfare', scope: 'success_story', isActive: true },
];

const SEED_POLICIES: PolicyDoc[] = [
  {
    key: 'privacy',
    title: 'Privacy Policy',
    contentHtml: '<h2>Easygiv Privacy Policy</h2><p>We collect only the personal information necessary to verify beneficiaries, process donations, and communicate with you about your account.</p><h3>What we collect</h3><ul><li>Identity documents (beneficiaries only)</li><li>Contact info (email, phone)</li><li>Payment metadata (we never store card numbers)</li></ul>',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    key: 'terms',
    title: 'Terms & Conditions',
    contentHtml: '<h2>Easygiv Terms of Service</h2><p>By using Easygiv, you agree to use the platform only for the purpose for which it is provided — connecting verified beneficiaries with donors in good faith.</p>',
    updatedAt: '2026-01-01T00:00:00Z',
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

function loadObject<T>(key: string, seed: T): T {
  if (typeof localStorage === 'undefined') return seed;
  const raw = localStorage.getItem(key);
  if (!raw) return seed;
  try { return JSON.parse(raw) as T; } catch { return seed; }
}

@Injectable({ providedIn: 'root' })
export class ContentStoreService {
  private blogsSignal = signal<BlogPost[]>(loadList<BlogPost>(BLOG_KEY, SEED_BLOGS));
  private storiesSignal = signal<SuccessStory[]>(loadList<SuccessStory>(STORY_KEY, SEED_STORIES));
  private eventsSignal = signal<AppEvent[]>(loadList<AppEvent>(EVENT_KEY, SEED_EVENTS));
  private faqSignal = signal<FaqItem[]>(loadList<FaqItem>(FAQ_KEY, SEED_FAQ));
  private testimonialsSignal = signal<Testimonial[]>(loadList<Testimonial>(TESTIMONIAL_KEY, SEED_TESTIMONIALS));
  private contentCatsSignal = signal<ContentCategory[]>(loadList<ContentCategory>(CONTENT_CAT_KEY, SEED_CONTENT_CATS));
  private policiesSignal = signal<PolicyDoc[]>(loadList<PolicyDoc>(POLICY_KEY, SEED_POLICIES));

  events = computed(() => this.eventsSignal());
  publishedEvents = computed(() =>
    this.eventsSignal().filter(e => e.isPublished).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  );
  faq = computed(() => this.faqSignal());
  publishedFaq = computed(() =>
    this.faqSignal().filter(f => f.isPublished).sort((a, b) => a.sortOrder - b.sortOrder),
  );
  testimonials = computed(() => this.testimonialsSignal());
  publishedTestimonials = computed(() =>
    this.testimonialsSignal().filter(t => t.isPublished).sort((a, b) => a.sortOrder - b.sortOrder),
  );
  contentCategories = computed(() => this.contentCatsSignal());
  blogCategories = computed(() => this.contentCatsSignal().filter(c => c.scope === 'blog' && c.isActive));
  storyCategories = computed(() => this.contentCatsSignal().filter(c => c.scope === 'success_story' && c.isActive));
  policies = computed(() => this.policiesSignal());

  getPolicy(key: 'privacy' | 'terms'): PolicyDoc | undefined {
    return this.policiesSignal().find(p => p.key === key);
  }

  /* ----- events ----- */
  saveEvent(input: Partial<AppEvent> & { id?: number }) {
    const list = this.eventsSignal();
    const now = new Date().toISOString();
    if (input.id) {
      const next = list.map(e => e.id === input.id ? { ...e, ...input, slug: input.slug || e.slug, updatedAt: now } as AppEvent : e);
      this.eventsSignal.set(next); persist(EVENT_KEY, next); return;
    }
    const id = (Math.max(0, ...list.map(e => e.id)) || 0) + 1;
    const created: AppEvent = {
      id,
      title: input.title ?? 'Untitled event',
      slug: input.slug || this.slugify(input.title ?? `event-${id}`),
      description: input.description ?? '',
      contentHtml: input.contentHtml ?? '',
      city: input.city ?? '',
      venue: input.venue ?? '',
      startsAt: input.startsAt ?? now,
      endsAt: input.endsAt ?? null,
      coverImageUrl: input.coverImageUrl ?? null,
      registerUrl: input.registerUrl ?? null,
      isPublished: input.isPublished ?? false,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...list];
    this.eventsSignal.set(next); persist(EVENT_KEY, next);
  }
  deleteEvent(id: number) {
    const next = this.eventsSignal().filter(e => e.id !== id);
    this.eventsSignal.set(next); persist(EVENT_KEY, next);
  }

  /* ----- FAQ ----- */
  saveFaq(input: Partial<FaqItem> & { id?: number }) {
    const list = this.faqSignal();
    const now = new Date().toISOString();
    if (input.id) {
      const next = list.map(f => f.id === input.id ? { ...f, ...input, updatedAt: now } as FaqItem : f);
      this.faqSignal.set(next); persist(FAQ_KEY, next); return;
    }
    const id = (Math.max(0, ...list.map(f => f.id)) || 0) + 1;
    const created: FaqItem = {
      id,
      question: input.question ?? '',
      answer: input.answer ?? '',
      category: input.category ?? 'General',
      sortOrder: input.sortOrder ?? list.length + 1,
      isPublished: input.isPublished ?? true,
      createdAt: now,
      updatedAt: now,
    };
    const next = [...list, created];
    this.faqSignal.set(next); persist(FAQ_KEY, next);
  }
  deleteFaq(id: number) {
    const next = this.faqSignal().filter(f => f.id !== id);
    this.faqSignal.set(next); persist(FAQ_KEY, next);
  }

  /* ----- testimonials ----- */
  saveTestimonial(input: Partial<Testimonial> & { id?: number }) {
    const list = this.testimonialsSignal();
    const now = new Date().toISOString();
    if (input.id) {
      const next = list.map(t => t.id === input.id ? { ...t, ...input, updatedAt: now } as Testimonial : t);
      this.testimonialsSignal.set(next); persist(TESTIMONIAL_KEY, next); return;
    }
    const id = (Math.max(0, ...list.map(t => t.id)) || 0) + 1;
    const created: Testimonial = {
      id,
      authorName: input.authorName ?? '',
      authorRole: input.authorRole ?? '',
      quote: input.quote ?? '',
      rating: input.rating ?? 5,
      photoUrl: input.photoUrl ?? null,
      isPublished: input.isPublished ?? true,
      sortOrder: input.sortOrder ?? list.length + 1,
      createdAt: now,
      updatedAt: now,
    };
    const next = [...list, created];
    this.testimonialsSignal.set(next); persist(TESTIMONIAL_KEY, next);
  }
  deleteTestimonial(id: number) {
    const next = this.testimonialsSignal().filter(t => t.id !== id);
    this.testimonialsSignal.set(next); persist(TESTIMONIAL_KEY, next);
  }

  /* ----- content categories (blog + success story) ----- */
  saveContentCategory(input: Partial<ContentCategory> & { id?: number }) {
    const list = this.contentCatsSignal();
    if (input.id) {
      const next = list.map(c => c.id === input.id ? { ...c, ...input } as ContentCategory : c);
      this.contentCatsSignal.set(next); persist(CONTENT_CAT_KEY, next); return;
    }
    const id = (Math.max(0, ...list.map(c => c.id)) || 0) + 1;
    const created: ContentCategory = {
      id,
      name: input.name ?? 'Untitled',
      slug: input.slug || this.slugify(input.name ?? `cat-${id}`),
      scope: input.scope ?? 'blog',
      isActive: input.isActive ?? true,
    };
    const next = [...list, created];
    this.contentCatsSignal.set(next); persist(CONTENT_CAT_KEY, next);
  }
  deleteContentCategory(id: number) {
    const next = this.contentCatsSignal().filter(c => c.id !== id);
    this.contentCatsSignal.set(next); persist(CONTENT_CAT_KEY, next);
  }

  /* ----- policies (privacy / terms) ----- */
  savePolicy(input: PolicyDoc) {
    const now = new Date().toISOString();
    const list = this.policiesSignal();
    const next = list.some(p => p.key === input.key)
      ? list.map(p => p.key === input.key ? { ...input, updatedAt: now } : p)
      : [...list, { ...input, updatedAt: now }];
    this.policiesSignal.set(next); persist(POLICY_KEY, next);
  }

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
