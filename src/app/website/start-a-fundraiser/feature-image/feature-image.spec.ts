import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeatureImage } from './feature-image';

describe('FeatureImage', () => {
  let component: FeatureImage;
  let fixture: ComponentFixture<FeatureImage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureImage],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureImage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
