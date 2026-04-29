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
import { TeamMember } from '../../core/models';
import { ImageUploadComponent } from '../../shared/components/image-upload/image-upload.component';

@Component({
  selector: 'app-admin-team',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, TagModule,
    DialogModule, InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TooltipModule,
    ImageUploadComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Team members</h1>
        <div class="crumbs">{{ team().length }} members shown on About page</div>
      </div>
      <p-button label="Add member" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="team()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 60px;"></th>
            <th>Name</th>
            <th>Title</th>
            <th>Order</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-m>
          <tr>
            <td>
              <div class="member-thumb">
                @if (m.photoUrl) {
                  <img [src]="m.photoUrl" alt="{{ m.name }}" (error)="onPhotoError($event)" />
                } @else {
                  <i class="pi pi-user"></i>
                }
              </div>
            </td>
            <td><strong>{{ m.name }}</strong></td>
            <td>{{ m.title }}</td>
            <td>{{ m.sortOrder }}</td>
            <td><p-tag [value]="m.isActive ? 'Active' : 'Hidden'" [severity]="m.isActive ? 'success' : 'secondary'"></p-tag></td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(m)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(m)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="6" style="text-align:center;padding:30px;" class="muted">No team members yet.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog [header]="editing ? 'Edit team member' : 'Add team member'" [(visible)]="show" [modal]="true" [style]="{ width: '560px' }">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
        <div>
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Full name</label>
          <input pInputText [(ngModel)]="model.name" style="width: 100%;" />
        </div>
        <div>
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Title / role</label>
          <input pInputText [(ngModel)]="model.title" style="width: 100%;" placeholder="Founder &amp; CEO" />
        </div>
        <div style="grid-column: 1 / -1;">
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Bio</label>
          <textarea pTextarea [(ngModel)]="model.bio" rows="3" style="width: 100%;"></textarea>
        </div>
        <div style="grid-column: 1 / -1;">
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Photo</label>
          <app-image-upload [(ngModel)]="model.photoUrl" helpText="Square portrait, JPG/PNG up to 5MB. Or paste a URL below."></app-image-upload>
          <input pInputText [(ngModel)]="model.photoUrl" style="width: 100%; margin-top: 8px;" placeholder="…or paste an image URL (img/team-1.png)" />
        </div>
        <div>
          <label style="display:block; font-weight:600; margin-bottom: 6px;">Sort order</label>
          <p-inputnumber [(ngModel)]="model.sortOrder" [min]="0" [max]="999" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
        </div>
        <div style="display: flex; align-items: end; justify-content: space-between;">
          <span style="font-weight: 600;">Active (visible)</span>
          <p-toggleswitch [(ngModel)]="model.isActive"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Remove team member" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) {
        <p>Remove <strong>{{ toDelete.name }}</strong> from the public team list?</p>
      }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Remove" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .row-actions { display: flex; gap: 4px; }
    .member-thumb {
      width: 40px; height: 40px; border-radius: 50%;
      background: #f3f4f6; display: grid; place-items: center;
      color: #9ca3af; overflow: hidden;
    }
    .member-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  `],
})
export class AdminTeam implements OnInit {
  team = signal<TeamMember[]>([]);

  show = false;
  editing = false;
  model: Partial<TeamMember> = this.blank();

  showDelete = false;
  toDelete: TeamMember | null = null;

  constructor(public mock: MockDataService) {}
  ngOnInit() { this.mock.getTeam().subscribe(t => this.team.set([...t])); }

  blank(): Partial<TeamMember> {
    return { name: '', title: '', bio: '', photoUrl: '', sortOrder: this.team().length + 1, isActive: true };
  }

  openNew() {
    this.editing = false;
    this.model = this.blank();
    this.show = true;
  }

  openEdit(m: TeamMember) {
    this.editing = true;
    this.model = { ...m };
    this.show = true;
  }

  save() {
    const list = this.team();
    if (this.editing && this.model.id) {
      this.team.set(list.map(m => m.id === this.model.id ? { ...m, ...this.model } as TeamMember : m));
    } else {
      const id = Math.max(0, ...list.map(m => m.id)) + 1;
      this.team.set([...list, {
        id,
        name: this.model.name || 'Untitled',
        title: this.model.title || '',
        bio: this.model.bio || '',
        photoUrl: this.model.photoUrl || '',
        sortOrder: this.model.sortOrder ?? list.length + 1,
        isActive: this.model.isActive ?? true,
      }]);
    }
    this.show = false;
  }

  confirmDelete(m: TeamMember) {
    this.toDelete = m;
    this.showDelete = true;
  }

  runDelete() {
    if (this.toDelete) {
      this.team.set(this.team().filter(m => m.id !== this.toDelete!.id));
    }
    this.showDelete = false;
    this.toDelete = null;
  }

  onPhotoError(e: Event) {
    const img = e.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
