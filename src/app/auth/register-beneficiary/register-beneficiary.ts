import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { StepperModule } from 'primeng/stepper';
import { MessageModule } from 'primeng/message';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FileUploadModule } from 'primeng/fileupload';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register-beneficiary',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, PasswordModule, CheckboxModule,
    TextareaModule, InputNumberModule, StepperModule, MessageModule,
    ToggleSwitchModule, FileUploadModule,
  ],
  templateUrl: './register-beneficiary.html',
})
export class RegisterBeneficiary {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  activeStep = signal<number>(1);
  cnicFront: File | null = null;
  cnicBack: File | null = null;
  profilePhoto: File | null = null;

  step1: FormGroup = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?\d{10,15}$/)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    city: ['', Validators.required],
  });

  step2: FormGroup = this.fb.nonNullable.group({
    cnicNumber: ['', [Validators.required, Validators.pattern(/^\d{13}$/)]],
  });

  step3: FormGroup = this.fb.nonNullable.group({
    familySize: [1, [Validators.required, Validators.min(1), Validators.max(30)]],
    familyCircumstances: ['', [Validators.required, Validators.minLength(50)]],
    easypaisaNumber: [''],
    jazzcashNumber: [''],
  });

  step4: FormGroup = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    passwordConfirmation: ['', Validators.required],
    anonymousMode: [false],
    termsAccepted: [false, Validators.requiredTrue],
  });

  onCnicFront(e: any) { this.cnicFront = e.files?.[0] ?? null; }
  onCnicBack(e: any) { this.cnicBack = e.files?.[0] ?? null; }
  onProfilePhoto(e: any) { this.profilePhoto = e.files?.[0] ?? null; }

  next() {
    const current = this.activeStep();
    const form = this.formForStep(current);
    if (form && form.invalid) {
      form.markAllAsTouched();
      return;
    }
    if (current === 2 && (!this.cnicFront || !this.cnicBack)) {
      this.error.set('Please upload both sides of your CNIC.');
      return;
    }
    this.error.set(null);
    if (current < 4) this.activeStep.set(current + 1);
  }

  prev() {
    const current = this.activeStep();
    if (current > 1) this.activeStep.set(current - 1);
  }

  formForStep(step: number): FormGroup | null {
    switch (step) {
      case 1: return this.step1;
      case 2: return this.step2;
      case 3: return this.step3;
      case 4: return this.step4;
      default: return null;
    }
  }

  submit() {
    if (this.step4.invalid) { this.step4.markAllAsTouched(); return; }
    const v4 = this.step4.getRawValue();
    if (v4.password !== v4.passwordConfirmation) {
      this.error.set('Passwords do not match.');
      return;
    }
    this.loading.set(true);
    const payload = {
      ...this.step1.getRawValue(),
      ...this.step2.getRawValue(),
      ...this.step3.getRawValue(),
      ...v4,
      cnicPhotoFront: this.cnicFront,
      cnicPhotoBack: this.cnicBack,
      profilePhoto: this.profilePhoto,
    };
    this.auth.registerBeneficiary(payload as any).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/auth/pending']);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Registration failed. Please try again.');
      },
    });
  }
}
