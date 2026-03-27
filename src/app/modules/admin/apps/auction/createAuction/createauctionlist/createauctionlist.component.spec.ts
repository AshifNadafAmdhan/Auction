import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateauctionlistComponent } from './createauctionlist.component';

describe('CreateauctionlistComponent', () => {
  let component: CreateauctionlistComponent;
  let fixture: ComponentFixture<CreateauctionlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateauctionlistComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateauctionlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
