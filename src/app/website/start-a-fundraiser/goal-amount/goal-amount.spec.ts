import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalAmount } from './goal-amount';

describe('GoalAmount', () => {
  let component: GoalAmount;
  let fixture: ComponentFixture<GoalAmount>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoalAmount],
    }).compileComponents();

    fixture = TestBed.createComponent(GoalAmount);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
