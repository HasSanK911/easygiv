import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ContentStoreService } from '../../core/services/content-store.service';
import { ContentCategory } from '../../core/models';

@Component({
  selector: 'app-admin-content-categories',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, SelectModule, ToggleSwitchModule, TagModule, TooltipModule,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Blog &amp; story categories</h1>
        <div class="crumbs">{{ items().length }} categories — used to tag blog posts and success stories.</div>
      </div>
      <p-button label="New category" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="items()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Name</th>
            <th>Scope</th>
            <th>Slug</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-c>
          <tr>
            <td><strong>{{ c.name }}</strong></td>
            <td>
              <p-tag [value]="c.scope === 'blog' ? 'Blog' : 'Success story'" [severity]="c.scope === 'blog' ? 'info' : 'warn'"></p-tag>
            </td>
            <td>{{ c.slug }}</td>
            <td>
              @if (c.isActive) { <p-tag value="Active" severity="success"></p-tag> }
              @else { <p-tag value="Inactive" severity="secondary"></p-tag> }
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(c)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(c)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr><td colspan="5"><div class="eg-empty"><i class="pi pi-tags"></i>No categories yet.</div></td></tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit category' : 'New category'" [(visible)]="show" [modal]="true" [style]="{ width: '480px' }">
      <div style="display: grid; gap: 14px;">
        <div>
          <label>Name</label>
          <input pInputText [(ngModel)]="model.name" />
        </div>
        <div>
          <label>Scope</label>
          <p-select [(ngModel)]="model.scope" [options]="scopeOptions" optionLabel="label" optionValue="value" styleClass="w-full"></p-select>
        </div>
        <div>
          <label>Slug</label>
          <input pInputText [(ngModel)]="model.slug" placeholder="auto-generated from name" />
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; background: #f9fafb; border-radius: 10px;">
          <span style="font-weight: 600;">Active</span>
          <p-toggleswitch [(ngModel)]="model.isActive"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete category" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) { <p>Delete <strong>{{ toDelete.name }}</strong>?</p> }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
    input { width: 100%; }
  `],
})
export class AdminContentCategories {
  private store = inject(ContentStoreService);
  items = this.store.contentCategories;

  scopeOptions = [
    { label: 'Blog post', value: 'blog' },
    { label: 'Success story', value: 'success_story' },
  ];

  show = false;
  editing = false;
  model: Partial<ContentCategory> = this.blank();
  showDelete = false;
  toDelete: ContentCategory | null = null;

  blank(): Partial<ContentCategory> { return { name: '', slug: '', scope: 'blog', isActive: true }; }
  openNew() { this.editing = false; this.model = this.blank(); this.show = true; }
  openEdit(c: ContentCategory) { this.editing = true; this.model = { ...c }; this.show = true; }
  save() { this.store.saveContentCategory(this.model); this.show = false; }
  confirmDelete(c: ContentCategory) { this.toDelete = c; this.showDelete = true; }
  runDelete() { if (this.toDelete) this.store.deleteContentCategory(this.toDelete.id); this.showDelete = false; this.toDelete = null; }
}
