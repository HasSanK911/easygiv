import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlogsIndex } from './blogs-index';

describe('BlogsIndex', () => {
  let component: BlogsIndex;
  let fixture: ComponentFixture<BlogsIndex>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogsIndex],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogsIndex);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
