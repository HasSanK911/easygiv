import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { SocialLinks, User } from '../models';
import { BankDetails } from '../../shared/components/bank-details/bank-details.component';

const STORAGE_KEY = 'easygiv_user_profiles';

interface ProfileDoc {
  email?: string | null;
  phone?: string | null;
  address?: string;
  city?: string;
  social?: SocialLinks;
  bank?: BankDetails;
  /** Free-form per-role extras (e.g. beneficiary easypaisa wallet). */
  extras?: Record<string, string | null | undefined>;
}

type Store = Record<string, ProfileDoc>;

function loadStore(): Store {
  if (typeof localStorage === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Store; } catch { return {}; }
}

function persistStore(s: Store) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

/**
 * Lightweight per-user profile extras layered on top of AuthService.user().
 * Until the Laravel API ships, this gives donor / beneficiary / super-admin
 * profile pages a real editable phone / email / address / social / bank store
 * keyed by user id and persisted to localStorage.
 */
@Injectable({ providedIn: 'root' })
export class UserStoreService {
  private auth = inject(AuthService);
  private storeSignal = signal<Store>(loadStore());

  readonly profile = computed<ProfileDoc>(() => {
    const u = this.auth.user();
    if (!u) return {};
    const overlay = this.storeSignal()[String(u.id)] ?? {};
    return {
      email: overlay.email ?? u.email ?? '',
      phone: overlay.phone ?? u.phone ?? '',
      address: overlay.address ?? u.address ?? '',
      city: overlay.city ?? u.city ?? '',
      social: overlay.social ?? u.social ?? {},
      bank: overlay.bank,
      extras: overlay.extras ?? {},
    };
  });

  saveProfile(patch: Partial<ProfileDoc>): void {
    const u = this.auth.user();
    if (!u) return;
    const key = String(u.id);
    const prev = this.storeSignal();
    const next: Store = {
      ...prev,
      [key]: {
        ...(prev[key] ?? {}),
        ...patch,
        social: patch.social ? { ...(prev[key]?.social ?? {}), ...patch.social } : prev[key]?.social,
        extras: patch.extras ? { ...(prev[key]?.extras ?? {}), ...patch.extras } : prev[key]?.extras,
      },
    };
    this.storeSignal.set(next);
    persistStore(next);
  }

  saveBank(bank: BankDetails): void {
    this.saveProfile({ bank });
  }

  /** All profiles with a bank doc — used by the super admin verification queue. */
  bankAccountsForReview = computed(() => {
    const all = this.storeSignal();
    return Object.entries(all)
      .filter(([, doc]) => !!doc.bank)
      .map(([userId, doc]) => ({ userId: Number(userId), bank: doc.bank as BankDetails }));
  });

  setBankStatusFor(userId: number, bank: BankDetails) {
    const key = String(userId);
    const prev = this.storeSignal();
    const next: Store = {
      ...prev,
      [key]: { ...(prev[key] ?? {}), bank },
    };
    this.storeSignal.set(next);
    persistStore(next);
  }

  /** Hook signal-effect for diagnostics — never used in production. */
  private _ = effect(() => void this.storeSignal());
}
