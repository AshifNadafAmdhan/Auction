import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateauctiondetailsComponent } from './createauctiondetails.component';

describe('CreateauctiondetailsComponent', () => {
  let component: CreateauctiondetailsComponent;
  let fixture: ComponentFixture<CreateauctiondetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateauctiondetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateauctiondetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
