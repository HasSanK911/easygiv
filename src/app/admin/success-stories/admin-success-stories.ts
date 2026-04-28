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
import { SuccessStory } from '../../core/models';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';
import { PkrCurrencyPipe } from '../../shared/pipes/pkr-currency.pipe';

@Component({
  selector: 'app-admin-success-stories',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, InputNumberModule, ToggleSwitchModule, TagModule, TooltipModule,
    RichTextEditorComponent, PkrCurrencyPipe,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Success stories</h1>
        <div class="crumbs">{{ stories().length }} total · {{ publishedCount() }} published</div>
      </div>
      <p-button label="New story" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="stories()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 80px;">Cover</th>
            <th>Title</th>
            <th>Beneficiary</th>
            <th>City</th>
            <th>Raised</th>
            <th>Status</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-s>
          <tr>
            <td>
              <div class="cover-thumb">
                @if (s.coverImageUrl) {
                  <img [src]="s.coverImageUrl" alt="" (error)="onImgError($event)" />
                } @else {
                  <i class="pi pi-image"></i>
                }
              </div>
            </td>
            <td>
              <strong>{{ s.title }}</strong>
              <div class="muted" style="font-size: 0.78rem;">{{ s.slug }}</div>
            </td>
            <td>{{ s.beneficiaryName }}</td>
            <td>{{ s.city }}</td>
            <td>{{ s.amountRaised | pkr }}</td>
            <td>
              @if (s.isPublished) {
                <p-tag value="Published" severity="success"></p-tag>
              } @else {
                <p-tag value="Draft" severity="secondary"></p-tag>
              }
            </td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(s)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(s)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="7" style="text-align:center;padding:30px;" class="muted">No success stories yet — click "New story" to add one.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog
      [header]="editing ? 'Edit success story' : 'New success story'"
      [(visible)]="show"
      [modal]="true"
      [style]="{ width: '780px' }"
      [draggable]="false"
      [maximizable]="true"
    >
      <div class="form-grid">
        <div style="grid-column: 1 / -1;">
          <label>Title</label>
          <input pInputText [(ngModel)]="model.title" style="width: 100%;" placeholder="A short, hopeful title" />
        </div>
        <div>
          <label>Slug</label>
          <input pInputText [(ngModel)]="model.slug" style="width: 100%;" placeholder="auto-generated from title" />
        </div>
        <div>
          <label>Beneficiary name</label>
          <input pInputText [(ngModel)]="model.beneficiaryName" style="width: 100%;" />
        </div>
        <div>
          <label>Category</label>
          <input pInputText [(ngModel)]="model.category" style="width: 100%;" placeholder="Medical / Education / ..." />
        </div>
        <div>
          <label>City</label>
          <input pInputText [(ngModel)]="model.city" style="width: 100%;" />
        </div>
        <div>
          <label>Amount raised (PKR)</label>
          <p-inputnumber [(ngModel)]="model.amountRaised" [min]="0" [max]="100000000" styleClass="w-full" inputStyleClass="w-full"></p-inputnumber>
        </div>
        <div>
          <label>Cover image URL</label>
          <input pInputText [(ngModel)]="model.coverImageUrl" style="width: 100%;" placeholder="img/donations-img-1.png or https://..." />
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Summary</label>
          <textarea pTextarea [(ngModel)]="model.summary" rows="2" style="width: 100%;" maxlength="240"></textarea>
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Story content</label>
          <app-rich-text-editor [(ngModel)]="model.contentHtml" placeholder="Tell the story of how donations made a difference..."></app-rich-text-editor>
        </div>
        <div style="grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; padding: 14px; background: #f9fafb; border-radius: 10px;">
          <div>
            <div style="font-weight: 600;">Publish on the public site</div>
            <div class="muted" style="font-size: 0.82rem;">Drafts are visible only to admins.</div>
          </div>
          <p-toggleswitch [(ngModel)]="model.isPublished"></p-toggleswitch>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="show=false"></p-button>
        <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save()"></p-button>
      </ng-template>
    </p-dialog>

    <p-dialog header="Delete story" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) {
        <p>Delete <strong>{{ toDelete.title }}</strong>? This will remove it from the public stories list immediately.</p>
      }
      <ng-template pTemplate="footer">
        <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="showDelete=false"></p-button>
        <p-button label="Delete" icon="pi pi-trash" severity="danger" (onClick)="runDelete()"></p-button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .row-actions { display: flex; gap: 4px; }
    .cover-thumb {
      width: 60px; height: 40px; border-radius: 6px;
      background: #f3f4f6; overflow: hidden;
      display: grid; place-items: center; color: #9ca3af;
    }
    .cover-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .form-grid label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
  `],
})
export class AdminSuccessStories {
  store = inject(ContentStoreService);
  stories = this.store.stories;
  publishedCount = computed(() => this.stories().filter(s => s.isPublished).length);

  show = false;
  editing = false;
  model: Partial<SuccessStory> = this.blank();

  showDelete = false;
  toDelete: SuccessStory | null = null;

  blank(): Partial<SuccessStory> {
    return {
      title: '', slug: '', beneficiaryName: '', category: 'General',
      city: '', amountRaised: 0, summary: '', contentHtml: '',
      coverImageUrl: '', isPublished: false,
    };
  }

  openNew() {
    this.editing = false;
    this.model = this.blank();
    this.show = true;
  }

  openEdit(s: SuccessStory) {
    this.editing = true;
    this.model = { ...s };
    this.show = true;
  }

  save() {
    this.store.saveStory(this.model);
    this.show = false;
  }

  confirmDelete(s: SuccessStory) {
    this.toDelete = s;
    this.showDelete = true;
  }

  runDelete() {
    if (this.toDelete) this.store.deleteStory(this.toDelete.id);
    this.showDelete = false;
    this.toDelete = null;
  }

  onImgError(e: Event) {
    const img = e.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
