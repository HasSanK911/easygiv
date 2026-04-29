import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { RatingModule } from 'primeng/rating';
import { ContentStoreService } from '../../core/services/content-store.service';
import { Testimonial } from '../../core/models';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar.component';
import { exportToCsv, exportToExcel, exportToPdf, printList } from '../../shared/utils/export-utils';

@Component({
  selector: 'app-admin-testimonials',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule,
    TagModule, TooltipModule, RatingModule, ImageUploadComponent, ListToolbarComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Testimonials</h1>
        <div class="crumbs">{{ items().length }} testimonials</div>
      </div>
      <p-button label="New testimonial" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <app-list-toolbar
      [search]="search"
      searchPlaceholder="Search by name or quote..."
      (searchChange)="search = $event"
      (exportPdf)="exportPdf()"
      (exportExcel)="exportExcel()"
      (exportCsv)="exportCsv()"
      (print)="printAll()"
    ></app-list-toolbar>

    <div class="eg-card">
      <p-table [value]="filtered()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 60px;"></th>
            <th>Author</th>
            <th>Quote</th>
            <th>Rating</th>
            <th>Order</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-t>
          <tr>
            <td>
              <div class="thumb">
                @if (t.photoUrl) { <img [src]="t.photoUrl" alt="" /> } @else { <i class="pi pi-user"></i> }
              </div>
            </td>
            <td>
              <strong>{{ t.authorName }}</strong>
              <div class="muted" style="font-size: 0.78rem;">{{ t.authorRole }}</div>
            </td>
            <td>
              <div class="muted" style="max-width: 420px; font-size: 0.85rem;">"{{ t.quote }}"</div>
            </td>
            <td>
              <span style="display:inline-flex; gap:1px;">
                @for (s of [1,2,3,4,5]; track s) {
                  <i class="pi pi-star-fill" [style.color]="s <= t.rating ? '#f59e0b' : '#e5e7eb'"></i>
                }
              </span>
            </td>
            <td>{{ t.sortOrder }}</td>
            <td>
              @if (t.isPublished) { <p-tag value="Published" severity="success"></p-tag> }
              @else { <p-tag value="Hidden" severity="secondary"></p-tag> }
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(t)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(t)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="7"><div class="eg-empty"><i class="pi pi-comments"></i>No testimonials yet.</div></td></tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit testimonial' : 'New testimonial'" [(visible)]="show" [modal]="true" [style]="{ width: '620px' }">
      <div style="display: grid; gap: 14px;">
        <div>
          <label>Author photo</label>
          <app-image-upload [(ngModel)]="model.photoUrl"></app-image-upload>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div>
            <label>Author name</label>
            <input pInputText [(ngModel)]="model.authorName" />
          </div>
          <div>
            <label>Author role</label>
            <input pInputText [(ngModel)]="model.authorRole" placeholder="Monthly donor / Volunteer / ..." />
          </div>
        </div>
        <div>
          <label>Quote</label>
          <textarea pTextarea [(ngModel)]="model.quote" rows="3" maxlength="320"></textarea>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: end;">
          <div>
            <label>Rating</label>
            <p-rating [(ngModel)]="model.rating"></p-rating>
          </div>
          <div>
            <label>Sort order</label>
            <p-inputnumber [(ngModel)]="model.sortOrder" [min]="0" [max]="999" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
          </div>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: #f9fafb; border-radius: 10px;">
          <span style="font-weight: 600;">Visible publicly</span>
          <p-toggleswitch [(ngModel)]="model.isPublished"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete testimonial" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) { <p>Delete <strong>{{ toDelete.authorName }}</strong>'s testimonial?</p> }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    input, textarea { width: 100%; }
    .thumb {
      width: 40px; height: 40px; border-radius: 999px;
      background: #f3f4f6; overflow: hidden; display: grid; place-items: center; color: #9ca3af;
    }
    .thumb img { width: 100%; height: 100%; object-fit: cover; }
  `],
})
export class AdminTestimonials {
  private store = inject(ContentStoreService);
  items = this.store.testimonials;

  search = '';
  filtered = computed(() => {
    const s = this.search.toLowerCase();
    return this.items().filter(t => !s || `${t.authorName} ${t.authorRole} ${t.quote}`.toLowerCase().includes(s));
  });

  show = false;
  editing = false;
  model: Partial<Testimonial> = this.blank();
  showDelete = false;
  toDelete: Testimonial | null = null;

  blank(): Partial<Testimonial> {
    return { authorName: '', authorRole: '', quote: '', rating: 5, photoUrl: '', isPublished: true, sortOrder: this.items().length + 1 };
  }
  openNew() { this.editing = false; this.model = this.blank(); this.show = true; }
  openEdit(t: Testimonial) { this.editing = true; this.model = { ...t }; this.show = true; }
  save() { this.store.saveTestimonial(this.model); this.show = false; }
  confirmDelete(t: Testimonial) { this.toDelete = t; this.showDelete = true; }
  runDelete() { if (this.toDelete) this.store.deleteTestimonial(this.toDelete.id); this.showDelete = false; this.toDelete = null; }

  private cols() {
    return [
      { header: 'Author', field: 'authorName' as const },
      { header: 'Role', field: 'authorRole' as const },
      { header: 'Quote', field: 'quote' as const },
      { header: 'Rating', field: 'rating' as const },
      { header: 'Status', field: (t: Testimonial) => t.isPublished ? 'Published' : 'Hidden' },
    ];
  }
  exportCsv()   { exportToCsv('testimonials', this.filtered(), this.cols()); }
  exportExcel() { exportToExcel('testimonials', this.filtered(), this.cols()); }
  exportPdf()   { exportToPdf('Testimonials', this.filtered(), this.cols()); }
  printAll()    { printList('Testimonials', this.filtered(), this.cols()); }
}
