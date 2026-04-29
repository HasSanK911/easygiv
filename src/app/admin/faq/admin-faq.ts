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
import { ContentStoreService } from '../../core/services/content-store.service';
import { FaqItem } from '../../core/models';
import { ListToolbarComponent } from '../../shared/components/list-toolbar/list-toolbar.component';
import { exportToCsv, exportToExcel, exportToPdf, printList } from '../../shared/utils/export-utils';

@Component({
  selector: 'app-admin-faq',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TagModule, TooltipModule,
    ListToolbarComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>FAQ</h1>
        <div class="crumbs">{{ items().length }} questions</div>
      </div>
      <p-button label="New question" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <app-list-toolbar
      [search]="search"
      searchPlaceholder="Search question or answer..."
      (searchChange)="search = $event"
      (exportPdf)="exportPdf()"
      (exportExcel)="exportExcel()"
      (exportCsv)="exportCsv()"
      (print)="printAll()"
    ></app-list-toolbar>

    <div class="eg-card">
      <p-table [value]="filtered()" [rows]="20" [paginator]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 70px;">Order</th>
            <th>Question</th>
            <th>Category</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-f>
          <tr>
            <td>{{ f.sortOrder }}</td>
            <td>
              <strong>{{ f.question }}</strong>
              <div class="muted" style="font-size: 0.78rem; max-width: 480px;">{{ f.answer }}</div>
            </td>
            <td>{{ f.category }}</td>
            <td>
              @if (f.isPublished) { <p-tag value="Published" severity="success"></p-tag> }
              @else { <p-tag value="Hidden" severity="secondary"></p-tag> }
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(f)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(f)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="5"><div class="eg-empty"><i class="pi pi-question-circle"></i>No FAQ entries yet.</div></td></tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit question' : 'New question'" [(visible)]="show" [modal]="true" [style]="{ width: '620px' }">
      <div style="display: grid; gap: 14px;">
        <div>
          <label>Question</label>
          <input pInputText [(ngModel)]="model.question" />
        </div>
        <div>
          <label>Answer</label>
          <textarea pTextarea [(ngModel)]="model.answer" rows="4"></textarea>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div>
            <label>Category</label>
            <input pInputText [(ngModel)]="model.category" placeholder="Trust / Donations / Account..." />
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

    <p-dialog header="Delete question" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) { <p>Delete <strong>{{ toDelete.question }}</strong>?</p> }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    input, textarea { width: 100%; }
  `],
})
export class AdminFaq {
  private store = inject(ContentStoreService);
  items = this.store.faq;

  search = '';
  filtered = computed(() => {
    const s = this.search.toLowerCase();
    return this.items().filter(f => !s || `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(s));
  });

  show = false;
  editing = false;
  model: Partial<FaqItem> = this.blank();
  showDelete = false;
  toDelete: FaqItem | null = null;

  blank(): Partial<FaqItem> {
    return { question: '', answer: '', category: 'General', sortOrder: this.items().length + 1, isPublished: true };
  }
  openNew() { this.editing = false; this.model = this.blank(); this.show = true; }
  openEdit(f: FaqItem) { this.editing = true; this.model = { ...f }; this.show = true; }
  save() { this.store.saveFaq(this.model); this.show = false; }
  confirmDelete(f: FaqItem) { this.toDelete = f; this.showDelete = true; }
  runDelete() { if (this.toDelete) this.store.deleteFaq(this.toDelete.id); this.showDelete = false; this.toDelete = null; }

  private cols() {
    return [
      { header: 'Order', field: 'sortOrder' as const },
      { header: 'Question', field: 'question' as const },
      { header: 'Answer', field: 'answer' as const },
      { header: 'Category', field: 'category' as const },
      { header: 'Status', field: (f: FaqItem) => f.isPublished ? 'Published' : 'Hidden' },
    ];
  }
  exportCsv()   { exportToCsv('faq', this.filtered(), this.cols()); }
  exportExcel() { exportToExcel('faq', this.filtered(), this.cols()); }
  exportPdf()   { exportToPdf('FAQ', this.filtered(), this.cols()); }
  printAll()    { printList('FAQ', this.filtered(), this.cols()); }
}
