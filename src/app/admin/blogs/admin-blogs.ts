import { Component, computed, inject, signal } from '@angular/core';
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
import { SelectModule } from 'primeng/select';
import { ContentStoreService } from '../../core/services/content-store.service';
import { BlogPost } from '../../core/models';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';

@Component({
  selector: 'app-admin-blogs',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TableModule, DialogModule,
    InputTextModule, TextareaModule, ToggleSwitchModule, TagModule, TooltipModule, SelectModule,
    RichTextEditorComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Blog posts</h1>
        <div class="crumbs">{{ posts().length }} total · {{ publishedCount() }} published</div>
      </div>
      <p-button label="New post" icon="pi pi-plus" styleClass="p-button-primary" (onClick)="openNew()"></p-button>
    </div>

    <div class="eg-card">
      <p-table [value]="posts()" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 80px;">Cover</th>
            <th>Title</th>
            <th>Author</th>
            <th>Category</th>
            <th>Status</th>
            <th>Updated</th>
            <th style="width: 130px;">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-p>
          <tr>
            <td>
              <div class="cover-thumb">
                @if (p.coverImageUrl) {
                  <img [src]="p.coverImageUrl" alt="" (error)="onImgError($event)" />
                } @else {
                  <i class="pi pi-image"></i>
                }
              </div>
            </td>
            <td>
              <strong>{{ p.title }}</strong>
              <div class="muted" style="font-size: 0.78rem;">{{ p.slug }}</div>
            </td>
            <td>{{ p.author }}</td>
            <td>{{ p.category }}</td>
            <td>
              @if (p.isPublished) {
                <p-tag value="Published" severity="success"></p-tag>
              } @else {
                <p-tag value="Draft" severity="secondary"></p-tag>
              }
            </td>
            <td>{{ p.updatedAt | date: 'mediumDate' }}</td>
            <td>
              <div class="row-actions">
                <p-button icon="pi pi-pencil" severity="secondary" [text]="true" size="small" pTooltip="Edit" (onClick)="openEdit(p)"></p-button>
                <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" pTooltip="Delete" (onClick)="confirmDelete(p)"></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage"><tr><td colspan="7" style="text-align:center;padding:30px;" class="muted">No blog posts yet — click "New post" to add one.</td></tr></ng-template>
      </p-table>
    </div>

    <p-dialog
      [header]="editing ? 'Edit blog post' : 'New blog post'"
      [(visible)]="show"
      [modal]="true"
      [style]="{ width: '780px' }"
      [draggable]="false"
      [maximizable]="true"
    >
      <div class="form-grid">
        <div style="grid-column: 1 / -1;">
          <label>Title</label>
          <input pInputText [(ngModel)]="model.title" style="width: 100%;" placeholder="Catchy headline" />
        </div>
        <div>
          <label>Slug</label>
          <input pInputText [(ngModel)]="model.slug" style="width: 100%;" placeholder="auto-generated from title" />
        </div>
        <div>
          <label>Author</label>
          <input pInputText [(ngModel)]="model.author" style="width: 100%;" placeholder="Admin" />
        </div>
        <div>
          <label>Category</label>
          <input pInputText [(ngModel)]="model.category" style="width: 100%;" placeholder="Education / Medical / ..." />
        </div>
        <div>
          <label>Cover image URL</label>
          <input pInputText [(ngModel)]="model.coverImageUrl" style="width: 100%;" placeholder="img/blog-1.jpg or https://..." />
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Excerpt (shown on listing)</label>
          <textarea pTextarea [(ngModel)]="model.excerpt" rows="2" style="width: 100%;" maxlength="240"></textarea>
        </div>
        <div style="grid-column: 1 / -1;">
          <label>Content</label>
          <app-rich-text-editor [(ngModel)]="model.contentHtml" placeholder="Write your blog post..."></app-rich-text-editor>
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

    <p-dialog header="Delete post" [(visible)]="showDelete" [modal]="true" [style]="{ width: '440px' }">
      @if (toDelete) {
        <p>Delete <strong>{{ toDelete.title }}</strong>? This will remove it from the public blog list immediately.</p>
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
export class AdminBlogs {
  store = inject(ContentStoreService);
  posts = this.store.blogs;
  publishedCount = computed(() => this.posts().filter(p => p.isPublished).length);

  show = false;
  editing = false;
  model: Partial<BlogPost> = this.blank();

  showDelete = false;
  toDelete: BlogPost | null = null;

  blank(): Partial<BlogPost> {
    return {
      title: '', slug: '', author: 'Admin', category: 'General',
      excerpt: '', contentHtml: '', coverImageUrl: '', isPublished: false,
    };
  }

  openNew() {
    this.editing = false;
    this.model = this.blank();
    this.show = true;
  }

  openEdit(p: BlogPost) {
    this.editing = true;
    this.model = { ...p };
    this.show = true;
  }

  save() {
    this.store.saveBlog(this.model);
    this.show = false;
  }

  confirmDelete(p: BlogPost) {
    this.toDelete = p;
    this.showDelete = true;
  }

  runDelete() {
    if (this.toDelete) this.store.deleteBlog(this.toDelete.id);
    this.showDelete = false;
    this.toDelete = null;
  }

  onImgError(e: Event) {
    const img = e.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
