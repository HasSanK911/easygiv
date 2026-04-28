import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService } from '../../core/services/mock-data.service';
import { Category } from '../../core/models';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, ToggleSwitchModule, TagModule, TooltipModule,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Categories</h1>
        <div class="crumbs">{{ categories().length }} categories</div>
      </div>
      <p-button label="New category" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="categories()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Active requests</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-c>
          <tr>
            <td>
              <div style="display: flex; align-items: center; gap: 10px;">
                <i [class]="c.icon" style="color: #f47b29;"></i>
                <strong>{{ c.name }}</strong>
              </div>
            </td>
            <td class="muted">{{ c.description }}</td>
            <td>{{ c.requestCount }}</td>
            <td>
              <p-tag [value]="c.isActive ? 'Active' : 'Inactive'" [severity]="c.isActive ? 'success' : 'secondary'"></p-tag>
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(c)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(c)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="5" style="text-align:center;padding:30px;" class="muted">No categories yet.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit category' : 'New category'" [(visible)]="show" [modal]="true" [style]="{ width: '480px' }">
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Name</label>
        <input pInputText [(ngModel)]="model.name" style="width: 100%;" />
      </div>
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Description</label>
        <textarea pTextarea [(ngModel)]="model.description" rows="3" style="width: 100%;"></textarea>
      </div>
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Icon (PrimeIcons class)</label>
        <input pInputText [(ngModel)]="model.icon" style="width: 100%;" placeholder="pi pi-heart" />
        <small class="muted">Preview: <i [class]="model.icon" style="color: #f47b29; margin-left: 6px;"></i></small>
      </div>
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <span style="font-weight: 600;">Active</span>
        <p-toggleswitch [(ngModel)]="model.isActive"></p-toggleswitch>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete category" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) {
        <p>Delete category <strong>{{ toDelete.name }}</strong>? Existing requests in this category will keep their reference but the category will be hidden.</p>
      }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`.row-actions { display: flex; gap: 4px; }`],
})
export class AdminCategories implements OnInit {
  categories = signal<Category[]>([]);
  show = false;
  editing = false;
  model: Partial<Category> = { name: '', description: '', icon: 'pi pi-tag', isActive: true };

  showDelete = false;
  toDelete: Category | null = null;

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getCategories().subscribe(c => this.categories.set([...c])); }

  openNew() {
    this.editing = false;
    this.model = { name: '', description: '', icon: 'pi pi-tag', isActive: true };
    this.show = true;
  }

  openEdit(c: Category) {
    this.editing = true;
    this.model = { ...c };
    this.show = true;
  }

  save() {
    const list = this.categories();
    if (this.editing && this.model.id) {
      this.categories.set(list.map(c => c.id === this.model.id ? { ...c, ...this.model } as Category : c));
    } else {
      const id = Math.max(0, ...list.map(c => c.id)) + 1;
      this.categories.set([...list, {
        id,
        name: this.model.name || 'Untitled',
        description: this.model.description || '',
        icon: this.model.icon || 'pi pi-tag',
        isActive: this.model.isActive ?? true,
        requestCount: 0,
      } as Category]);
    }
    this.show = false;
  }

  confirmDelete(c: Category) {
    this.toDelete = c;
    this.showDelete = true;
  }

  runDelete() {
    if (this.toDelete) {
      this.categories.set(this.categories().filter(c => c.id !== this.toDelete!.id));
    }
    this.showDelete = false;
    this.toDelete = null;
  }
}
