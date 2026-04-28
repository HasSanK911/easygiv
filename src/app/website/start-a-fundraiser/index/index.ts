import { Component, signal } from '@angular/core';
import { StepperModule } from 'primeng/stepper';
import { ButtonModule } from 'primeng/button';
import { RaisingFundsFor } from '../raising-funds-for/raising-funds-for';

@Component({
  selector: 'app-index',
  imports: [StepperModule, ButtonModule, RaisingFundsFor],
  templateUrl: './index.html',
  styleUrl: './index.css',
})
export class Index {
  readonly stepperValue = signal(1);

  onStepperValueChange(value: number | undefined): void {
    if (value != null) {
      this.stepperValue.set(value);
    }
  }
}
