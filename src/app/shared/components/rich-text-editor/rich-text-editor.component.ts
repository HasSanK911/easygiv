import { ChangeDetectionStrategy, Component, ElementRef, Input, OnChanges, ViewChild, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

interface ToolbarAction {
  icon: string;
  command: string;
  label: string;
  value?: string;
}

const TOOLBAR_GROUPS: ToolbarAction[][] = [
  [
    { icon: 'pi pi-text-bold', command: 'bold', label: 'Bold' },
    { icon: 'pi pi-italic', command: 'italic', label: 'Italic' },
    { icon: 'pi pi-text-underline', command: 'underline', label: 'Underline' },
  ],
  [
    { icon: 'pi pi-list', command: 'insertUnorderedList', label: 'Bullet list' },
    { icon: 'pi pi-list', command: 'insertOrderedList', label: 'Numbered list' },
  ],
  [
    { icon: 'pi pi-align-left', command: 'justifyLeft', label: 'Align left' },
    { icon: 'pi pi-align-center', command: 'justifyCenter', label: 'Align center' },
    { icon: 'pi pi-align-right', command: 'justifyRight', label: 'Align right' },
  ],
  [
    { icon: 'pi pi-link', command: 'createLink', label: 'Insert link' },
    { icon: 'pi pi-image', command: 'insertImage', label: 'Insert image' },
    { icon: 'pi pi-eraser', command: 'removeFormat', label: 'Clear formatting' },
  ],
];

@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RichTextEditorComponent), multi: true },
  ],
  template: `
    <div class="rte" [class.rte-disabled]="disabled">
      <div class="rte-toolbar">
        <select class="rte-block" (change)="formatBlock($event)" [disabled]="disabled" aria-label="Text style">
          <option value="P">Paragraph</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
          <option value="BLOCKQUOTE">Quote</option>
          <option value="PRE">Code block</option>
        </select>

        @for (group of groups; track $index) {
          <div class="rte-group">
            @for (a of group; track a.command + ($index)) {
              <button type="button" class="rte-btn" [title]="a.label" [disabled]="disabled" (mousedown)="$event.preventDefault()" (click)="apply(a)">
                <i [class]="a.icon"></i>
              </button>
            }
          </div>
        }
      </div>
      <div #area class="rte-area" [attr.contenteditable]="!disabled" [attr.placeholder]="placeholder" (input)="onContentChange()" (blur)="onTouchedFn()"></div>
    </div>
  `,
  styles: [`
    .rte {
      border: 1px solid var(--eg-border, #e5e7eb);
      border-radius: 10px;
      background: #fff;
      overflow: hidden;
    }
    .rte-disabled { opacity: 0.7; }
    .rte-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 6px 8px;
      border-bottom: 1px solid var(--eg-border, #e5e7eb);
      background: #fafafa;
      align-items: center;
    }
    .rte-group {
      display: flex;
      gap: 2px;
      padding: 0 6px;
      border-right: 1px solid var(--eg-border, #e5e7eb);
    }
    .rte-group:last-child { border-right: none; }
    .rte-block {
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid var(--eg-border, #e5e7eb);
      background: #fff;
      font: inherit;
    }
    .rte-btn {
      width: 30px; height: 30px;
      display: grid; place-items: center;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--eg-text, #2d2d2d);
      cursor: pointer;
    }
    .rte-btn:hover { background: rgba(0,0,0,0.05); }
    .rte-btn:disabled { cursor: not-allowed; opacity: 0.4; }
    .rte-area {
      min-height: 220px;
      padding: 14px 16px;
      outline: none;
      font-size: 0.95rem;
      line-height: 1.55;
      color: var(--eg-text, #2d2d2d);
    }
    .rte-area:empty::before {
      content: attr(placeholder);
      color: var(--eg-muted, #9ca3af);
    }
    .rte-area p { margin: 0 0 0.6em; }
    .rte-area h2, .rte-area h3 { margin: 0 0 0.4em; font-weight: 700; }
    .rte-area blockquote {
      margin: 0 0 0.8em; padding: 8px 12px;
      border-left: 3px solid var(--eg-primary, #f47b29);
      background: #faf5f0; border-radius: 6px; color: #4b5563;
    }
    .rte-area pre {
      margin: 0 0 0.8em; padding: 10px 12px;
      background: #1f2937; color: #f9fafb; border-radius: 8px;
      font-family: ui-monospace, SFMono-Regular, monospace; font-size: 0.85rem;
      overflow-x: auto;
    }
    .rte-area ul, .rte-area ol { margin: 0 0 0.6em 1.2em; padding: 0; }
    .rte-area img { max-width: 100%; border-radius: 8px; }
    .rte-area a { color: var(--eg-primary, #f47b29); text-decoration: underline; }
  `],
})
export class RichTextEditorComponent implements ControlValueAccessor, OnChanges {
  @ViewChild('area', { static: true }) areaRef!: ElementRef<HTMLDivElement>;
  @Input() placeholder = 'Start writing...';
  @Input() disabled = false;

  groups = TOOLBAR_GROUPS;

  private value = '';
  private onChangeFn: (v: string) => void = () => {};
  onTouchedFn: () => void = () => {};

  ngOnChanges(): void {
    if (this.areaRef) {
      this.areaRef.nativeElement.contentEditable = String(!this.disabled);
    }
  }

  writeValue(value: string | null): void {
    this.value = value ?? '';
    queueMicrotask(() => {
      if (!this.areaRef) return;
      if (this.areaRef.nativeElement.innerHTML !== this.value) {
        this.areaRef.nativeElement.innerHTML = this.value;
      }
    });
  }

  registerOnChange(fn: (v: string) => void): void { this.onChangeFn = fn; }
  registerOnTouched(fn: () => void): void { this.onTouchedFn = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  onContentChange(): void {
    const html = this.areaRef.nativeElement.innerHTML;
    this.value = html;
    this.onChangeFn(html);
  }

  formatBlock(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const tag = select.value;
    this.areaRef.nativeElement.focus();
    document.execCommand('formatBlock', false, tag);
    select.value = 'P';
    this.onContentChange();
  }

  apply(action: ToolbarAction): void {
    this.areaRef.nativeElement.focus();
    if (action.command === 'createLink') {
      const url = window.prompt('Enter URL', 'https://');
      if (!url) return;
      document.execCommand('createLink', false, url);
    } else if (action.command === 'insertImage') {
      const url = window.prompt('Enter image URL');
      if (!url) return;
      document.execCommand('insertImage', false, url);
    } else {
      document.execCommand(action.command, false, action.value);
    }
    this.onContentChange();
  }
}
