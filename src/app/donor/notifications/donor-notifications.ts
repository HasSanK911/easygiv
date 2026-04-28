import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { MockDataService } from '../../core/services/mock-data.service';
import { AppNotification } from '../../core/models';

@Component({
  selector: 'app-donor-notifications',
  standalone: true,
  imports: [CommonModule, ButtonModule, TagModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Notifications</h1>
        <div class="crumbs">{{ unread() }} unread</div>
      </div>
      <p-button label="Mark all as read" icon="pi pi-check" severity="secondary"></p-button>
    </div>

    <div class="eg-card" style="padding: 0;">
      @for (n of notifications(); track n.id) {
        <div [style.background]="n.isRead ? '#fff' : 'rgba(244,123,41,0.04)'"
             style="display: flex; gap: 14px; padding: 18px 20px; border-bottom: 1px solid #e5e7eb;">
          <div [style.background]="n.isRead ? '#f3f4f6' : 'rgba(244,123,41,0.15)'"
               [style.color]="n.isRead ? '#6b7280' : '#f47b29'"
               style="width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; flex: none;">
            <i class="pi pi-bell"></i>
          </div>
          <div style="flex: 1;">
            <div style="font-weight: 600; margin-bottom: 4px;">{{ n.title }}</div>
            <div class="muted" style="font-size: 0.88rem;">{{ n.body }}</div>
            <div class="muted" style="font-size: 0.78rem; margin-top: 6px;">
              {{ n.createdAt | date: 'medium' }} · via
              @for (c of n.channel; track c) {
                <p-tag [value]="c" severity="secondary" style="margin-left: 4px;"></p-tag>
              }
            </div>
          </div>
        </div>
      } @empty {
        <div style="padding: 60px; text-align: center;" class="muted">No notifications.</div>
      }
    </div>
  `,
})
export class DonorNotifications implements OnInit {
  notifications = signal<AppNotification[]>([]);
  unread = signal(0);
  constructor(public mock: MockDataService) {}
  ngOnInit() {
    this.mock.getNotifications(1).subscribe(n => {
      this.notifications.set(n);
      this.unread.set(n.filter(x => !x.isRead).length);
    });
  }
}
