import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule, MessageModule],
  template: `
    <h1>Forgot password?</h1>
    <p class="lead">Enter your email and we'll send you a reset link.</p>

    @if (sent()) {
      <p-message severity="success" text="If an account exists for that address, a reset link has been sent." styleClass="full-width mb-3"></p-message>
    }

    <form [formGroup]="form" (ngSubmit)="submit()">
      <div class="form-group">
        <label>Email</label>
        <input pInputText type="email" formControlName="email" class="full-width" placeholder="you@example.com" />
      </div>
      <p-button type="submit" label="Send reset link" styleClass="p-button-primary full-width"></p-button>
      <div class="alt-action">
        <a routerLink="/auth/login">Back to sign in</a>
      </div>
    </form>
  `,
})
export class ForgotPassword {
  private fb = inject(FormBuilder);
  sent = signal(false);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.sent.set(true);
  }
}
