export type UserRole = 'donor' | 'beneficiary' | 'admin';
export type AdminLevel = 'super' | 'request' | 'finance' | 'support';
export type UserStatus = 'pending' | 'active' | 'suspended' | 'rejected';

export interface SocialLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  whatsapp?: string;
}

export interface User {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  adminLevel: AdminLevel | null;
  status: UserStatus;
  isAnonymous: boolean;
  nationality: string | null;
  avatarUrl?: string | null;
  address?: string;
  city?: string;
  social?: SocialLinks;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterDonorPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  passwordConfirmation: string;
  nationality: string;
  anonymousMode?: boolean;
  termsAccepted: boolean;
}

export interface RegisterBeneficiaryPayload {
  fullName: string;
  phone: string;
  cnicNumber: string;
  cnicPhotoFront: File | null;
  cnicPhotoBack: File | null;
  profilePhoto?: File | null;
  password: string;
  passwordConfirmation: string;
  address: string;
  city: string;
  familySize: number;
  familyCircumstances: string;
  easypaisaNumber?: string;
  jazzcashNumber?: string;
  anonymousMode?: boolean;
  termsAccepted: boolean;
}
