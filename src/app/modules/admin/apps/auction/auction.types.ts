export interface InventoryProduct
{
    id: string;
    category?: string;
    name: string;
    description?: string;
    tags?: string[];
    sku?: string | null;
    barcode?: string | null;
    brand?: string | null;
    vendor: string | null;
    stock: number;
    reserved: number;
    cost: number;
    basePrice: number;
    taxPercent: number;
    price: number;
    weight: number;
    thumbnail: string;
    images: string[];
    active: boolean;
}

export interface InventoryPagination
{
    length: number;
    size: number;
    page: number;
    lastPage: number;
    startIndex: number;
    endIndex: number;
}

export interface InventoryCategory
{
    id: string;
    parentId: string;
    name: string;
    slug: string;
}

export interface InventoryBrand
{
    id: string;
    name: string;
    slug: string;
}

export interface InventoryTag
{
    id?: string;
    title?: string;
}

export interface InventoryVendor
{
    id: string;
    name: string;
    slug: string;
}

export interface SetupPagination {
    totalCount: any;
    pageSize: any;
    currentPage: any;
    totalPages: any;
    previousPage: any;
    nextPage: any
}

export class Studio {
  ID: number;
    InvoiceId: number;
    RecipientName: string;
    InvoiceRef: any;
    TotalInvoiceValue: string;
    TotalTax: any;
    InvoiceDate: string;
    Due_date: string;
    PONumber: number;
    PoId: string;
    FileName: any;
    Currency: any;
    Source: any;
    CreatedDate: any;
    Status: any;
    InvoiceStatus: any;
    UploadedDateTime: any;
    UpdatedBy: any;
    UploadedBy: any;
    UploadedTime: any;
    ProcesingDocumentCategory:any
    ProcesingDocumentType:any
    Section:any
    MaterialDocumentNo:any
    GRNDate:any
    Vendor_Code:any
    IsApproval1By:any
    ShortQtyMsg:any
    ApprovalRemark:any
    PostedInvoiceNo:any
    AccountingDocNo:any
}