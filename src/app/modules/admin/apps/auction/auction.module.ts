import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { auctionRoutes } from './auction.routing';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FuseFindByKeyPipeModule } from '@fuse/pipes/find-by-key';
import { SharedModule } from 'app/shared/shared.module';
import { MatTabsModule } from '@angular/material/tabs';
import { AuctionComponent } from './auction.component';
import { CreateauctionlistComponent } from './createAuction/createauctionlist/createauctionlist.component';

import { MatPaginatorModule } from '@angular/material/paginator';
import { CreateauctiondetailsComponent } from './createAuction/createauctiondetails/createauctiondetails.component';
import { MatMenuModule } from '@angular/material/menu';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { FuseAlertModule } from '@fuse/components/alert';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { PublishAuctionListComponent } from './PublishAuction/publish-auction-list/publish-auction-list.component';
import { PublishAuctionDetailsComponent } from './PublishAuction/publish-auction-details/publish-auction-details.component';
@NgModule({
    declarations: [
        AuctionComponent,
        CreateauctionlistComponent,
        CreateauctiondetailsComponent,
        PublishAuctionListComponent,
        PublishAuctionDetailsComponent,
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(auctionRoutes),
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressBarModule,
        MatSelectModule,
        MatSidenavModule,
        MatSlideToggleModule,
        MatTooltipModule,
        FuseFindByKeyPipeModule,
        SharedModule,
        MatTabsModule,
        MatPaginatorModule,
        MatMenuModule,
        MatMomentDateModule,
        MatAutocompleteModule,
        FuseAlertModule,
        MatSnackBarModule,
    ],
    providers: [DatePipe],
})
export class AuctionModule {}
