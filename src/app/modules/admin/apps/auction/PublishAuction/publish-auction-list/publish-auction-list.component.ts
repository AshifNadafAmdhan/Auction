import {
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    TemplateRef,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core';
import {
    FormBuilder,
    FormControl,
    FormGroup,
    Validators,
} from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { merge, Observable, Subject } from 'rxjs';
import { debounceTime, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { fuseAnimations } from '@fuse/animations';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import {
    InventoryBrand,
    InventoryCategory,
    InventoryPagination,
    InventoryProduct,
    InventoryTag,
    InventoryVendor,
} from 'app/modules/admin/apps/ecommerce/inventory/inventory.types';
import { InventoryService } from 'app/modules/admin/apps/ecommerce/inventory/inventory.service';
import { AuctionService } from '../../auction.service';
import { SetupPagination, Studio } from '../../auction.types';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-publish-auction-list',
  templateUrl: './publish-auction-list.component.html',
  styleUrls: ['./publish-auction-list.component.scss'],
  encapsulation: ViewEncapsulation.None,
      changeDetection: ChangeDetectionStrategy.OnPush,
      animations: fuseAnimations,
})
export class PublishAuctionListComponent implements OnInit {
    @ViewChild(MatPaginator) private _paginator: MatPaginator;
    @ViewChild(MatSort) private _sort: MatSort;

    products$: Observable<InventoryProduct[]>;

    brands: InventoryBrand[];
    categories: InventoryCategory[];
    filteredTags: InventoryTag[];
    flashMessage: 'success' | 'error' | null = null;
    isLoading: boolean = false;
    searchInputControl: FormControl = new FormControl();
    selectedProduct: InventoryProduct | null = null;
    selectedProductForm: FormGroup;
    tags: InventoryTag[];
    tagsEditMode: boolean = false;
    vendors: InventoryVendor[];
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    /**
     * Constructor
     */
    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        private _fuseConfirmationService: FuseConfirmationService,
        private _formBuilder: FormBuilder,
        private _inventoryService: AuctionService,
        public dialog: MatDialog,
        private _snackBar: MatSnackBar,
        private router: Router,
        private route: ActivatedRoute,
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */

    filterQuery: { COLUMN_NAME: string; VALUE: string }[] = [];
    filterValues: { [key: string]: string } = {};
    fromDate: any;
    toDate: any;
    keyword: any;
    studio$: Observable<Studio[]>;

    dataSource: MatTableDataSource<any> = new MatTableDataSource();

    oldstudio: Studio[] = [];
    pagination: SetupPagination;
    ngOnInit(): void {
        console.log(this.studio$, 'this.studio');

        this._inventoryService
            .getstudio(
                1,
                10,
                this.searchInputControl.value,
                this.fromDate,
                this.toDate,
                'Published'
            )
            .subscribe((data) => {
                this.oldstudio = data.Data;
                console.log(data);
                console.log(this.studio$, 'this.studio');
                // this.pagination = data.paginationMetadata as unknown as SetupPagination;
                this.pagination = {
                    totalCount: data.PagingInfo.totalCount || 0,
                    pageSize: data.PagingInfo.pageSize || 10,
                    currentPage: data.PagingInfo.currentPage || 1,
                    totalPages: data.PagingInfo.totalPages || 1,
                    previousPage: data.PagingInfo.previousPage || 'No',
                    nextPage: data.PagingInfo.nextPage || 'Yes',
                };
                this._changeDetectorRef.detectChanges();
                console.log(this.pagination, 'pagination');
            });

        // Get the pagination

        this.searchInputControl.valueChanges
            .pipe(
                debounceTime(300),
                switchMap((query: string) => {
                    this.isLoading = true;

                    // Call API with combined filters
                    // Call API with combined filters
                    return this._inventoryService.getstudio(
                        1,
                        10,
                        query.trim(), // Pass global + column filters
                        this.fromDate,
                        this.toDate,
                        'Published'
                    );
                }),
                tap((response) => {
                    this.isLoading = false;
                    this.pagination = {
                        totalCount: response.PagingInfo?.totalCount || 0,
                        pageSize: response.PagingInfo?.pageSize || 10,
                        currentPage: response.PagingInfo?.currentPage || 1,
                        totalPages: response.PagingInfo?.totalPages || 1,
                        previousPage: response.PagingInfo?.previousPage || 'No',
                        nextPage: response.PagingInfo?.nextPage || 'Yes',
                    };

                    this.dataSource.data = response.Data;
                    this._changeDetectorRef.markForCheck();
                }),
            )
            .subscribe();

        this.studio$ = this._inventoryService.studio$;
        this.studio$.subscribe((data) => {
            this.dataSource.data = data;
        });
        this._inventoryService.pagination$.subscribe(
            (pagination: SetupPagination) => {
                this.pagination = pagination;
                this._changeDetectorRef.markForCheck();
            },
        );
    }

    onPageChange(event: PageEvent) {
        this.pagination.currentPage = event.pageIndex + 1; // Convert zero-based to one-based
        this.pagination.pageSize = event.pageSize;

        setTimeout(() => {
            // if (this.searchInputControl.valueChanges) {
            this._inventoryService
                .getstudio(
                    this.pagination.currentPage,
                    this.pagination.pageSize,
                    this.searchInputControl.value,
                    this.fromDate,
                    this.toDate,
                    'Published'
                )
                .subscribe((data) => {
                    // this.loader = false;
                    // this.oldstudio = data.items;
                    // this.pagination = data.paginationMetadata as unknown as SetupPagination;
                    this.pagination = {
                        totalCount: data.PagingInfo.totalCount || 0,
                        pageSize: data.PagingInfo.pageSize || 10,
                        currentPage: data.PagingInfo.currentPage || 1,
                        totalPages: data.PagingInfo.totalPages || 1,
                        previousPage: data.PagingInfo.previousPage || 'No',
                        nextPage: data.PagingInfo.nextPage || 'Yes',
                    };
                    this._changeDetectorRef.markForCheck();
                    console.log(this.pagination, 'pagination');
                });
            // }
        }, 100);
    }
    /**
     * After view init
     */
    ngAfterViewInit(): void {
        if (this._sort && this._paginator) {
            // Set the initial sort
            this._sort.sort({
                id: 'name',
                start: 'asc',
                disableClear: true,
            });

            // Mark for check
            this._changeDetectorRef.markForCheck();

            // If the user changes the sort order...
            this._sort.sortChange
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe(() => {
                    // Reset back to the first page
                    this._paginator.pageIndex = 0;

                    // Close the details
                    this.closeDetails();
                });

            // Get products if sort or page changes
            merge(this._sort.sortChange, this._paginator.page)
                .pipe(
                    switchMap(() => {
                        this.closeDetails();
                        this.isLoading = true;
                        return this._inventoryService.getProducts(
                            this._paginator.pageIndex,
                            this._paginator.pageSize,
                            this._sort.active,
                            this._sort.direction,
                        );
                    }),
                    map(() => {
                        this.isLoading = false;
                    }),
                )
                .subscribe();
        }
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Close the details
     */
    closeDetails(): void {
        this.selectedProduct = null;
    }

    createProduct(): void {
        // Create the product
        // this._inventoryService.createProduct().subscribe((newProduct) => {
        //     // Go to new product
        //     this.selectedProduct = newProduct;

        //     // Fill the form
        //     this.selectedProductForm.patchValue(newProduct);

        //     // Mark for check
        //     this._changeDetectorRef.markForCheck();
        // });

       this.router.navigate(['../new'], { relativeTo: this.route });
    }

    /**
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any {
        return item.id || index;
    }

    formatTime(time: any): string {
        if (!time) return '-';

        const date = new Date(time); // convert string → Date

        const hours = date.getHours();
        const minutes = date.getMinutes();

        let formattedHours = hours % 12;
        formattedHours = formattedHours || 12;

        const period = hours < 12 ? 'AM' : 'PM';

        return `${formattedHours}:${minutes < 10 ? '0' : ''}${minutes} ${period}`;
    }

    @ViewChild('DeleteDialogTemplate') DeleteDialogTemplate: TemplateRef<any>;
    selectedOption1: any;
    DeleteTemplate(data: any): void {
        console.log(data, 'data');

        const dialogRef = this.dialog.open(this.DeleteDialogTemplate, {
            width: '400px',
            data: { selectedOption1: this.selectedOption1, data: data },
        });
        dialogRef.afterClosed().subscribe((result) => {});
        this.selectedOption1 = data;
        // }
    }

    closeDialogDeleteTemplate(): void {
        this.dialog.closeAll();
    }

    deleteInfo() {
        this._inventoryService
            .deleteStudio(this.selectedOption1.AuctionHeaderId)
            .subscribe((data) => {
                if (data == true) {
                    this._inventoryService
                        .getstudio(
                            1,
                            10,
                            this.searchInputControl.value,
                            this.fromDate,
                            this.toDate,
                            'Published'
                        )
                        .subscribe((data) => {
                            this.oldstudio = data.Data;
                            console.log(data);
                            console.log(this.studio$, 'this.studio');
                            // this.pagination = data.paginationMetadata as unknown as SetupPagination;
                            this.pagination = {
                                totalCount: data.PagingInfo.totalCount || 0,
                                pageSize: data.PagingInfo.pageSize || 10,
                                currentPage: data.PagingInfo.currentPage || 1,
                                totalPages: data.PagingInfo.totalPages || 1,
                                previousPage:
                                    data.PagingInfo.previousPage || 'No',
                                nextPage: data.PagingInfo.nextPage || 'Yes',
                            };
                            this._changeDetectorRef.detectChanges();
                            console.log(this.pagination, 'pagination');
                        });
                    // this.openSnackBar('Information deleted successfully', 'S');
                    this._snackBar.open(
                        'Information deleted successfully.',
                        '',
                        {
                            horizontalPosition: 'right',
                            verticalPosition: 'top',
                            duration: 3000,
                            panelClass: ['success-snackbar'],
                        },
                    );

                    this.closeDialogDeleteTemplate();
                    this._changeDetectorRef.markForCheck();
                } else {
                    // this.openSnackBar('Failed To delete Information', 'E');
                    this._snackBar.open('Failed To delete Information.', '', {
                        horizontalPosition: 'right',
                        verticalPosition: 'top',
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                    });
                }
            });
    }

    isOverflow(element: HTMLElement): boolean {
        return element.scrollWidth > element.clientWidth;
    }
}
