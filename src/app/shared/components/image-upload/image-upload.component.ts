import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';

/**
 * Image picker that:
 * - uses PrimeNG FileUpload (drag-drop friendly),
 * - shows a live preview of the chosen image,
 * - implements ControlValueAccessor so it slots into reactive forms.
 *
 * The bound value is a string (image URL or base64 data URL) so it can also be
 * shown as a remote URL when editing existing entities.
 */
@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule, FileUploadModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ImageUploadComponent), multi: true },
  ],
  template: `
    <div class="img-upload">
      <div class="img-preview" [class.empty]="!preview()">
        @if (preview()) {
          <img [src]="preview()" alt="preview" (error)="onPreviewError()" />
          <button type="button" class="img-clear" title="Remove" (click)="clear()" [disabled]="disabled">
            <i class="pi pi-times"></i>
          </button>
        } @else {
          <div class="img-empty">
            <i class="pi pi-image"></i>
            <span>No image selected</span>
          </div>
        }
      </div>

      <p-fileupload
        mode="basic"
        [chooseLabel]="preview() ? 'Replace' : 'Upload image'"
        [accept]="accept"
        [maxFileSize]="maxFileSize"
        [auto]="true"
        [customUpload]="true"
        [disabled]="disabled"
        chooseIcon="pi pi-upload"
        (onSelect)="onSelect($event)"
        styleClass="img-upload-btn"
      ></p-fileupload>
      <small class="muted">{{ helpText }}</small>
    </div>
  `,
  styles: [`
    .img-upload { display: flex; flex-direction: column; gap: 8px; }
    .img-preview {
      position: relative;
      width: 100%;
      max-width: 280px;
      aspect-ratio: 16 / 10;
      background: #f9fafb;
      border: 1px dashed var(--eg-border, #e5e7eb);
      border-radius: 10px;
      overflow: hidden;
      display: grid;
      place-items: center;
    }
    .img-preview img {
      width: 100%; height: 100%; object-fit: cover; display: block;
    }
    .img-empty {
      display: flex; flex-direction: column; gap: 6px;
      align-items: center; color: #9ca3af; font-size: 0.85rem;
    }
    .img-empty i { font-size: 2rem; }
    .img-clear {
      position: absolute; top: 6px; right: 6px;
      width: 28px; height: 28px; border-radius: 999px;
      background: rgba(0,0,0,0.55); color: #fff; border: none;
      display: grid; place-items: center; cursor: pointer;
    }
    .img-clear:hover { background: rgba(239,68,68,0.85); }
    .muted { color: var(--eg-muted, #6b7280); font-size: 0.78rem; }
  `],
})
export class ImageUploadComponent implements ControlValueAccessor {
  @Input() accept = 'image/*';
  /** 5 MB default. */
  @Input() maxFileSize = 5 * 1024 * 1024;
  @Input() helpText = 'JPG, PNG up to 5MB.';

  @Output() fileSelected = new EventEmitter<File>();

  preview = signal<string>('');
  disabled = false;

  private onChangeFn: (value: string) => void = () => {};
  private onTouchedFn: () => void = () => {};

  writeValue(value: string | null | undefined): void {
    this.preview.set(value ?? '');
  }

  registerOnChange(fn: (v: string) => void): void { this.onChangeFn = fn; }
  registerOnTouched(fn: () => void): void { this.onTouchedFn = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onSelect(event: { files: File[] }) {
    const file = event.files?.[0];
    if (!file) return;
    this.fileSelected.emit(file);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      this.preview.set(dataUrl);
      this.onChangeFn(dataUrl);
      this.onTouchedFn();
    };
    reader.readAsDataURL(file);
  }

  clear() {
    this.preview.set('');
    this.onChangeFn('');
    this.onTouchedFn();
  }

  onPreviewError() {
    this.preview.set('');
  }
}
