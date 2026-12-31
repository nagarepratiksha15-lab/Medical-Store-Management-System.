import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaregoriesComponent } from './caregories.component';

describe('CaregoriesComponent', () => {
  let component: CaregoriesComponent;
  let fixture: ComponentFixture<CaregoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaregoriesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CaregoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
