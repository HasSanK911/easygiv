import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankLocated } from './bank-located';

describe('BankLocated', () => {
  let component: BankLocated;
  let fixture: ComponentFixture<BankLocated>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankLocated],
    }).compileComponents();

    fixture = TestBed.createComponent(BankLocated);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
