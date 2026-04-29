import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';

const passwordsMatch: ValidatorFn = (group) => {
  const next = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return next && confirm && next !== confirm ? ({ mismatch: true } as ValidationErrors) : null;
};

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, PasswordModule, MessageModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Change password</h1>
        <div class="crumbs">Use a strong password you don't reuse anywhere else.</div>
      </div>
    </div>

    <div class="eg-card" style="max-width: 540px;">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div style="margin-bottom: 14px;">
          <label class="eg-label">Current password</label>
          <p-password formControlName="currentPassword" [feedback]="false" [toggleMask]="true" styleClass="full-width" inputStyleClass="full-width"></p-password>
          @if (showError('currentPassword', 'required')) { <small class="eg-error">Enter your current password.</small> }
        </div>
        <div style="margin-bottom: 14px;">
          <label class="eg-label">New password</label>
          <p-password formControlName="newPassword" [toggleMask]="true" styleClass="full-width" inputStyleClass="full-width" promptLabel="Use 8+ characters with a mix of letters, numbers, and symbols."></p-password>
          @if (showError('newPassword', 'required')) { <small class="eg-error">Enter a new password.</small> }
          @if (showError('newPassword', 'minlength')) { <small class="eg-error">At least 8 characters.</small> }
        </div>
        <div style="margin-bottom: 14px;">
          <label class="eg-label">Confirm new password</label>
          <p-password formControlName="confirmPassword" [feedback]="false" [toggleMask]="true" styleClass="full-width" inputStyleClass="full-width"></p-password>
          @if (form.errors?.['mismatch'] && form.controls['confirmPassword'].touched) { <small class="eg-error">Passwords do not match.</small> }
        </div>

        @if (success()) { <p-message severity="success" text="Password updated successfully."></p-message> }
        @if (errorMsg()) { <p-message severity="error" [text]="errorMsg()!"></p-message> }

        <div style="display: flex; gap: 10px; margin-top: 16px;">
          <p-button type="submit" label="Update password" icon="pi pi-key" [loading]="loading()" styleClass="p-button-primary"></p-button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .eg-label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.9rem; }
    .eg-error { display: block; color: var(--eg-danger, #ef4444); font-size: 0.78rem; margin-top: 4px; }
  `],
})
export class ChangePassword {
  private fb = inject(FormBuilder);

  loading = signal(false);
  success = signal(false);
  errorMsg = signal<string | null>(null);

  form: FormGroup = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  showError(field: string, code: string): boolean {
    const c = this.form.get(field);
    return !!c && c.hasError(code) && (c.touched || c.dirty);
  }

  submit() {
    this.success.set(false);
    this.errorMsg.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.success.set(true);
      this.form.reset();
    }, 600);
  }
}
