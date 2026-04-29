import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';

export type BankVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface BankDetails {
  accountTitle: string;
  bankName: string;
  branchCode?: string;
  accountNumber: string;
  iban?: string;
  swiftCode?: string;
  status: BankVerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string | null;
  rejectionReason?: string;
}

@Component({
  selector: 'app-bank-details',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, TagModule],
  template: `
    <div class="bank-card">
      <div class="bank-head">
        <div>
          <h3>Bank account</h3>
          <p class="muted">Used for receiving disbursements / payouts. Verified by the Easygiv Super Admin team.</p>
        </div>
        @if (model().status) {
          <p-tag
            [value]="badgeLabel()"
            [severity]="badgeSeverity()"
            [icon]="badgeIcon()"
          ></p-tag>
        }
      </div>

      <div class="bank-grid">
        <div>
          <label>Account title</label>
          <input pInputText [(ngModel)]="model().accountTitle" [disabled]="readonly" />
        </div>
        <div>
          <label>Bank name</label>
          <input pInputText [(ngModel)]="model().bankName" [disabled]="readonly" placeholder="HBL / MCB / Meezan / ..." />
        </div>
        <div>
          <label>Branch code</label>
          <input pInputText [(ngModel)]="model().branchCode" [disabled]="readonly" placeholder="0123" />
        </div>
        <div>
          <label>Account number</label>
          <input pInputText [(ngModel)]="model().accountNumber" [disabled]="readonly" />
        </div>
        <div>
          <label>IBAN</label>
          <input pInputText [(ngModel)]="model().iban" [disabled]="readonly" placeholder="PK36SCBL0000001123456702" />
        </div>
        <div>
          <label>SWIFT (optional)</label>
          <input pInputText [(ngModel)]="model().swiftCode" [disabled]="readonly" />
        </div>
      </div>

      @if (model().status === 'rejected' && model().rejectionReason) {
        <div class="bank-reject">
          <strong>Rejected:</strong> {{ model().rejectionReason }}
        </div>
      }

      <div class="bank-actions">
        @if (!readonly) {
          <p-button label="Save bank account" icon="pi pi-save" styleClass="p-button-primary" (onClick)="save.emit(model())"></p-button>
          @if (model().status === 'unverified' || model().status === 'rejected') {
            <p-button label="Submit for verification" icon="pi pi-shield" severity="secondary" [outlined]="true" (onClick)="submitForVerification()"></p-button>
          }
        }
        @if (showAdminControls) {
          <p-button label="Mark verified" icon="pi pi-check" severity="success" [outlined]="true" (onClick)="setStatus('verified')" [disabled]="model().status === 'verified'"></p-button>
          <p-button label="Reject" icon="pi pi-times" severity="danger" [outlined]="true" (onClick)="setStatus('rejected')"></p-button>
        }
      </div>
    </div>
  `,
  styles: [`
    .bank-card {
      background: #fff;
      border: 1px solid var(--eg-border, #e5e7eb);
      border-radius: 14px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .bank-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .bank-head h3 { margin: 0 0 4px; font-size: 1.05rem; font-weight: 700; }
    .bank-head .muted { color: var(--eg-muted, #6b7280); font-size: 0.85rem; margin: 0; max-width: 520px; }
    .bank-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .bank-grid label {
      display: block; font-weight: 600; margin-bottom: 4px; font-size: 0.85rem;
    }
    .bank-grid input { width: 100%; }
    .bank-reject {
      background: rgba(239,68,68,0.08);
      color: #b91c1c;
      border: 1px solid rgba(239,68,68,0.2);
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 0.88rem;
    }
    .bank-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    @media (max-width: 720px) { .bank-grid { grid-template-columns: 1fr; } }
  `],
})
export class BankDetailsComponent {
  /** When true, fields are read-only (used in admin verification view). */
  @Input() readonly = false;
  /** When true, shows verify/reject buttons (super admin only). */
  @Input() showAdminControls = false;

  @Input() set value(v: BankDetails | null) {
    this.model.set(this.normalize(v));
  }
  get value(): BankDetails {
    return this.model();
  }

  @Output() save = new EventEmitter<BankDetails>();
  @Output() statusChange = new EventEmitter<BankDetails>();

  model = signal<BankDetails>(this.normalize(null));

  private normalize(v: BankDetails | null): BankDetails {
    return {
      accountTitle: v?.accountTitle ?? '',
      bankName: v?.bankName ?? '',
      branchCode: v?.branchCode ?? '',
      accountNumber: v?.accountNumber ?? '',
      iban: v?.iban ?? '',
      swiftCode: v?.swiftCode ?? '',
      status: v?.status ?? 'unverified',
      verifiedBy: v?.verifiedBy,
      verifiedAt: v?.verifiedAt ?? null,
      rejectionReason: v?.rejectionReason,
    };
  }

  submitForVerification() {
    const next = { ...this.model(), status: 'pending' as BankVerificationStatus };
    this.model.set(next);
    this.save.emit(next);
  }

  setStatus(status: BankVerificationStatus) {
    let reason: string | undefined;
    if (status === 'rejected') {
      reason = window.prompt('Reason for rejection (visible to user):') ?? undefined;
      if (!reason) return;
    }
    const next: BankDetails = {
      ...this.model(),
      status,
      verifiedAt: status === 'verified' ? new Date().toISOString() : null,
      rejectionReason: status === 'rejected' ? reason : undefined,
    };
    this.model.set(next);
    this.statusChange.emit(next);
  }

  badgeLabel(): string {
    switch (this.model().status) {
      case 'verified': return 'Verified';
      case 'pending': return 'Verification pending';
      case 'rejected': return 'Rejected';
      default: return 'Not verified';
    }
  }

  badgeSeverity(): 'success' | 'warn' | 'danger' | 'secondary' {
    switch (this.model().status) {
      case 'verified': return 'success';
      case 'pending': return 'warn';
      case 'rejected': return 'danger';
      default: return 'secondary';
    }
  }

  badgeIcon(): string {
    switch (this.model().status) {
      case 'verified': return 'pi pi-check-circle';
      case 'pending': return 'pi pi-clock';
      case 'rejected': return 'pi pi-times-circle';
      default: return 'pi pi-info-circle';
    }
  }
}
