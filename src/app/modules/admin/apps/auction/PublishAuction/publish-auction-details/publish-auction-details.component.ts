import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    Inject,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { DatePipe, DOCUMENT } from '@angular/common';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
import { AuctionService } from '../../auction.service';
import { ActivatedRoute, Router } from '@angular/router';
import * as XLSX from 'xlsx';
import moment from 'moment';
import { MatSnackBar } from '@angular/material/snack-bar';
interface LotItem {
    LineNumber: string;
    Material: string;
    MaterialDescription: string;
    TargetQuantity: number | null;
    BidStep: number | null;
    Currency: string;
    UOM: string;
    SelectCategory: string;
    StartPrice: number | null;
    QuatationTemplate: string;
    DeliveryDate: string;
    HsnCode: string;
    MaterialText?: string;
    UOMText?: string;
    MatlGroupCode?: string;
    CategoryText?: string;
    filteredMaterials?: any[];
    filteredCurrencies?: any[];
    filteredUOMs?: any[];
    filteredCategories?: any[];
}

@Component({
  selector: 'app-publish-auction-details',
  templateUrl: './publish-auction-details.component.html',
  styleUrls: ['./publish-auction-details.component.scss'],
      encapsulation: ViewEncapsulation.None,
      changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublishAuctionDetailsComponent implements OnInit {
    course: any;
       currentStep: number = 0;
   
       drawerMode: 'over' | 'side' = 'side';
       drawerOpened: boolean = true;
   
       private _unsubscribeAll: Subject<any> = new Subject<any>();
       auctionId: any;
       userData: any = {};
       constructor(
           @Inject(DOCUMENT) private _document: Document,
           private _changeDetectorRef: ChangeDetectorRef,
           private _elementRef: ElementRef,
           private _fuseMediaWatcherService: FuseMediaWatcherService,
           private _inventoryService: AuctionService,
           private route: ActivatedRoute,
           private datePipe: DatePipe,
           private _snackBar: MatSnackBar,
       ) {}
   
       // -------------------------------------------------------
       // On Init
       // -------------------------------------------------------
       ngOnInit(): void {
           this.userData = JSON.parse(localStorage.getItem('loginDetail'));
           this.auctionId = this.route.snapshot.paramMap.get('id');
           console.log('Auction ID:', this.auctionId);
   
           // OR Method 2 (if route can change without reload)
           this.route.paramMap.subscribe((params) => {
               this.auctionId = params.get('id');
               console.log('Auction ID:', this.auctionId);
           });
           this.course = {
               totalSteps: 5,
           };
           // Default step
           this.goToStep(0);
   
           // ✅ Responsive Drawer
           this._fuseMediaWatcherService.onMediaChange$
               .pipe(takeUntil(this._unsubscribeAll))
               .subscribe(({ matchingAliases }) => {
                   if (matchingAliases.includes('lg')) {
                       this.drawerMode = 'side';
                       this.drawerOpened = true;
                   } else {
                       this.drawerMode = 'over';
                       this.drawerOpened = false;
                   }
   
                   this._changeDetectorRef.markForCheck();
               });
           this.getAuctiondata();
           this.getAllVendorList();
           this.getAllUOM();
           // this.getAllmaterialGroup();
       }
   
       lots: LotItem[];
       AuctionHeaderData: any;
       AuctionMaterialMasterData: any;
       AllVendorList: any[] = [];
       ListAllUOM: any[] = [];
       ListAllCategory: any[] = [];
       Vendoredataarray: any = [];
       supplierPageSize = 4;
       supplierCurrentPage = 1;
   
       getEmptyLot() {
           return {
               Material: '',
               LineNumber: '',
               MaterialDescription: '',
               TargetQuantity: null,
               BidStep: null,
               Currency: '',
               UOM: '',
               SelectCategory: '',
               StartPrice: null,
               QuatationTemplate: '',
               DeliveryDate: '',
               HsnCode: '',
           };
       }
       getAuctiondata() {
           this._inventoryService.getAuctionHeaderData(this.auctionId).subscribe(
               (response) => {
                   this.rules = response;
                   // this.AuctionHeaderData.SelectAuctions = response;
   
                   this.rules.StartDate = this.datePipe.transform(
                       this.rules.StartDate,
                       'yyyy-MM-dd',
                   );
                   this.rules.EndDate = this.datePipe.transform(
                       this.rules.EndDate,
                       'yyyy-MM-dd',
                   );
   
                   const startTime = new Date(
                       this.rules.startTime,
                   ).toLocaleTimeString([], {
                       hour: '2-digit',
                       minute: '2-digit',
                       hour12: false,
                   });
   
                   this.rules.startTime = startTime;
   
                   const endTime = new Date(this.rules.EndTime).toLocaleTimeString(
                       [],
                       {
                           hour: '2-digit',
                           minute: '2-digit',
                           hour12: false,
                       },
                   );
                   this.rules.EndTime = endTime;
   
                   this.calculateAuctionDuration(this.rules)
               },
               (error) => {
                   console.error('Error fetching material data:', error);
               },
           );
   
           //         this._inventoryService.getAuctionLineItemData(this.auctionId).subscribe(
           //             (response) => {
           //                 if (response && response.length > 0) {
           //                     // this.lots = response.reverse();
           //                     this.lots = response.reverse().map((lot) => ({
           //                         ...lot,
           //                         DeliveryDate: lot.DeliveryDate
           //                             ? this.datePipe.transform(
           //                                   lot.DeliveryDate,
           //                                   'yyyy-MM-dd',
           //                               )
           //                             : null,
           //                         MaterialText:
           //                             lot.Material && lot.MaterialDescription
           //                                 ? `${lot.Material} - ${lot.MaterialDescription}`
           //                                 : lot.Material || '',
           //                         Currency: lot.Currency || lot.Currency || '',
           //    CategoryText: lot.SelectCategory ? `${lot.SelectCategory} - ${
           //               this.ListAllCategory.find(c => c.MatlGroupCode === lot.SelectCategory)?.MatlGroupDesc || ''
           //           }`
           //         : '',
           //                         filteredMaterials: [],
           //                         filteredCurrencies: [...this.CurrencyMasterData],
           //                           filteredCategories: [...this.ListAllCategory],
           //                     }));
           //                 } else {
           //                     this.lots = [this.getEmptyLot()];
           //                 }
   
           //                 this.currentPage = 1; // IMPORTANT
           //                 this.updatePagination();
           //             },
           //             (error) => {
           //                 console.error('Error fetching material data:', error);
   
           //                 // fallback
           //                 this.lots = [this.getEmptyLot()];
           //                 this.currentPage = 1;
           //                 this.updatePagination();
           //             },
           //         );
           this.loadInitialData();
           const data = {
               pageNumber: 1,
               _pageSize: 10,
               searchWord: '', // optional (if API expects it)
           };
           this._inventoryService.getMaterialMasterPagination(data).subscribe(
               (response) => {
                   this.AuctionMaterialMasterData = response.DATA;
                   this.filteredMaterials = response.DATA;
               },
               (error) => {
                   console.error('Error fetching material data:', error);
               },
           );
   
           this._inventoryService.getVendorbyid(this.auctionId).subscribe(
               (response) => {
                   this.Vendoredataarray = response;
               },
               (error) => {
                   console.error('Error fetching material data:', error);
               },
           );
       }
   
       filteredMaterials: any[] = [];
       loadInitialData(): void {
           forkJoin({
               categories: this._inventoryService.getAllmaterialGroupList(),
               lineItems: this._inventoryService.getAuctionLineItemData(
                   this.auctionId,
               ),
           }).subscribe(
               ({ categories, lineItems }) => {
                   this.ListAllCategory = categories || [];
   
                   if (lineItems && lineItems.length > 0) {
                       this.lots = lineItems.reverse().map((lot) => {
                           const selectedCategory = this.ListAllCategory.find(
                               (c) =>
                                   String(c.MatlGroupCode).trim() ===
                                   String(lot.SelectCategory).trim(),
                           );
   
                           return {
                               ...lot,
                               DeliveryDate: lot.DeliveryDate
                                   ? this.datePipe.transform(
                                         lot.DeliveryDate,
                                         'yyyy-MM-dd',
                                     )
                                   : null,
   
                               MaterialText:
                                   lot.Material && lot.MaterialDescription
                                       ? `${lot.Material} - ${lot.MaterialDescription}`
                                       : lot.Material || '',
   
                               currency: lot.currency || lot.Currency || '',
   
                               CategoryText: selectedCategory
                                   ? `${selectedCategory.MatlGroupCode} - ${selectedCategory.MatlGroupDesc}`
                                   : lot.SelectCategory || '',
   
                               filteredMaterials: [],
                               filteredCurrencies: [...this.CurrencyMasterData],
                               filteredCategories: [...this.ListAllCategory],
                           };
                       });
                   } else {
                       this.lots = [this.getEmptyLot()];
                   }
   
                   this.currentPage = 1;
                   this.updatePagination();
                   this._changeDetectorRef.detectChanges();
               },
               (error) => {
                   console.error('Error loading initial data:', error);
                   this.ListAllCategory = [];
                   this.lots = [this.getEmptyLot()];
                   this.currentPage = 1;
                   this.updatePagination();
               },
           );
       }
       onMaterialSearch(value: string, index: number): void {
           const lot = this.displayedLots[index];
   
           // if (!value || value.trim().length < 1) {
           //     lot.filteredMaterials = [];
           //     return;
           // }
   
           const data = {
               pageNumber: 1,
               _pageSize: 10,
               searchWord: value.trim(),
           };
   
           this._inventoryService.getMaterialMasterPagination(data).subscribe(
               (response) => {
                   lot.filteredMaterials = response?.DATA || [];
                   this._changeDetectorRef.detectChanges();
               },
               (error) => {
                   console.error('Error fetching material data:', error);
                   lot.filteredMaterials = [];
               },
           );
       }
   
       selectMaterial(item: any, index: number): void {
           const lot = this.displayedLots[index];
           lot.LineNumber = item.Material_ID || '';
           lot.Material = item.MaterialNumber || '';
           lot.MaterialDescription = item.MaterialDescription || '';
           lot.MaterialText = `${item.MaterialNumber} - ${item.MaterialDescription}`;
           lot.filteredMaterials = [];
       }
   
       CurrencyMasterData = [
           { id: 'USD', text: 'USD' },
           { id: 'INR', text: 'INR' },
           { id: 'EURO', text: 'EURO' },
           { id: 'GBP', text: 'GBP' },
       ];
   
       onCurrencySearch(value: string, index: number): void {
           const lot = this.displayedLots[index];
           const search = (value || '').toLowerCase().trim();
   
           if (!search) {
               lot.filteredCurrencies = [...this.CurrencyMasterData];
               return;
           }
   
           lot.filteredCurrencies = this.CurrencyMasterData.filter(
               (item) =>
                   item.text.toLowerCase().includes(search) ||
                   item.id.toLowerCase().includes(search),
           );
       }
   
       selectCurrency(value: string, index: number): void {
           const lot = this.displayedLots[index];
           lot.Currency = value;
           lot.filteredCurrencies = [];
       }
   
       getAllVendorList(): void {
           this._inventoryService.getAllVendorList(this.auctionId).subscribe(
               (response: any[]) => {
                   this.AllVendorList = (response || [])
                       .map((item: any) => {
                           const isMatched = this.Vendoredataarray?.some(
                               (v: any) =>
                                   v.VendorNo === item.VendorNo &&
                                   v.VendorName?.trim().toLowerCase() ===
                                       item.VendorName?.trim().toLowerCase(),
                           );
   
                           return {
                               ...item,
                               selected: isMatched
                                   ? true
                                   : (item.selected ?? false),
                           };
                       })
                       .sort((a: any, b: any) => {
                           return (
                               (b.selected === true ? 1 : 0) -
                               (a.selected === true ? 1 : 0)
                           );
                       });
   
                   this.supplierCurrentPage = 1;
               },
               (error) => {
                   console.error('Error fetching vendor data:', error);
               },
           );
       }
   
       getAllUOM() {
           this._inventoryService.GetAllUOMList().subscribe(
               (response) => {
                   this.ListAllUOM = response || [];
                   this._changeDetectorRef.detectChanges();
               },
               (error) => {
                   console.error('Error fetching material data:', error);
                   this.ListAllUOM = [];
               },
           );
       }
   
       getAllmaterialGroup() {
           this._inventoryService.getAllmaterialGroupList().subscribe(
               (response) => {
                   this.ListAllCategory = response || [];
                   this._changeDetectorRef.detectChanges();
               },
               (error) => {
                   console.error('Error fetching material data:', error);
                   this.ListAllCategory = [];
               },
           );
       }
   
       onUOMSearch(value: string, index: number): void {
           const lot = this.displayedLots[index];
           const search = (value || '').toLowerCase().trim();
   
           if (!search) {
               lot.filteredUOMs = [...this.ListAllUOM];
               return;
           }
   
           lot.filteredUOMs = this.ListAllUOM.filter(
               (item) =>
                   (item.UOM_Code || '').toLowerCase().includes(search) ||
                   (item.UOM_Desc || '').toLowerCase().includes(search),
           );
       }
   
       selectUOM(value: string, index: number): void {
           const lot = this.displayedLots[index];
           lot.UOM = value;
           //  lot.UOMText = `${value.MaterialNumber} - ${value.MaterialDescription}`;
   
           lot.filteredUOMs = [];
       }
   
       onCategoryFocus(index: number): void {
           const lot = this.displayedLots[index];
           lot.filteredCategories = [...this.ListAllCategory];
       }
   
       onCategorySearch(value: string, index: number): void {
           const lot = this.displayedLots[index];
           const search = (value || '').toLowerCase().trim();
   
           if (!search) {
               lot.filteredCategories = [...this.ListAllCategory];
               return;
           }
   
           lot.filteredCategories = this.ListAllCategory.filter(
               (item) =>
                   (item.MatlGroupCode || '').toLowerCase().includes(search) ||
                   (item.MatlGroupDesc || '').toLowerCase().includes(search),
           );
       }
   
       selectCategory(item: any, index: number): void {
           const lot = this.displayedLots[index];
   
           // actual value (backend)
           lot.SelectCategory = item.MatlGroupCode || '';
   
           // display value (UI)
           lot.CategoryText = `${item.MatlGroupCode} - ${item.MatlGroupDesc}`;
   
           lot.filteredCategories = [];
       }
   
       formatTime(time: string): string {
           if (!time) return 'NA';
   
           const [hours, minutes] = time.split(':').map(Number);
   
           const date = new Date();
           date.setHours(hours, minutes);
   
           return new Intl.DateTimeFormat('en-IN', {
               hour: '2-digit',
               minute: '2-digit',
               hour12: true,
           }).format(date);
       }
       // -------------------------------------------------------
       // On Destroy
       // -------------------------------------------------------
       ngOnDestroy(): void {
           this._unsubscribeAll.next();
           this._unsubscribeAll.complete();
       }
   
       // -------------------------------------------------------
       // STEP NAVIGATION
       // -------------------------------------------------------
   
       goToStep(step: number): void {
           if (step >= 0 && step < this.course.totalSteps) {
               this.currentStep = step;
               this._scrollCurrentStepIntoView();
               this._changeDetectorRef.markForCheck();
           }
       }
   
       goToNextStep(): void {
           if (this.currentStep < this.course.totalSteps - 1) {
               this.currentStep++;
               this._scrollCurrentStepIntoView();
               this._changeDetectorRef.markForCheck();
           }
       }
   
       goToPreviousStep(): void {
           if (this.currentStep > 0) {
               this.currentStep--;
               this._scrollCurrentStepIntoView();
               this._changeDetectorRef.markForCheck();
           }
       }
   
       trackByFn(index: number, item: any): number {
           return item.order;
       }
   
       // -------------------------------------------------------
       // SCROLL ACTIVE STEP
       // -------------------------------------------------------
       private _scrollCurrentStepIntoView(): void {
           setTimeout(() => {
               const element =
                   this._document.getElementsByClassName('current-step')[0];
               if (element) {
                   element.scrollIntoView({
                       behavior: 'smooth',
                       block: 'start',
                   });
               }
           });
       }
   
       selectedAuction: string = ''; // ✅ default selected
   
       selectAuction(type: string): void {
           this.selectedAuction = type;
           this.rules.SelectAuctions = type;
           console.log(this.rules, 'this.selectedAuction');
       }
   
       displayedLots: LotItem[] = [];
   
       pageSize = 5;
       currentPage = 1;
       totalPages = 1;
       startRecord = 0;
       endRecord = 0;
   
       updatePagination(): void {
           this.totalPages = Math.ceil(this.lots.length / this.pageSize);
   
           if (this.totalPages === 0) {
               this.totalPages = 1;
           }
   
           if (this.currentPage > this.totalPages) {
               this.currentPage = this.totalPages;
           }
   
           const startIndex = (this.currentPage - 1) * this.pageSize;
           const endIndex = startIndex + this.pageSize;
   
           this.displayedLots = this.lots.slice(startIndex, endIndex);
   
           this.startRecord = this.lots.length === 0 ? 0 : startIndex + 1;
           this.endRecord = Math.min(endIndex, this.lots.length);
       }
   
       nextPage(): void {
           if (this.currentPage < this.totalPages) {
               this.currentPage++;
               this.updatePagination();
           }
       }
   
       previousPage(): void {
           if (this.currentPage > 1) {
               this.currentPage--;
               this.updatePagination();
           }
       }
   
       addLot(): void {
           this.lots.push({
               LineNumber: '',
               Material: '',
               MaterialDescription: '',
               TargetQuantity: null,
               BidStep: null,
               Currency: '',
               UOM: '',
               SelectCategory: '',
               StartPrice: null,
               QuatationTemplate: '',
               DeliveryDate: '',
               HsnCode: '',
           });
   
           this.totalPages = Math.ceil(this.lots.length / this.pageSize);
           this.currentPage = this.totalPages;
           this.updatePagination();
       }
   
       removeLot(indexOnPage: number): void {
           const actualIndex =
               (this.currentPage - 1) * this.pageSize + indexOnPage;
   
           if (this.lots.length > 1) {
               this.lots.splice(actualIndex, 1);
               this.updatePagination();
           }
       }
   
       currencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY'];
   
       filterCurrency(value: string, lot: any) {
           if (!value) {
               lot.filteredCurrencies = [...this.currencies];
               return;
           }
   
           lot.filteredCurrencies = this.currencies.filter((c) =>
               c.toLowerCase().includes(value.toLowerCase()),
           );
       }
   
       selectedTab: 'supplier' | 'upload' | 'invite' = 'supplier';
       supplierSearch = '';
   
       get filteredSuppliers(): any[] {
           const search = (this.supplierSearch || '').toLowerCase().trim();
   
           if (!search) {
               return this.AllVendorList;
           }
   
           return this.AllVendorList.filter(
               (supplier: any) =>
                   (supplier.VendorNo || '').toLowerCase().includes(search) ||
                   (supplier.VendorName || '').toLowerCase().includes(search) ||
                   (supplier.City || '').toLowerCase().includes(search),
           );
       }
   
       get paginatedSuppliers(): any[] {
           const start = (this.supplierCurrentPage - 1) * this.supplierPageSize;
           const end = start + this.supplierPageSize;
           return this.filteredSuppliers.slice(start, end);
       }
   
       get supplierTotalPages(): number {
           const total = Math.ceil(
               this.filteredSuppliers.length / this.supplierPageSize,
           );
           return total > 0 ? total : 1;
       }
   
       get supplierStartRecord(): number {
           if (this.filteredSuppliers.length === 0) {
               return 0;
           }
           return (this.supplierCurrentPage - 1) * this.supplierPageSize + 1;
       }
   
       get supplierEndRecord(): number {
           const end = this.supplierCurrentPage * this.supplierPageSize;
           return end > this.filteredSuppliers.length
               ? this.filteredSuppliers.length
               : end;
       }
   
       get selectedSuppliers(): any[] {
           return this.AllVendorList.filter((supplier: any) => supplier.selected);
       }
   
       selectTab(tab: 'supplier' | 'upload' | 'invite'): void {
           this.selectedTab = tab;
       }
   
       // toggleSupplier(supplier: any): void {
       //     supplier.selected = !supplier.selected;
       // }
   
       toggleSupplier(supplier: any) {
           if (supplier.selected) {
               // UNSELECT
               this.Vendoredataarray = this.Vendoredataarray.filter(
                   (v) => v.VendorNo !== supplier.VendorNo,
               );
               supplier.selected = false;
           } else {
               // SELECT
               const updatedData = {
                   VendorNo: supplier.VendorNo,
                   VendorName: supplier.VendorName,
                   Status: 1,
                   CreatedDate: new Date(),
                   CreatedByID: this.userData.Id,
                   UpdatedDate: new Date(),
                   UpdatedByID: this.userData.Id,
                   IsDeleted: false,
                   Client: '',
               };
   
               this.Vendoredataarray.push(updatedData);
               supplier.selected = true;
           }
   
           // Sort always
           this.AllVendorList.sort(
               (a: any, b: any) => (b.selected ? 1 : 0) - (a.selected ? 1 : 0),
           );
   
           console.log(this.Vendoredataarray, 'this.Vendoredataarray');
       }
   
       nextSupplierPage(): void {
           if (this.supplierCurrentPage < this.supplierTotalPages) {
               this.supplierCurrentPage++;
           }
       }
   
       previousSupplierPage(): void {
           if (this.supplierCurrentPage > 1) {
               this.supplierCurrentPage--;
           }
       }
   
       onSupplierSearchChange(): void {
           this.supplierCurrentPage = 1;
       }
   
       uploadedFileName = '';
       uploadedFiles: any[] = [];
   
       uploadPageSize = 5;
       uploadCurrentPage = 1;
   
       onSupplierFileChange(event: any): void {
           const file = event.target.files?.[0];
           if (!file) {
               return;
           }
   
           this.uploadedFileName = file.name;
   
           this.uploadedFiles.push({
               fileName: file.name,
               fileSize: (file.size / 1024).toFixed(2) + ' KB',
               uploadDate: new Date(),
               fileObject: file,
           });
   
           this.uploadCurrentPage = this.uploadTotalPages;
   
           event.target.value = '';
       }
   
       get paginatedFiles() {
           const start = (this.uploadCurrentPage - 1) * this.uploadPageSize;
           return this.uploadedFiles.slice(start, start + this.uploadPageSize);
       }
   
       get uploadTotalPages() {
           return Math.ceil(this.uploadedFiles.length / this.uploadPageSize) || 1;
       }
   
       removeFile(indexOnPage: number): void {
           const actualIndex =
               (this.uploadCurrentPage - 1) * this.uploadPageSize + indexOnPage;
           this.uploadedFiles.splice(actualIndex, 1);
   
           if (this.uploadCurrentPage > this.uploadTotalPages) {
               this.uploadCurrentPage = this.uploadTotalPages;
           }
       }
   
       nextUploadPage(): void {
           if (this.uploadCurrentPage < this.uploadTotalPages) {
               this.uploadCurrentPage++;
           }
       }
   
       previousUploadPage(): void {
           if (this.uploadCurrentPage > 1) {
               this.uploadCurrentPage--;
           }
       }
   
       downloadFile(file: any): void {
           if (!file?.fileObject) {
               return;
           }
   
           const url = window.URL.createObjectURL(file.fileObject);
           const a = document.createElement('a');
           a.href = url;
           a.download = file.fileName;
           a.click();
           window.URL.revokeObjectURL(url);
       }
   
       rules: AuctionRules = new AuctionRules();
   
       get averageSupplierRating(): string {
           const selected = this.selectedSuppliers || [];
   
           if (!selected.length) {
               return '0.0';
           }
   
           const total = selected.reduce((sum: number, supplier: any) => {
               return sum + Number(supplier.rating || 0);
           }, 0);
   
           return (total / selected.length).toFixed(1);
       }
   
       get participantCategory(): string {
           const selected = this.selectedSuppliers || [];
   
           if (!selected.length) {
               return 'NA';
           }
   
           return selected[0]?.Category || selected[0]?.City || 'General';
       }
   
       onTimeChange(value: string) {
           this.rules.AutoExtended = value ? true : false;
       }
   
       submitlineitemandheader(): void {
           console.log('this.Vendoredataarray:', this.Vendoredataarray);
           console.log(this.rules.StartDate, 'this.rules.StartDate');
           console.log(this.rules.EndDate, 'this.rules.EndDate');
           const formattedStartDate = moment(this.rules.StartDate).format(
               'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
           );
           const formattedEndDate = moment(this.rules.EndDate).format(
               'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
           );
   
           const currentDate = moment();
           const auctionStartDate = moment(this.rules.StartDate);
   
           //   if (auctionStartDate.isBefore(currentDate, "day")) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Start Date cannot be in the past. Please select a valid date.",
           //     );
           //     return;
           //   }
   
           //   if (
           //     this.dataArray === null ||
           //     this.dataArray === undefined ||
           //     this.dataArray.length === 0
           //   ) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Please Add Line Item.",
           //     );
           //     return;
           //   } else if (
           //     this.Vendoredataarray === null ||
           //     this.Vendoredataarray === undefined ||
           //     this.Vendoredataarray.length === 0
           //   ) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Please Assign a Vendor.",
           //     );
           //     return;
           //   }
           //   const updatedDataArray = this.dataArray.map((item) => ({
           //     ...item,
           //     TermsAndConditions: "",
           //   }));
   
           const saveDataObject = {
               actHeader: {
                   AuctionHeaderId: this.rules.AuctionHeaderId,
                   StartDate: formattedStartDate,
                   startTime: this.rules.startTime,
                   EndDate: formattedEndDate,
                   EndTime: this.rules.EndTime,
                   Description: this.rules.Description,
                   ShowLeadingBit: this.rules.ShowLeadingBit,
                   ShowRank: this.rules.ShowRank,
                   Note: this.rules.Note,
                   TermsAndConditions: this.rules.TermsAndConditions,
                   BuyerNote: this.rules.BuyerNote,
                   // TimeExtended: this.data.TimeExtended,
                   TimeExtended: this.rules.TimeExtended,
   
                   AutoExtended: this.rules.AutoExtended,
                   SelectAuctions: this.rules.SelectAuctions,
                   CreatedBy: '',
                   CreatedDate: new Date().toISOString(),
                   UpdatedBy: '',
                   Status: 'New',
                   UpdatedDate: new Date().toISOString(),
               },
               actItemsDetails: [...this.lots],
               actVendorItemsDetails: [...this.Vendoredataarray],
           };
           console.log('Save Data Object:', saveDataObject);
   
           if (this.rules.AuctionHeaderId) {
               this._inventoryService
                   .updateAuctionWithLineItem(saveDataObject)
                   .subscribe(
                       (data: any) => {
                           this._snackBar.open(
                               'Auction Update Successfully!!',
                               '',
                               {
                                   horizontalPosition: 'right',
                                   verticalPosition: 'top',
                                   duration: 3000,
                                   panelClass: ['success-snackbar'],
                               },
                           );
                             this.getAuctiondata();
           this.getAllVendorList();
           this.getAllUOM();
                           //   this.updatehandleApiResponse(data);
                       },
                       (error) => {
                           this._snackBar.open('Something went wrong', '', {
                               horizontalPosition: 'right',
                               verticalPosition: 'top',
                               duration: 3000,
                               panelClass: ['error-snackbar'],
                           });
                       },
                   );
           } else {
               this._inventoryService
                   .saveNewAuctionCreate(saveDataObject)
                   .subscribe(
                       (data: any) => {
                           this._snackBar.open(
                               'Auction Create Successfully!!',
                               '',
                               {
                                   horizontalPosition: 'right',
                                   verticalPosition: 'top',
                                   duration: 3000,
                                   panelClass: ['success-snackbar'],
                               },
                           );
                             this.getAuctiondata();
           this.getAllVendorList();
           this.getAllUOM();
                           //   this.updatehandleApiResponse(data);
                       },
                       (error) => {
                           this._snackBar.open('Something went wrong', '', {
                               horizontalPosition: 'right',
                               verticalPosition: 'top',
                               duration: 3000,
                               panelClass: ['error-snackbar'],
                           });
                       },
                   );
           }
       }
   
       PublishAuction(): void {
           console.log('this.Vendoredataarray:', this.Vendoredataarray);
           console.log(this.rules.StartDate, 'this.rules.StartDate');
           console.log(this.rules.EndDate, 'this.rules.EndDate');
           const formattedStartDate = moment(this.rules.StartDate).format(
               'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
           );
           const formattedEndDate = moment(this.rules.EndDate).format(
               'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
           );
   
           const currentDate = moment();
           const auctionStartDate = moment(this.rules.StartDate);
   
           //   if (auctionStartDate.isBefore(currentDate, "day")) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Start Date cannot be in the past. Please select a valid date.",
           //     );
           //     return;
           //   }
   
           //   if (
           //     this.dataArray === null ||
           //     this.dataArray === undefined ||
           //     this.dataArray.length === 0
           //   ) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Please Add Line Item.",
           //     );
           //     return;
           //   } else if (
           //     this.Vendoredataarray === null ||
           //     this.Vendoredataarray === undefined ||
           //     this.Vendoredataarray.length === 0
           //   ) {
           //     this.alertService.error(
           //       Language.ALERT.Title_Error,
           //       "Please Assign a Vendor.",
           //     );
           //     return;
           //   }
           //   const updatedDataArray = this.dataArray.map((item) => ({
           //     ...item,
           //     TermsAndConditions: "",
           //   }));
   
           const saveDataObject = {
               actHeader: {
                   AuctionHeaderId: this.rules.AuctionHeaderId,
                   StartDate: formattedStartDate,
                   startTime: this.rules.startTime,
                   EndDate: formattedEndDate,
                   EndTime: this.rules.EndTime,
                   Description: this.rules.Description,
                   ShowLeadingBit: this.rules.ShowLeadingBit,
                   ShowRank: this.rules.ShowRank,
                   Note: this.rules.Note,
                   TermsAndConditions: this.rules.TermsAndConditions,
                   BuyerNote: this.rules.BuyerNote,
                   // TimeExtended: this.data.TimeExtended,
                   TimeExtended: this.rules.TimeExtended,
   
                   AutoExtended: this.rules.AutoExtended,
                   SelectAuctions: this.rules.SelectAuctions,
                   CreatedBy: '',
                   CreatedDate: new Date().toISOString(),
                   UpdatedBy: '',
                   Status: 'Published',
                   UpdatedDate: new Date().toISOString(),
               },
               actItemsDetails: [...this.lots],
               actVendorItemsDetails: [...this.Vendoredataarray],
           };
           console.log('Save Data Object:', saveDataObject);
   
           if (this.rules.AuctionHeaderId) {
               this._inventoryService
                   .updateAuctionWithLineItem(saveDataObject)
                   .subscribe(
                       (data: any) => {
                           this._snackBar.open(
                               'Auction Update Successfully!!',
                               '',
                               {
                                   horizontalPosition: 'right',
                                   verticalPosition: 'top',
                                   duration: 3000,
                                   panelClass: ['success-snackbar'],
                               },
                           );
                           //   this.updatehandleApiResponse(data);
                       },
                       (error) => {
                           this._snackBar.open('Something went wrong', '', {
                               horizontalPosition: 'right',
                               verticalPosition: 'top',
                               duration: 3000,
                               panelClass: ['error-snackbar'],
                           });
                       },
                   );
           } else {
               this._inventoryService
                   .saveNewAuctionCreate(saveDataObject)
                   .subscribe(
                       (data: any) => {
                           this._snackBar.open(
                               'Auction Create Successfully!!',
                               '',
                               {
                                   horizontalPosition: 'right',
                                   verticalPosition: 'top',
                                   duration: 3000,
                                   panelClass: ['success-snackbar'],
                               },
                           );
                           //   this.updatehandleApiResponse(data);
                       },
                       (error) => {
                           this._snackBar.open('Something went wrong', '', {
                               horizontalPosition: 'right',
                               verticalPosition: 'top',
                               duration: 3000,
                               panelClass: ['error-snackbar'],
                           });
                       },
                   );
           }
       }
       showAlert = true;
   
       showSuccess() {
           this.showAlert = true;
   
           setTimeout(() => {
               this.showAlert = false;
           }, 3000); // 3 sec
       }
   
   
   auctionDuration :any
   auctionDurationUnit:any
   auctionDurationText :any
   calculateAuctionDuration(rules: any): void {
       this.auctionDuration = 0;
       this.auctionDurationUnit = 'Minutes';
       this.auctionDurationText = '0 Minutes';
   
       if (!rules?.StartDate || !rules?.startTime || !rules?.EndDate || !rules?.EndTime) {
           return;
       }
   
       const startDatePart = rules.StartDate;   // yyyy-MM-dd
       const endDatePart = rules.EndDate;       // yyyy-MM-dd
       const startTimePart = rules.startTime;   // HH:mm
       const endTimePart = rules.EndTime;       // HH:mm
   
       const startDateTime = new Date(`${startDatePart}T${startTimePart}:00`);
       const endDateTime = new Date(`${endDatePart}T${endTimePart}:00`);
   
       if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
           this.auctionDurationText = 'Invalid Duration';
           return;
       }
   
       const diffMs = endDateTime.getTime() - startDateTime.getTime();
   
       if (diffMs < 0) {
           this.auctionDurationText = 'Invalid Duration';
           return;
       }
   
       const totalMinutes = Math.floor(diffMs / (1000 * 60));
       const days = Math.floor(totalMinutes / (24 * 60));
       const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
       const minutes = totalMinutes % 60;
   
       if (days > 0) {
           this.auctionDuration = days;
           this.auctionDurationUnit = days === 1 ? 'Day' : 'Days';
       } else if (hours > 0) {
           this.auctionDuration = hours;
           this.auctionDurationUnit = hours === 1 ? 'Hour' : 'Hours';
       } else {
           this.auctionDuration = minutes;
           this.auctionDurationUnit = minutes === 1 ? 'Minute' : 'Minutes';
       }
   
       let text = '';
   
       if (days > 0) {
           text += `${days} ${days === 1 ? 'Day' : 'Days'} `;
       }
   
       if (hours > 0) {
           text += `${hours} ${hours === 1 ? 'Hour' : 'Hours'} `;
       }
   
       if (minutes > 0) {
           text += `${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
       }
   
       this.auctionDurationText = text.trim() || '0 Minutes';
   }
   }
   
   export class AuctionRules {
       AuctionHeaderId: number = 0;
       StartDate: string = '';
       startTime: string = '';
       EndDate: string = '';
       EndTime: string = '';
       TermsAndConditions: string = '';
       BuyerNote: string = '';
       TimeExtended: string = '';
       SelectAuctions: string = '';
       Description: string = '';
       AutoExtended: boolean = false;
       ShowRank: boolean = false;
       ShowLeadingBit: boolean = false;
       Note: string = '';
       showBidCount: boolean = false;
       // anonymousBidding: boolean = false;
       CreatedBy: string = '';
       UpdatedBy: string = '';
       Status: string = '';
       CreatedDate: string = '';
       UpdatedDate: string = '';
   }
   