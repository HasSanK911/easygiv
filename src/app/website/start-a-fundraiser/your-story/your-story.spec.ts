import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YourStory } from './your-story';

describe('YourStory', () => {
  let component: YourStory;
  let fixture: ComponentFixture<YourStory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YourStory],
    }).compileComponents();

    fixture = TestBed.createComponent(YourStory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
