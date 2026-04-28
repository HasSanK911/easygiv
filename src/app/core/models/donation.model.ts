import { DonationRequest } from './donation-request.model';

export type PaymentMethod = 'stripe' | 'paypal' | 'easypaisa' | 'jazzcash';
export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type RecurringInterval = 'monthly';

export interface Donation {
  id: number;
  donorId: number;
  donorName: string | null;
  requestId: number;
  request?: DonationRequest;
  requestTitle?: string;
  amount: number;
  isAnonymous: boolean;
  message: string | null;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  isRecurring: boolean;
  recurringInterval: RecurringInterval | null;
  nextChargeDate: string | null;
  createdAt: string;
}

export interface DonationPayload {
  requestId: number;
  amount: number;
  donationType: 'one-time' | 'recurring';
  recurringInterval?: RecurringInterval;
  isAnonymous?: boolean;
  message?: string;
  paymentMethod: PaymentMethod;
}
