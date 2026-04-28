import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'pkr', standalone: true, pure: true })
export class PkrCurrencyPipe implements PipeTransform {
  transform(value: number | string | null | undefined, withSymbol = true): string {
    if (value === null || value === undefined || value === '') return withSymbol ? 'PKR 0' : '0';
    const num = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(num)) return withSymbol ? 'PKR 0' : '0';
    const formatted = new Intl.NumberFormat('en-PK').format(num);
    return withSymbol ? `PKR ${formatted}` : formatted;
  }
}
