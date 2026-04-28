import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { FileUploadModule } from 'primeng/fileupload';
import { TagModule } from 'primeng/tag';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-disbursements',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, DialogModule, InputTextModule, CheckboxModule, FileUploadModule, TagModule, PkrCurrencyPipe],
  templateUrl: './disbursements.html',
})
export class Disbursements implements OnInit {
  pending = signal<DonationRequest[]>([]);
  selected = signal<DonationRequest | null>(null);
  show = signal(false);

  reference = '';
  receipt: File | null = null;
  confirmed = false;

  constructor(public mock: MockDataService) {}
  ngOnInit() {
    this.mock.getRequests().subscribe(rs => {
      this.pending.set(rs.filter(r => (r.status === 'fully_funded' || r.status === 'partially_funded') && (r.disbursementMethod === 'easypaisa' || r.disbursementMethod === 'jazzcash')));
    });
  }

  open(r: DonationRequest) {
    this.selected.set(r);
    this.reference = '';
    this.receipt = null;
    this.confirmed = false;
    this.show.set(true);
  }

  onReceipt(e: any) { this.receipt = e.files?.[0] ?? null; }

  submit() { this.show.set(false); }
}
