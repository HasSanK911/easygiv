import { Category } from './category.model';
import { BeneficiaryProfile } from './beneficiary.model';
import { RequestDocument } from './document.model';

export type RequestStatus =
  | 'draft'
  | 'pending_review'
  | 'active'
  | 'partially_funded'
  | 'fully_funded'
  | 'completed'
  | 'rejected'
  | 'withdrawn';

export type RequestUrgency = 'regular' | 'urgent';
export type DisbursementMethod = 'platform' | 'easypaisa' | 'jazzcash';

export interface DonationRequest {
  id: number;
  beneficiaryId: number;
  beneficiary?: BeneficiaryProfile;
  beneficiaryName?: string;
  categoryId: number;
  category?: Category;
  title: string;
  description: string;
  amountRequested: number;
  amountFunded: number;
  fundingPercentage: number;
  status: RequestStatus;
  urgency: RequestUrgency;
  isZakatEligible: boolean;
  disbursementMethod: DisbursementMethod;
  targetDate: string | null;
  documents?: RequestDocument[];
  internalNotes?: string;
  rejectionReason?: string;
  approvedAt: string | null;
  approvedBy?: number | null;
  fundsReleasedAt?: string | null;
  fundsReleasedBy?: number | null;
  city?: string;
  imageUrl?: string;
  donorsCount?: number;
  createdAt: string;
}

export interface CreateRequestPayload {
  title: string;
  description: string;
  urgency: RequestUrgency;
  targetDate?: string;
  categoryId: number;
  amountRequested: number;
  disbursementMethod: DisbursementMethod;
  isZakatEligible?: boolean;
  documents?: File[];
}

export interface RequestFilters {
  category?: number;
  urgency?: RequestUrgency;
  status?: RequestStatus;
  city?: string;
  zakatOnly?: boolean;
  search?: string;
  page?: number;
  perPage?: number;
}
