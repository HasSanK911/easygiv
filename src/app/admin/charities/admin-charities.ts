import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService } from '../../core/services/mock-data.service';
import { Charity } from '../../core/models';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';

@Component({
  selector: 'app-admin-charities',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, TagModule,
    DialogModule, InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TooltipModule,
    ImageUploadComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Charity directory</h1>
        <div class="crumbs">{{ charities().length }} partner charities</div>
      </div>
      <p-button label="Add charity" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="charities()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 80px;">Logo</th>
            <th>Name</th>
            <th>Website</th>
            <th>Sort order</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-c>
          <tr>
            <td>
              <div class="logo-thumb">
                @if (c.logoUrl) { <img [src]="c.logoUrl" alt="" (error)="onImgError($event)" /> }
                @else { <i class="pi pi-building"></i> }
              </div>
            </td>
            <td>
              <strong>{{ c.name }}</strong>
              @if (c.description) { <div class="muted" style="font-size: 0.82rem;">{{ c.description }}</div> }
            </td>
            <td>
              @if (c.websiteUrl) { <a [href]="c.websiteUrl" target="_blank" rel="noopener noreferrer">{{ c.websiteUrl }}</a> }
              @else { <span class="muted">—</span> }
            </td>
            <td>{{ c.sortOrder }}</td>
            <td><p-tag [value]="c.isActive ? 'Active' : 'Inactive'" [severity]="c.isActive ? 'success' : 'secondary'"></p-tag></td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(c)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(c)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="6" style="text-align:center;padding:30px;" class="muted">No charities yet.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit charity' : 'New charity'" [(visible)]="show" [modal]="true" [style]="{ width: '520px' }">
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Name</label>
        <input pInputText [(ngModel)]="model.name" style="width: 100%;" />
      </div>
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Description</label>
        <textarea pTextarea [(ngModel)]="model.description" rows="3" style="width: 100%;"></textarea>
      </div>
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Website URL</label>
        <input pInputText [(ngModel)]="model.websiteUrl" style="width: 100%;" placeholder="https://" />
      </div>
      <div style="margin-bottom: 14px;">
        <label style="display:block; font-weight:600; margin-bottom: 6px;">Logo</label>
        <app-image-upload [(ngModel)]="model.logoUrl" helpText="Square logo, JPG/PNG up to 5MB. Or paste a URL below."></app-image-upload>
        <input pInputText [(ngModel)]="model.logoUrl" style="width: 100%; margin-top: 8px;" placeholder="…or paste an image URL" />
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: end;">
        <div>
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Sort order</label>
          <p-inputnumber [(ngModel)]="model.sortOrder" [min]="0" [max]="999" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <span style="font-weight: 600;">Active</span>
          <p-toggleswitch [(ngModel)]="model.isActive"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete charity" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) {
        <p>Delete <strong>{{ toDelete.name }}</strong> from the directory? This will hide them from the public list.</p>
      }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .row-actions { display: flex; gap: 4px; }
    .logo-thumb {
      width: 56px; height: 40px; border-radius: 6px;
      background: #f3f4f6; overflow: hidden;
      display: grid; place-items: center; color: #9ca3af;
    }
    .logo-thumb img { width: 100%; height: 100%; object-fit: contain; padding: 4px; }
  `],
})
export class AdminCharities implements OnInit {
  charities = signal<Charity[]>([]);

  show = false;
  editing = false;
  model: Partial<Charity> = this.blank();

  showDelete = false;
  toDelete: Charity | null = null;

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getCharities().subscribe(c => this.charities.set([...c])); }

  blank(): Partial<Charity> {
    return { name: '', description: '', websiteUrl: '', logoUrl: '', isActive: true, sortOrder: this.charities().length + 1 };
  }

  openNew() {
    this.editing = false;
    this.model = this.blank();
    this.show = true;
  }

  openEdit(c: Charity) {
    this.editing = true;
    this.model = { ...c };
    this.show = true;
  }

  save() {
    const list = this.charities();
    if (this.editing && this.model.id) {
      this.charities.set(list.map(c => c.id === this.model.id ? { ...c, ...this.model } as Charity : c));
    } else {
      const id = Math.max(0, ...list.map(c => c.id)) + 1;
      this.charities.set([...list, {
        id,
        name: this.model.name || 'Untitled',
        description: this.model.description || '',
        websiteUrl: this.model.websiteUrl || '',
        logoUrl: this.model.logoUrl || '',
        isActive: this.model.isActive ?? true,
        sortOrder: this.model.sortOrder ?? list.length + 1,
      }]);
    }
    this.show = false;
  }

  confirmDelete(c: Charity) {
    this.toDelete = c;
    this.showDelete = true;
  }

  runDelete() {
    if (this.toDelete) {
      this.charities.set(this.charities().filter(c => c.id !== this.toDelete!.id));
    }
    this.showDelete = false;
    this.toDelete = null;
  }

  onImgError(e: Event) {
    const img = e.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
