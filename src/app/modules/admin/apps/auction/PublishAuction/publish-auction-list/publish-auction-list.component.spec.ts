import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishAuctionListComponent } from './publish-auction-list.component';

describe('PublishAuctionListComponent', () => {
  let component: PublishAuctionListComponent;
  let fixture: ComponentFixture<PublishAuctionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublishAuctionListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PublishAuctionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
