import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RaisingFundsFor } from './raising-funds-for';

describe('RaisingFundsFor', () => {
  let component: RaisingFundsFor;
  let fixture: ComponentFixture<RaisingFundsFor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaisingFundsFor],
    }).compileComponents();

    fixture = TestBed.createComponent(RaisingFundsFor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
