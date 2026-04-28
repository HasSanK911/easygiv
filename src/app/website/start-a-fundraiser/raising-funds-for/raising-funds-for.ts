import { Component, signal } from '@angular/core';

export type RaisingFundsForOption = 'personal' | 'organization' | 'charity';

@Component({
  selector: 'app-raising-funds-for',
  imports: [],
  templateUrl: './raising-funds-for.html',
  styleUrl: './raising-funds-for.css',
})
export class RaisingFundsFor {
  readonly selected = signal<RaisingFundsForOption | null>(null);

  select(option: RaisingFundsForOption): void {
    this.selected.set(option);
  }

  isSelected(option: RaisingFundsForOption): boolean {
    return this.selected() === option;
  }
}
