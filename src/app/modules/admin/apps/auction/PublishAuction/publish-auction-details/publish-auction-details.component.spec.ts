import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishAuctionDetailsComponent } from './publish-auction-details.component';

describe('PublishAuctionDetailsComponent', () => {
  let component: PublishAuctionDetailsComponent;
  let fixture: ComponentFixture<PublishAuctionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublishAuctionDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PublishAuctionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
