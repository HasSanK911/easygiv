export interface Charity {
  id: number;
  name: string;
  description: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface TeamMember {
  id: number;
  name: string;
  title: string;
  bio: string | null;
  photoUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}
