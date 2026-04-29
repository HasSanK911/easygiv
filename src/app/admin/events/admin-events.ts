import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ContentStoreService } from '../../core/services/content-store.service';
import { AppEvent } from '../../core/models';
import { ListToolbarComponent, ToolbarFilter } from '../../shared/components/list-toolbar/list-toolbar.component';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';
import { exportToCsv, exportToExcel, exportToPdf, printList } from '../../shared/utils/export-utils';

@Component({
  selector: 'app-admin-events',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, DatePickerModule, ToggleSwitchModule, TagModule, TooltipModule,
    ListToolbarComponent, ImageUploadComponent, RichTextEditorComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Events</h1>
        <div class="crumbs">{{ events().length }} total · {{ publishedCount() }} published</div>
      </div>
      <p-button label="New event" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <app-list-toolbar
      [search]="search"
      searchPlaceholder="Search title, city, venue..."
      [filters]="filters"
      (searchChange)="search = $event"
      (filterChange)="onFilter($event)"
      (exportPdf)="exportPdf()"
      (exportExcel)="exportExcel()"
      (exportCsv)="exportCsv()"
      (print)="printAll()"
    ></app-list-toolbar>

    <div class="eg-card">
      <p-table [value]="filtered()" [rows]="10" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 80px;">Cover</th>
            <th>Title</th>
            <th>City / Venue</th>
            <th>When</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-e>
          <tr>
            <td>
              <div class="cover-thumb">
                @if (e.coverImageUrl) { <img [src]="e.coverImageUrl" alt="" /> } @else { <i class="pi pi-image"></i> }
              </div>
            </td>
            <td>
              <strong>{{ e.title }}</strong>
              <div class="muted" style="font-size: 0.78rem;">{{ e.description }}</div>
            </td>
            <td>{{ e.city }}<div class="muted" style="font-size: 0.78rem;">{{ e.venue }}</div></td>
            <td>{{ e.startsAt | date: 'medium' }}</td>
            <td>
              @if (e.isPublished) { <p-tag value="Published" severity="success"></p-tag> }
              @else { <p-tag value="Draft" severity="secondary"></p-tag> }
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(e)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(e)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="6"><div class="eg-empty"><i class="pi pi-calendar"></i>No events match the current filters.</div></td></tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit event' : 'New event'" [(visible)]="show" [modal]="true" [style]="{ width: '780px' }" [draggable]="false" [maximizable]="true">
      <div class="form-grid">
        <div style="grid-column: 1 / -1;">
          <label>Title</label>
          <input pInputText [(ngModel)]="model.title" />
        </div>
        <div>
          <label>City</label>
          <input pInputText [(ngModel)]="model.city" />
        </div>
        <div>
          <label>Venue</label>
          <input pInputText [(ngModel)]="model.venue" />
        </div>
        <div>
          <label>Starts at</label>
          <p-datepicker [(ngModel)]="startsAtDate" [showIcon]="true" [showTime]="true" styleClass="w-full" inputStyleClass="w-full"></p-datepicker>
        </div>
        <div>
          <label>Ends at</label>
          <p-datepicker [(ngModel)]="endsAtDate" [showIcon]="true" [showTime]="true" styleClass="w-full" inputStyleClass="w-full"></p-datepicker>
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Short description</label>
          <textarea pTextarea [(ngModel)]="model.description" rows="2" maxlength="240"></textarea>
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Cover image</label>
          <app-image-upload [(ngModel)]="model.coverImageUrl"></app-image-upload>
        </div>
        <div>
          <label>Registration URL</label>
          <input pInputText [(ngModel)]="model.registerUrl" placeholder="https://" />
        </div>
        <div>
          <label>Slug</label>
          <input pInputText [(ngModel)]="model.slug" placeholder="auto-generated from title" />
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Long description</label>
          <app-rich-text-editor [(ngModel)]="model.contentHtml" placeholder="Programme, ticket info, partners..."></app-rich-text-editor>
        </div>
        <div style="grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; padding: 14px; background: #f9fafb; border-radius: 10px;">
          <div>
            <div style="font-weight: 600;">Publish on the public events page</div>
            <div class="muted" style="font-size: 0.82rem;">Drafts are visible only to admins.</div>
          </div>
          <p-toggleswitch [(ngModel)]="model.isPublished"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete event" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) { <p>Delete <strong>{{ toDelete.title }}</strong>?</p> }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .form-grid label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    .form-grid input, .form-grid textarea { width: 100%; }
    .cover-thumb {
      width: 60px; height: 40px; border-radius: 6px;
      background: #f3f4f6; overflow: hidden;
      display: grid; place-items: center; color: #9ca3af;
    }
    .cover-thumb img { width: 100%; height: 100%; object-fit: cover; }
  `],
})
export class AdminEvents {
  private store = inject(ContentStoreService);
  events = this.store.events;
  publishedCount = computed(() => this.events().filter(e => e.isPublished).length);

  search = '';
  cityFilter: string | null = null;
  publishFilter: string | null = null;

  filters: ToolbarFilter[] = [
    {
      key: 'publish',
      label: 'Publish state',
      value: null,
      options: [
        { label: 'All', value: null },
        { label: 'Published', value: 'published' },
        { label: 'Draft', value: 'draft' },
      ],
    },
  ];

  filtered = computed(() => {
    const s = this.search.toLowerCase();
    return this.events().filter(e => {
      if (s && !`${e.title} ${e.city} ${e.venue} ${e.description}`.toLowerCase().includes(s)) return false;
      if (this.publishFilter === 'published' && !e.isPublished) return false;
      if (this.publishFilter === 'draft' && e.isPublished) return false;
      return true;
    });
  });

  show = false;
  editing = false;
  model: Partial<AppEvent> = this.blank();
  startsAtDate: Date | null = null;
  endsAtDate: Date | null = null;

  showDelete = false;
  toDelete: AppEvent | null = null;

  blank(): Partial<AppEvent> {
    return { title: '', slug: '', description: '', contentHtml: '', city: '', venue: '', startsAt: '', endsAt: null, coverImageUrl: '', registerUrl: '', isPublished: false };
  }

  onFilter(e: { key: string; value: string | number | null }) {
    if (e.key === 'publish') this.publishFilter = e.value as string | null;
  }

  openNew() {
    this.editing = false;
    this.model = this.blank();
    this.startsAtDate = null;
    this.endsAtDate = null;
    this.show = true;
  }
  openEdit(e: AppEvent) {
    this.editing = true;
    this.model = { ...e };
    this.startsAtDate = e.startsAt ? new Date(e.startsAt) : null;
    this.endsAtDate = e.endsAt ? new Date(e.endsAt) : null;
    this.show = true;
  }
  save() {
    this.model.startsAt = this.startsAtDate ? this.startsAtDate.toISOString() : new Date().toISOString();
    this.model.endsAt = this.endsAtDate ? this.endsAtDate.toISOString() : null;
    this.store.saveEvent(this.model);
    this.show = false;
  }
  confirmDelete(e: AppEvent) { this.toDelete = e; this.showDelete = true; }
  runDelete() { if (this.toDelete) this.store.deleteEvent(this.toDelete.id); this.showDelete = false; this.toDelete = null; }

  private exportColumns() {
    return [
      { header: 'Title', field: 'title' as const },
      { header: 'City', field: 'city' as const },
      { header: 'Venue', field: 'venue' as const },
      { header: 'Starts at', field: (e: AppEvent) => new Date(e.startsAt).toLocaleString() },
      { header: 'Status', field: (e: AppEvent) => e.isPublished ? 'Published' : 'Draft' },
    ];
  }
  exportCsv()   { exportToCsv('events', this.filtered(), this.exportColumns()); }
  exportExcel() { exportToExcel('events', this.filtered(), this.exportColumns()); }
  exportPdf()   { exportToPdf('Events', this.filtered(), this.exportColumns()); }
  printAll()    { printList('Events', this.filtered(), this.exportColumns()); }
}
