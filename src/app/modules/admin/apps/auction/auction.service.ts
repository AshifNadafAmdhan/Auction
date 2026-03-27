import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { filter, map, switchMap, take, tap } from 'rxjs/operators';
import { Category, Course } from 'app/modules/admin/apps/academy/academy.types';
import {
    InventoryBrand,
    InventoryCategory,
    InventoryPagination,
    InventoryProduct,
    InventoryTag,
    InventoryVendor,
    SetupPagination,
    Studio,
} from './auction.types';

import { ApiConstants } from 'app/shared/ConstantAPIPath/apiContstant';

@Injectable({
    providedIn: 'root',
})
export class AuctionService {
    // Private
    private _brands: BehaviorSubject<InventoryBrand[] | null> =
        new BehaviorSubject(null);
    private _categories: BehaviorSubject<InventoryCategory[] | null> =
        new BehaviorSubject(null);

    private _product: BehaviorSubject<InventoryProduct | null> =
        new BehaviorSubject(null);
    private _products: BehaviorSubject<InventoryProduct[] | null> =
        new BehaviorSubject(null);
    private _tags: BehaviorSubject<InventoryTag[] | null> = new BehaviorSubject(
        null,
    );
    private _vendors: BehaviorSubject<InventoryVendor[] | null> =
        new BehaviorSubject(null);

    /**
     * Constructor
     */

    loginInfo: any;
    LoginUserPlant: any;
    LoginUserName: any;
    LoginUser: any;
    LoginRole: any;
    constructor(private _httpClient: HttpClient) {
        this.loginInfo = JSON.parse(localStorage.getItem('loginDetail') as any);

        if (this.loginInfo?.Lst_CompData1?.length > 0) {
            // this.LoginUserPlant = this.loginInfo.Lst_CompData1[0]?.Plant ?? '';
            this.LoginUserPlant = this.loginInfo.Lst_CompData1.map(
                (item: any) => item.Plant,
            )
                .filter((plant: string | null | undefined) => !!plant) // remove null or undefined
                .join(',');
        } else {
            console.warn('⚠️ API returned an empty Lst_CompData1 array.');
            this.LoginUserPlant = ''; // Set empty string if no data
        }
        this.LoginUserName = this.loginInfo?.Lst_RoleData1[0].RoleName;
        this.LoginUser = this.loginInfo?.UserName;
        this.LoginRole = this.loginInfo?.Lst_RoleData1[0].RoleName;
        console.log(this.LoginUserPlant, 'LoginUserPlant');
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for brands
     */
    get brands$(): Observable<InventoryBrand[]> {
        return this._brands.asObservable();
    }

    /**
     * Getter for categories
     */
    get categories$(): Observable<InventoryCategory[]> {
        return this._categories.asObservable();
    }

 
    get product$(): Observable<InventoryProduct> {
        return this._product.asObservable();
    }

    /**
     * Getter for products
     */
    get products$(): Observable<InventoryProduct[]> {
        return this._products.asObservable();
    }

    /**
     * Getter for tags
     */
    get tags$(): Observable<InventoryTag[]> {
        return this._tags.asObservable();
    }

    /**
     * Getter for vendors
     */
    get vendors$(): Observable<InventoryVendor[]> {
        return this._vendors.asObservable();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get brands
     */
    getBrands(): Observable<InventoryBrand[]> {
        return this._httpClient
            .get<InventoryBrand[]>('api/apps/ecommerce/inventory/brands')
            .pipe(
                tap((brands) => {
                    this._brands.next(brands);
                }),
            );
    }

    /**
     * Get categories
     */
    getCategories(): Observable<InventoryCategory[]> {
        return this._httpClient
            .get<InventoryCategory[]>('api/apps/ecommerce/inventory/categories')
            .pipe(
                tap((categories) => {
                    this._categories.next(categories);
                }),
            );
    }

    /**
     * Get products
     *
     *
     * @param page
     * @param size
     * @param sort
     * @param order
     * @param search
     */
    getProducts(
        page: number = 0,
        size: number = 10,
        sort: string = 'name',
        order: 'asc' | 'desc' | '' = 'asc',
        search: string = '',
    ): Observable<{
        pagination: InventoryPagination;
        products: InventoryProduct[];
    }> {
        return this._httpClient
            .get<{
                pagination: InventoryPagination;
                products: InventoryProduct[];
            }>('api/apps/ecommerce/inventory/products', {
                params: {
                    page: '' + page,
                    size: '' + size,
                    sort,
                    order,
                    search,
                },
            })
            .pipe(
                tap((response) => {
                    //   response.paginationMetadata as unknown as SetupPagination
                    this._products.next(response.products);
                }),
            );
    }

    /**
     * Get product by id
     */
    getProductById(id: string): Observable<InventoryProduct> {
        return this._products.pipe(
            take(1),
            map((products) => {
                // Find the product
                const product = products.find((item) => item.id === id) || null;

                // Update the product
                this._product.next(product);

                // Return the product
                return product;
            }),
            switchMap((product) => {
                if (!product) {
                    return throwError(
                        'Could not found product with id of ' + id + '!',
                    );
                }

                return of(product);
            }),
        );
    }

    /**
     * Create product
     */
    createProduct(): Observable<InventoryProduct> {
        return this.products$.pipe(
            take(1),
            switchMap((products) =>
                this._httpClient
                    .post<InventoryProduct>(
                        'api/apps/ecommerce/inventory/product',
                        {},
                    )
                    .pipe(
                        map((newProduct) => {
                            // Update the products with the new product
                            this._products.next([newProduct, ...products]);

                            // Return the new product
                            return newProduct;
                        }),
                    ),
            ),
        );
    }

    /**
     * Update product
     *
     * @param id
     * @param product
     */
    updateProduct(
        id: string,
        product: InventoryProduct,
    ): Observable<InventoryProduct> {
        return this.products$.pipe(
            take(1),
            switchMap((products) =>
                this._httpClient
                    .patch<InventoryProduct>(
                        'api/apps/ecommerce/inventory/product',
                        {
                            id,
                            product,
                        },
                    )
                    .pipe(
                        map((updatedProduct) => {
                            // Find the index of the updated product
                            const index = products.findIndex(
                                (item) => item.id === id,
                            );

                            // Update the product
                            products[index] = updatedProduct;

                            // Update the products
                            this._products.next(products);

                            // Return the updated product
                            return updatedProduct;
                        }),
                        switchMap((updatedProduct) =>
                            this.product$.pipe(
                                take(1),
                                filter((item) => item && item.id === id),
                                tap(() => {
                                    // Update the product if it's selected
                                    this._product.next(updatedProduct);

                                    // Return the updated product
                                    return updatedProduct;
                                }),
                            ),
                        ),
                    ),
            ),
        );
    }

    /**
     * Delete the product
     *
     * @param id
     */
    deleteProduct(id: string): Observable<boolean> {
        return this.products$.pipe(
            take(1),
            switchMap((products) =>
                this._httpClient
                    .delete('api/apps/ecommerce/inventory/product', {
                        params: { id },
                    })
                    .pipe(
                        map((isDeleted: boolean) => {
                            // Find the index of the deleted product
                            const index = products.findIndex(
                                (item) => item.id === id,
                            );

                            // Delete the product
                            products.splice(index, 1);

                            // Update the products
                            this._products.next(products);

                            // Return the deleted status
                            return isDeleted;
                        }),
                    ),
            ),
        );
    }

    //   private _pagination: BehaviorSubject<SetupPagination | null> =
    //         new BehaviorSubject(null);
    private _pagination: BehaviorSubject<SetupPagination | null> =
        new BehaviorSubject(null);
    private _Studio: BehaviorSubject<Studio[] | null> = new BehaviorSubject(
        null,
    );
    get pagination$(): Observable<SetupPagination> {
        return this._pagination.asObservable();
    }

    /**
     * Getter for studio
     */
    get studio$(): Observable<Studio[]> {
        return this._Studio.asObservable();
    }
    getstudio(
        pageNumber: number = 1,
        pageSize: number = 10,
        searchWord: string = '',
        fromDate: string = '',
        toDate: string = '',
        serchBystatus: any = '',
    ): Observable<{ PagingInfo: SetupPagination; Data: Studio[] }> {
        const validPageNumber = pageNumber && pageNumber > 0 ? pageNumber : 1;

        let params = new HttpParams()
            .set('pagingparametermodel.pageNumber', validPageNumber.toString())
            .set('pagingparametermodel.pageSize', pageSize.toString())
            .set('pagingparametermodel.searchWord', searchWord || '')
            // .set('fromDate', fromDate)
            // .set('toDate', toDate)
            .set('pagingparametermodel.serchBystatus', serchBystatus)
            .set(
                'pagingparametermodel.vendorNo',
                this.LoginUser === 'Buyer' ? '' : this.LoginUser,
            );

        // Conditionally add keyWiseFilter if it's not an empty array
        // if (keyWiseFilter && keyWiseFilter.length > 0) {
        //     params = params.set('keyWiseFilter', JSON.stringify(keyWiseFilter));
        // }

        // Make the HTTP GET request
        return this._httpClient
            .get<{
                PagingInfo: SetupPagination;
                Data: Studio[];
            }>(ApiConstants.Auction_Header_By_Vendor_login, { params })
            .pipe(
                tap((response) => {
                    console.log(response);
                    this._pagination.next(
                        response.PagingInfo as unknown as SetupPagination,
                    );
                    this._Studio.next(response.Data);
                    console.log(this._pagination, '');
                }),
            );
    }

    /**
     * Delete the studio
     *
     * @param id
     */
    deleteStudio(id: number): Observable<boolean> {
        return this._httpClient
            .delete(`${ApiConstants.DELETE_Auction_DATA}/${id}`)
            .pipe(
                map((response: any) => {
                    // Update the local studios array
                    this.studio$
                        .pipe(
                            take(1),
                            map((studios) => {
                                const index = studios.findIndex(
                                    (item) => item.ID === id,
                                );
                                if (index !== -1) {
                                    studios.splice(index, 1);
                                }
                                return studios;
                            }),
                        )
                        .subscribe((updatedStudios) => {
                            this._Studio.next(updatedStudios);
                        });
                    return true;
                }),
            );
    }

    getAuctionLineItemData(id: any) {
        return this._httpClient.get<any>(
            `${ApiConstants.AUCTION_LINE_ITEM_ID}?ActHeaderID=${id}`,
        );
    }

    getAuctionHeaderData(id: any) {
        return this._httpClient.get<any>(
            `${ApiConstants.AUCTION_Header_ID}/${id}`,
        );
    }

 getMaterialMasterPagination(params: any): Observable<any> {
    return this._httpClient.get(
        `${ApiConstants.MATERIAL_PAGINATION_MASTER}?pagingparametermodel.pageNumber=${params.pageNumber}&pagingparametermodel._pageSize=${params._pageSize}&pagingparametermodel.searchWord=${params.searchWord}`
    );
}


  getAllVendorList(id: any) {
        return this._httpClient.get<any>(
            `${ApiConstants.VENDOR_MASTER_HEAD_LIST}`,
        );
    }
  GetAllUOMList() {
        return this._httpClient.get<any>(
            `${ApiConstants.GetAllUOMList}`,
        );
    }


    getAllmaterialGroupList() {
        return this._httpClient.get<any>(
            `${ApiConstants.GetAllCategoryList}`,
        );
    }

      getVendorbyid(id: any) {
        return this._httpClient.get<any>(
            `${ApiConstants.VENDOR_BY_BY_DATA}?ActHeaderID=${id}`,
        );
    }



    updateAuctionWithLineItem(data: any) {
    return this._httpClient.put<any>(
      `${ApiConstants.UPDATEAUCTIONWITHLINEITEM}`,
      data
    );
  }


  saveNewAuctionCreate(data: any) {
    return this._httpClient.post<any>(
      `${ApiConstants.AUCTION_HEADER_CREATE_ADDLINEITEM}`,
      data
    );
  }
}
