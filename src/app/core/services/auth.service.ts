import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, delay, tap } from 'rxjs';
import { AdminLevel, AuthResponse, LoginPayload, RegisterBeneficiaryPayload, RegisterDonorPayload, User, UserRole } from '../models';

const STORAGE_KEY = 'easygiv_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<User | null>(this.restoreUser());

  readonly user = computed(() => this.currentUser());
  readonly isLoggedIn = computed(() => !!this.currentUser());
  readonly userRole = computed<UserRole | null>(() => this.currentUser()?.role ?? null);
  readonly adminLevel = computed<AdminLevel | null>(() => this.currentUser()?.adminLevel ?? null);

  constructor(private router: Router) {}

  login(payload: LoginPayload, role: UserRole = 'donor', adminLevel: AdminLevel | null = null): Observable<AuthResponse> {
    const mockUser: User = {
      id: 1,
      name: role === 'admin' ? this.adminNameFor(adminLevel) : 'John Doe',
      email: payload.identifier.includes('@') ? payload.identifier : 'user@easygiv.com',
      phone: payload.identifier.includes('@') ? null : payload.identifier,
      role,
      adminLevel: role === 'admin' ? adminLevel : null,
      status: 'active',
      isAnonymous: false,
      nationality: 'Pakistan',
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };

    const response: AuthResponse = { user: mockUser, token: 'mock-token-' + Date.now() };

    return of(response).pipe(
      delay(400),
      tap(res => this.persist(res)),
    );
  }

  registerDonor(payload: RegisterDonorPayload): Observable<AuthResponse> {
    const user: User = {
      id: Math.floor(Math.random() * 1000) + 100,
      name: payload.fullName,
      email: payload.email,
      phone: payload.phone ?? null,
      role: 'donor',
      adminLevel: null,
      status: 'active',
      isAnonymous: !!payload.anonymousMode,
      nationality: payload.nationality,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };
    return of({ user, token: 'mock-token-' + Date.now() } as AuthResponse).pipe(
      delay(500),
      tap(res => this.persist(res)),
    );
  }

  registerBeneficiary(payload: RegisterBeneficiaryPayload): Observable<AuthResponse> {
    const user: User = {
      id: Math.floor(Math.random() * 1000) + 200,
      name: payload.fullName,
      email: null,
      phone: payload.phone,
      role: 'beneficiary',
      adminLevel: null,
      status: 'pending',
      isAnonymous: !!payload.anonymousMode,
      nationality: 'Pakistan',
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };
    return of({ user, token: 'mock-token-' + Date.now() } as AuthResponse).pipe(
      delay(500),
      tap(res => this.persist(res)),
    );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  hasRole(role: UserRole | UserRole[]): boolean {
    const current = this.currentUser()?.role;
    if (!current) return false;
    return Array.isArray(role) ? role.includes(current) : current === role;
  }

  hasAdminLevel(level: AdminLevel | AdminLevel[]): boolean {
    const current = this.currentUser()?.adminLevel;
    if (!current) return false;
    return Array.isArray(level) ? level.includes(current) : current === level;
  }

  private persist(res: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res));
    this.currentUser.set(res.user);
  }

  private restoreUser(): User | null {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as AuthResponse;
      return parsed.user ?? null;
    } catch {
      return null;
    }
  }

  private adminNameFor(level: AdminLevel | null): string {
    switch (level) {
      case 'super':
        return 'Super Admin';
      case 'request':
        return 'Request Admin';
      case 'finance':
        return 'Finance Admin';
      case 'support':
        return 'Support Admin';
      default:
        return 'Admin User';
    }
  }
}
