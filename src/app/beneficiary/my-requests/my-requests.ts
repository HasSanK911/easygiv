import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { MockDataService } from '../../core/services/mock-data.service';
import { DonationRequest } from '../../core/models';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TableModule, PkrCurrencyPipe, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>My donation requests</h1>
        <div class="crumbs">{{ requests().length }} requests</div>
      </div>
      <a routerLink="/beneficiary/create-request"><p-button label="New Request" icon="pi pi-plus" styleClass="p-button-primary"></p-button></a>
    </div>

    <div class="eg-card">
      <p-table [value]="requests()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Goal</th>
            <th>Funded</th>
            <th>Status</th>
            <th>Submitted</th>
            <th></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-r>
          <tr>
            <td>{{ r.title }}</td>
            <td>{{ r.category?.name }}</td>
            <td>{{ r.amountRequested | pkr }}</td>
            <td>
              {{ r.amountFunded | pkr }}
              <div class="progress-track" style="margin-top: 4px;">
                <div class="progress-fill" [style.width.%]="r.fundingPercentage"></div>
              </div>
            </td>
            <td><app-status-badge [status]="r.status"></app-status-badge></td>
            <td>{{ r.createdAt | date: 'mediumDate' }}</td>
            <td>
              @if (r.status === 'draft' || r.status === 'pending_review') {
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Withdraw"></p-button>
              } @else {
                <p-button icon="pi pi-eye" severity="secondary" [text]="true" size="small" pTooltip="View"></p-button>
              }
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="7" style="text-align: center; padding: 30px;" class="muted">No requests yet.</td></tr>
        </ng-template>
      </p-table>
    </div>
  `,
})
export class MyRequests implements OnInit {
  requests = signal<DonationRequest[]>([]);
  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getMyRequests(11).subscribe(r => this.requests.set(r)); }
}
