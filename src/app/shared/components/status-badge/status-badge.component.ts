import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';

type Severity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule, TagModule],
  template: `<p-tag [value]="label" [severity]="severity"></p-tag>`,
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  get label(): string {
    return this.status
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  get severity(): Severity {
    switch (this.status) {
      case 'active':
      case 'completed':
      case 'fully_funded':
      case 'approved':
        return 'success';
      case 'pending':
      case 'pending_review':
      case 'partially_funded':
        return 'warn';
      case 'rejected':
      case 'failed':
      case 'suspended':
      case 'withdrawn':
        return 'danger';
      case 'urgent':
        return 'danger';
      case 'draft':
        return 'secondary';
      default:
        return 'info';
    }
  }
}
