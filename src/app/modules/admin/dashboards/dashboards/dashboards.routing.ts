import { Route } from '@angular/router';
import { ProjectComponent } from 'app/modules/admin/dashboards/project/project.component';
import { ProjectResolver } from 'app/modules/admin/dashboards/project/project.resolvers';
import { DashboardsComponent } from './dashboards.component';
import { dashboardsResolver } from './dashboards.resolvers';

export const dashboardsRoutes: Route[] = [
    {
        path     : '',
        component: DashboardsComponent,
        resolve  : {
            data: dashboardsResolver
        }
    }
];
