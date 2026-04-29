import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { ContentStoreService } from '../../core/services/content-store.service';
import { PolicyDoc } from '../../core/models';
import { RichTextEditorComponent } from '../../shared/components/rich-text-editor/rich-text-editor.component';

@Component({
  selector: 'app-admin-policies',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, TabsModule, InputTextModule, MessageModule,
    RichTextEditorComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Privacy &amp; Terms</h1>
        <div class="crumbs">Edit the public policy pages — content is rendered as rich text on /privacy and /terms.</div>
      </div>
    </div>

    <p-tabs [value]="active()" (valueChange)="onTab($event)">
      <p-tablist>
        <p-tab value="privacy">Privacy Policy</p-tab>
        <p-tab value="terms">Terms &amp; Conditions</p-tab>
      </p-tablist>
      <p-tabpanels>
        <p-tabpanel value="privacy">
          <ng-container *ngTemplateOutlet="editor; context: { $implicit: privacyDraft() }"></ng-container>
        </p-tabpanel>
        <p-tabpanel value="terms">
          <ng-container *ngTemplateOutlet="editor; context: { $implicit: termsDraft() }"></ng-container>
        </p-tabpanel>
      </p-tabpanels>
    </p-tabs>

    <ng-template #editor let-doc>
      <div class="eg-card" style="margin-top: 12px;">
        <div style="margin-bottom: 14px;">
          <label class="eg-label">Page title</label>
          <input pInputText [(ngModel)]="doc.title" style="width: 100%;" />
        </div>
        <div>
          <label class="eg-label">Content</label>
          <app-rich-text-editor [(ngModel)]="doc.contentHtml" placeholder="Write the policy here..."></app-rich-text-editor>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 18px;">
          <small class="muted">Last updated: {{ doc.updatedAt | date: 'medium' }}</small>
          <p-button label="Save" icon="pi pi-check" styleClass="p-button-primary" (onClick)="save(doc)"></p-button>
        </div>

        @if (lastSavedFor() === doc.key) {
          <div style="margin-top: 12px;">
            <p-message severity="success" text="Saved" styleClass="w-full"></p-message>
          </div>
        }
      </div>
    </ng-template>
  `,
  styles: [`
    .eg-label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.88rem; }
  `],
})
export class AdminPolicies {
  private store = inject(ContentStoreService);

  active = signal<'privacy' | 'terms'>('privacy');
  lastSavedFor = signal<'privacy' | 'terms' | null>(null);

  privacyDraft = computed<PolicyDoc>(() =>
    structuredClone(this.store.getPolicy('privacy') ?? { key: 'privacy', title: 'Privacy Policy', contentHtml: '', updatedAt: new Date().toISOString() }),
  );
  termsDraft = computed<PolicyDoc>(() =>
    structuredClone(this.store.getPolicy('terms') ?? { key: 'terms', title: 'Terms & Conditions', contentHtml: '', updatedAt: new Date().toISOString() }),
  );

  onTab(v: string | number | undefined) {
    if (v === 'privacy' || v === 'terms') this.active.set(v);
  }

  save(doc: PolicyDoc) {
    this.store.savePolicy(doc);
    this.lastSavedFor.set(doc.key);
    setTimeout(() => this.lastSavedFor.set(null), 2200);
  }
}
