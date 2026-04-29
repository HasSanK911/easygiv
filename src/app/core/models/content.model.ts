export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  author: string;
  category: string;
  excerpt: string;
  contentHtml: string;
  coverImageUrl: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SuccessStory {
  id: number;
  title: string;
  slug: string;
  beneficiaryName: string;
  category: string;
  amountRaised: number;
  city: string;
  summary: string;
  contentHtml: string;
  coverImageUrl: string | null;
  /** Optional gallery: extra images shown after the cover on the public detail page. */
  galleryUrls?: string[];
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
