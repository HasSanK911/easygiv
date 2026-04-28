import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AdminLevel, UserRole } from '../models';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  router.navigate(['/auth/login']);
  return false;
};

export const roleGuard = (roles: UserRole | UserRole[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isLoggedIn()) {
      router.navigate(['/auth/login']);
      return false;
    }
    if (!auth.hasRole(roles)) {
      router.navigate(['/']);
      return false;
    }
    return true;
  };
};

export const adminLevelGuard = (levels: AdminLevel | AdminLevel[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.hasRole('admin') || !auth.hasAdminLevel(levels)) {
      router.navigate(['/admin']);
      return false;
    }
    return true;
  };
};

export const activeAccountGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.user()?.status !== 'active') {
    router.navigate(['/auth/pending']);
    return false;
  }
  return true;
};
