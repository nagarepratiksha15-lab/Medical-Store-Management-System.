import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlineOrdersAdminComponent } from './online-orders-admin.component';

describe('OnlineOrdersAdminComponent', () => {
  let component: OnlineOrdersAdminComponent;
  let fixture: ComponentFixture<OnlineOrdersAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnlineOrdersAdminComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OnlineOrdersAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
