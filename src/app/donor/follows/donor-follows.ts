import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormsModule } from '@angular/forms';
import { MockDataService } from '../../core/services/mock-data.service';
import { Category } from '../../core/models';

@Component({
  selector: 'app-donor-follows',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, ToggleSwitchModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Followed categories</h1>
        <div class="crumbs">Get notified when new requests appear in your favourite categories.</div>
      </div>
    </div>

    <div class="eg-card">
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
        @for (c of categories(); track c.id) {
          <div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; display: flex; align-items: center; gap: 14px;">
            <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(244,123,41,0.1); color: #f47b29; display: grid; place-items: center;">
              <i class="pi" [class]="c.icon || 'pi-tag'"></i>
            </div>
            <div style="flex: 1;">
              <div style="font-weight: 600;">{{ c.name }}</div>
              <div class="muted" style="font-size: 0.82rem;">{{ c.requestCount }} active requests</div>
            </div>
            <p-toggleswitch [(ngModel)]="follows[c.id]" [name]="'follow-' + c.id"></p-toggleswitch>
          </div>
        }
      </div>
    </div>
  `,
})
export class DonorFollows implements OnInit {
  categories = signal<Category[]>([]);
  follows: Record<number, boolean> = { 1: false, 2: true, 3: true, 4: false, 5: false };

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getCategories().subscribe(c => this.categories.set(c)); }
}
