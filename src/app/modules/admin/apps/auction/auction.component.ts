import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-auction',
  templateUrl: './auction.component.html',
  styleUrls: ['./auction.component.scss'],
  encapsulation  : ViewEncapsulation.None,
      changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuctionComponent {

  constructor() { }

  ngOnInit(): void {
  }

}
