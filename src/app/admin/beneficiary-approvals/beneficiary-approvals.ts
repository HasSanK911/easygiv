import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { RadioButtonModule } from 'primeng/radiobutton';
import { MockDataService } from '../../core/services/mock-data.service';
import { BeneficiaryProfile } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

const FALLBACK_FRONT = 'img/user-1.png';
const FALLBACK_BACK = 'img/user-2.png';

@Component({
  selector: 'app-beneficiary-approvals',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, TableModule, DialogModule, TextareaModule, SelectModule, CheckboxModule,
    TagModule, RadioButtonModule, StatusBadgeComponent,
  ],
  templateUrl: './beneficiary-approvals.html',
  styles: [`
    .cnic-img-wrap {
      width: 100%;
      aspect-ratio: 16 / 10;
      background: #f3f4f6;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid var(--eg-border, #e5e7eb);
    }
    .cnic-img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cnic-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #9ca3af;
      font-size: 0.85rem;
    }
    .cnic-placeholder i {
      font-size: 2.2rem;
    }
  `],
})
export class BeneficiaryApprovals implements OnInit {
  beneficiaries = signal<BeneficiaryProfile[]>([]);
  selected = signal<BeneficiaryProfile | null>(null);
  showDialog = signal(false);

  decision = 'approve';
  rejectionCode = 'incomplete_info';
  rejectionText = '';
  cnicVerified = false;
  internalNotes = '';

  rejectionCodes = [
    { label: 'Ineligible', value: 'ineligible' },
    { label: 'Duplicate CNIC', value: 'duplicate_cnic' },
    { label: 'Invalid documents', value: 'invalid_docs' },
    { label: 'Incomplete information', value: 'incomplete_info' },
    { label: 'Other (specify)', value: 'other' },
  ];

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getBeneficiaries().subscribe(b => this.beneficiaries.set(b)); }

  open(b: BeneficiaryProfile) {
    this.selected.set(b);
    this.decision = 'approve';
    this.rejectionCode = 'incomplete_info';
    this.rejectionText = '';
    this.cnicVerified = false;
    this.internalNotes = '';
    this.showDialog.set(true);
  }

  resolvedFront(b: BeneficiaryProfile): string {
    return b.cnicPhotoFrontUrl || FALLBACK_FRONT;
  }

  resolvedBack(b: BeneficiaryProfile): string {
    return b.cnicPhotoBackUrl || FALLBACK_BACK;
  }

  onImgError(event: Event, side: 'front' | 'back') {
    const img = event.target as HTMLImageElement;
    const fallback = side === 'front' ? FALLBACK_FRONT : FALLBACK_BACK;
    if (!img.src.endsWith(fallback)) {
      img.src = fallback;
    } else {
      img.style.display = 'none';
    }
  }

  submit() {
    this.showDialog.set(false);
  }
}
