import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { dashboardsService } from './dashboards.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { FinanceService } from '../finance/finance.service';

@Injectable({
    providedIn: 'root'
})
export class dashboardsResolver implements Resolve<any>
{
      /**
     * Constructor
     */
    constructor(private _projectService: ProjectService,
        private _financeService: FinanceService
    )
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Resolver
     *
     * @param route
     * @param state
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any>
    {
        return this._financeService.getData();
    }
}
