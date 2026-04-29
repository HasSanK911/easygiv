/**
 * Tiny, dependency-free exporters for admin tables.
 *
 * - CSV: standard RFC 4180 with quoted fields.
 * - Excel: uses HTML-table-with-.xls extension. Excel opens this natively;
 *   gives you a real spreadsheet without the `xlsx` npm dep.
 * - PDF / Print: open a popup, write a styled HTML report, then trigger the
 *   browser's print dialog. The user picks "Save as PDF" or just prints.
 */

export interface ExportColumn<T> {
  header: string;
  field: string | ((row: T) => string | number | null | undefined);
}

function valueOf<T>(row: T, col: ExportColumn<T>): string {
  const v = typeof col.field === 'function' ? col.field(row) : (row as Record<string, unknown>)[col.field];
  if (v === null || v === undefined) return '';
  return String(v);
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function exportToCsv<T>(filename: string, rows: T[], columns: ExportColumn<T>[]): void {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const head = columns.map(c => escape(c.header)).join(',');
  const body = rows.map(r => columns.map(c => escape(valueOf(r, c))).join(',')).join('\n');
  downloadFile(`${filename}.csv`, '﻿' + head + '\n' + body, 'text/csv;charset=utf-8');
}

export function exportToExcel<T>(filename: string, rows: T[], columns: ExportColumn<T>[]): void {
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const thead =
    '<tr>' + columns.map(c => `<th style="background:#f47b29;color:#fff;">${escapeHtml(c.header)}</th>`).join('') + '</tr>';
  const tbody = rows
    .map(r => '<tr>' + columns.map(c => `<td>${escapeHtml(valueOf(r, c))}</td>`).join('') + '</tr>')
    .join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>${escapeHtml(filename)}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1">${thead}${tbody}</table></body></html>`;
  downloadFile(`${filename}.xls`, html, 'application/vnd.ms-excel');
}

function reportHtml<T>(title: string, rows: T[], columns: ExportColumn<T>[]): string {
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const styles = `
    <style>
      * { box-sizing: border-box; }
      body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #2d2d2d; padding: 24px; }
      header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #f47b29; padding-bottom: 10px; margin-bottom: 18px; }
      header h1 { margin: 0; color: #1c2331; font-size: 1.5rem; }
      header .meta { font-size: 0.85rem; color: #6b7280; }
      table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
      th { background: #1c2331; color: #fff; text-align: left; padding: 10px; font-weight: 600; }
      td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
      tr:nth-child(even) td { background: #faf5f0; }
      footer { margin-top: 24px; font-size: 0.78rem; color: #9ca3af; text-align: center; }
      @media print { body { padding: 12px; } }
    </style>`;
  const thead = '<tr>' + columns.map(c => `<th>${escapeHtml(c.header)}</th>`).join('') + '</tr>';
  const tbody = rows
    .map(r => '<tr>' + columns.map(c => `<td>${escapeHtml(valueOf(r, c))}</td>`).join('') + '</tr>')
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>${styles}</head><body>
    <header>
      <div>
        <h1>${escapeHtml(title)}</h1>
        <div class="meta">${rows.length} row${rows.length === 1 ? '' : 's'}</div>
      </div>
      <div class="meta">Generated ${new Date().toLocaleString()}</div>
    </header>
    <table><thead>${thead}</thead><tbody>${tbody}</tbody></table>
    <footer>Easygiv · ${escapeHtml(title)}</footer>
  </body></html>`;
}

export function printList<T>(title: string, rows: T[], columns: ExportColumn<T>[]): void {
  const w = window.open('', '_blank', 'width=1024,height=720');
  if (!w) return;
  w.document.write(reportHtml(title, rows, columns));
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

/** Same as printList but auto-opens the print dialog so the user can "Save as PDF". */
export function exportToPdf<T>(title: string, rows: T[], columns: ExportColumn<T>[]): void {
  printList(title, rows, columns);
}
