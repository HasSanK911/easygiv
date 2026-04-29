import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';

export interface ToolbarFilterOption {
  label: string;
  value: string | number | null;
}

export interface ToolbarFilter {
  key: string;
  label: string;
  options: ToolbarFilterOption[];
  value: string | number | null;
}

@Component({
  selector: 'app-list-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, TooltipModule],
  template: `
    <div class="list-toolbar">
      <div class="lt-left">
        <span class="lt-search">
          <i class="pi pi-search"></i>
          <input
            pInputText
            type="search"
            [ngModel]="search"
            (ngModelChange)="searchChange.emit($event)"
            [placeholder]="searchPlaceholder"
          />
        </span>

        @for (f of filters; track f.key) {
          <select
            class="lt-filter"
            [ngModel]="f.value"
            (ngModelChange)="onFilter(f.key, $event)"
            [attr.aria-label]="f.label"
          >
            @for (o of f.options; track o.value) {
              <option [ngValue]="o.value">{{ o.label }}</option>
            }
          </select>
        }
      </div>

      <div class="lt-right">
        <ng-content></ng-content>

        <p-button
          icon="pi pi-file-pdf"
          severity="secondary"
          [text]="true"
          size="small"
          pTooltip="Download PDF"
          (onClick)="exportPdf.emit()"
        ></p-button>
        <p-button
          icon="pi pi-file-excel"
          severity="secondary"
          [text]="true"
          size="small"
          pTooltip="Download Excel"
          (onClick)="exportExcel.emit()"
        ></p-button>
        <p-button
          icon="pi pi-file"
          severity="secondary"
          [text]="true"
          size="small"
          pTooltip="Download CSV"
          (onClick)="exportCsv.emit()"
        ></p-button>
        <p-button
          icon="pi pi-print"
          severity="secondary"
          [text]="true"
          size="small"
          pTooltip="Print"
          (onClick)="print.emit()"
        ></p-button>
      </div>
    </div>
  `,
  styles: [`
    .list-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding: 10px 12px;
      background: #fff;
      border: 1px solid var(--eg-border, #e5e7eb);
      border-radius: 12px;
    }
    .lt-left, .lt-right {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }
    .lt-left { flex: 1 1 320px; min-width: 0; }
    .lt-search {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex: 1 1 240px;
      max-width: 320px;
    }
    .lt-search i {
      position: absolute;
      left: 12px;
      color: #9ca3af;
      font-size: 0.9rem;
      pointer-events: none;
    }
    .lt-search input {
      width: 100%;
      padding: 8px 12px 8px 32px;
      border-radius: 8px;
      border: 1px solid var(--eg-border, #e5e7eb);
      background: #fff;
      font: inherit;
    }
    .lt-search input:focus {
      outline: none;
      border-color: var(--eg-primary, #f47b29);
      box-shadow: 0 0 0 3px rgba(244,123,41,0.12);
    }
    .lt-filter {
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--eg-border, #e5e7eb);
      background: #fff;
      font: inherit;
      min-width: 130px;
    }
    .lt-filter:focus { outline: none; border-color: var(--eg-primary, #f47b29); }
  `],
})
export class ListToolbarComponent {
  @Input() search = '';
  @Input() searchPlaceholder = 'Search...';
  @Input() filters: ToolbarFilter[] = [];

  @Output() searchChange = new EventEmitter<string>();
  @Output() filterChange = new EventEmitter<{ key: string; value: string | number | null }>();
  @Output() exportPdf = new EventEmitter<void>();
  @Output() exportExcel = new EventEmitter<void>();
  @Output() exportCsv = new EventEmitter<void>();
  @Output() print = new EventEmitter<void>();

  onFilter(key: string, value: string | number | null) {
    const f = this.filters.find(x => x.key === key);
    if (f) f.value = value;
    this.filterChange.emit({ key, value });
  }
}
