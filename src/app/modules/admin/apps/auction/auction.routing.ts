import { Route } from '@angular/router';
import { AcademyComponent } from 'app/modules/admin/apps/academy/academy.component';
import { AcademyListComponent } from 'app/modules/admin/apps/academy/list/list.component';
import { AcademyDetailsComponent } from 'app/modules/admin/apps/academy/details/details.component';
import { AcademyCategoriesResolver, AcademyCourseResolver, AcademyCoursesResolver } from 'app/modules/admin/apps/academy/academy.resolvers';
import { AuctionComponent } from './auction.component';
import { CreateauctionlistComponent } from './createAuction/createauctionlist/createauctionlist.component';
import { CreateauctiondetailsComponent } from './createAuction/createauctiondetails/createauctiondetails.component';
import {PublishAuctionListComponent} from './PublishAuction/publish-auction-list/publish-auction-list.component'
import { PublishAuctionDetailsComponent } from './PublishAuction/publish-auction-details/publish-auction-details.component';
export const auctionRoutes: Route[] = [
    {
        path     : '',
        component: AuctionComponent,
        resolve  : {
            categories: AcademyCategoriesResolver
        },
        children : [
            {
                path: 'CreateAuction',
                component: CreateauctionlistComponent,
            },
            {
                path: 'CreateAuction/:id',
                component: CreateauctiondetailsComponent,
            },
            {
                path: 'PublishAuction',
                component: PublishAuctionListComponent,
            },
            {
                path: 'PublishAuction/:id',
                component: PublishAuctionDetailsComponent,
            }

            
        ]
    }
];
