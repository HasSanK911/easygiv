export interface BeneficiaryProfile {
  id: number;
  userId: number;
  fullName?: string;
  phone?: string;
  cnicNumber?: string;
  cnicPhotoFrontUrl?: string;
  cnicPhotoBackUrl?: string;
  profilePhotoUrl: string | null;
  address: string;
  city: string;
  familySize: number;
  familyCircumstances: string;
  householdId: number | null;
  easypaisaNumber: string | null;
  jazzcashNumber: string | null;
  verifiedAt: string | null;
  verifiedBy?: number | null;
  isAnonymous?: boolean;
  status?: 'pending' | 'active' | 'suspended' | 'rejected';
  internalNotes?: string;
  createdAt?: string;
}
