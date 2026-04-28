import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { DividerModule } from 'primeng/divider';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { AuthService } from '../../core/services/auth.service';
import { AdminLevel, UserRole } from '../../core/models';

interface RoleOption { value: UserRole; label: string; icon: string; }
interface AdminOption { value: AdminLevel; label: string; }

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    CheckboxModule,
    DividerModule,
    MessageModule,
    SelectModule,
  ],
  templateUrl: './login.html',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  selectedRole = signal<UserRole>('donor');

  roleOptions: RoleOption[] = [
    { value: 'donor', label: 'Donor', icon: 'pi-heart' },
    { value: 'beneficiary', label: 'Beneficiary', icon: 'pi-user' },
  ];

  adminLevels: AdminOption[] = [
    { value: 'super', label: 'Super Admin' },
    { value: 'request', label: 'Request Admin' },
    { value: 'finance', label: 'Finance Admin' },
    { value: 'support', label: 'Support Admin' },
  ];

  form = this.fb.nonNullable.group({
    identifier: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rememberMe: [false],
    adminLevel: ['super' as AdminLevel],
  });

  setRole(role: UserRole) { this.selectedRole.set(role); }

  submit() {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const value = this.form.getRawValue();
    const role = this.selectedRole();
    const adminLevel = role === 'admin' ? value.adminLevel : null;
    this.auth.login({ identifier: value.identifier, password: value.password, rememberMe: value.rememberMe }, role, adminLevel)
      .subscribe({
        next: () => {
          this.loading.set(false);
          if (role === 'donor') this.router.navigate(['/donor/dashboard']);
          else if (role === 'beneficiary') this.router.navigate(['/beneficiary/dashboard']);
          else this.router.navigate(['/admin']);
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Invalid credentials. Please try again.');
        },
      });
  }
}
