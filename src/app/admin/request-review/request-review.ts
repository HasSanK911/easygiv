import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-request-review',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, TableModule, DialogModule, TextareaModule, CheckboxModule,
    RadioButtonModule, SelectModule, TagModule,
    PkrCurrencyPipe, StatusBadgeComponent,
  ],
  templateUrl: './request-review.html',
})
export class RequestReview implements OnInit {
  requests = signal<DonationRequest[]>([]);
  selected = signal<DonationRequest | null>(null);
  showDialog = signal(false);

  decision = 'approve';
  rejectionReason = '';
  isZakatConfirmed = false;
  internalNotes = '';
  requestMoreInfoText = '';

  filterCategory: number | null = null;
  filterUrgency: string | null = null;
  zakatOnly = false;

  constructor(public mock: MockDataService) {}

  ngOnInit() {
    this.mock.getRequests().subscribe(r => this.requests.set(r));
  }

  filtered() {
    return this.requests().filter(r => {
      if (this.filterCategory && r.categoryId !== this.filterCategory) return false;
      if (this.filterUrgency && r.urgency !== this.filterUrgency) return false;
      if (this.zakatOnly && !r.isZakatEligible) return false;
      return true;
    });
  }

  open(r: DonationRequest) {
    this.selected.set(r);
    this.decision = 'approve';
    this.rejectionReason = '';
    this.isZakatConfirmed = r.isZakatEligible;
    this.internalNotes = '';
    this.requestMoreInfoText = '';
    this.showDialog.set(true);
  }

  submit() {
    this.showDialog.set(false);
  }
}
