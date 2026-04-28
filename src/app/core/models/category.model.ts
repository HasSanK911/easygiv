export interface Category {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  isActive: boolean;
  createdBy?: number;
  requestCount?: number;
  createdAt?: string;
}
