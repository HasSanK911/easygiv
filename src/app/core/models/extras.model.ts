import { BankDetails } from '../../shared/components/bank-details/bank-details.component';

export interface AppEvent {
  id: number;
  title: string;
  slug: string;
  description: string;
  contentHtml: string;
  city: string;
  venue: string;
  startsAt: string;
  endsAt: string | null;
  coverImageUrl: string | null;
  registerUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: number;
  authorName: string;
  authorRole: string;
  quote: string;
  rating: number;
  photoUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContentCategory {
  id: number;
  name: string;
  slug: string;
  scope: 'blog' | 'success_story';
  isActive: boolean;
}

export interface PolicyDoc {
  /** Stable key — `privacy` or `terms`. */
  key: 'privacy' | 'terms';
  title: string;
  contentHtml: string;
  updatedAt: string;
}

export type { BankDetails };
