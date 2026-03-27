import { environment } from 'environments/environment';

export const ApiConstants = {
    // login
    GENRATE_TOKEN: `${environment.ApiUrl}/Profiles/sendMFATokenMailToUser`,
    GENRATE_TOKEN_NEW: `${environment.ApiUrl}/Profiles/sendMFATokenMailToUserNew`,
    LOGIN_ADMIN: `${environment.ApiUrl}api//Profiles/Login`,
    LOGIN_ADMIN_NEW: `${environment.ApiUrl}/Profiles/NewLogin`,
    GET_INVOICE_HEADER_DATA: `${environment.ApiUrl}InvoiceHeaderDatas/GetUnverifiedInvoiceData`,
    CHANGE_PASSWORD: `${environment.ApiUrl}ProfileChangePSW`,
    UserLogout: `${environment.ApiUrl}Profiles/Logout`,
    Auction_Header_By_Vendor_login: `${environment.ApiUrl}Api/Auction_Header/GetAuction_Header_ByVendorNo`,
    DELETE_Auction_DATA: `${environment.ApiUrl}api/Auction_Header`,
    AUCTION_LINE_ITEM_ID: `${environment.ApiUrl}Api/AuctionLineItems/GetLineItemDataBy_HeaderID`,
    AUCTION_Header_ID: `${environment.ApiUrl}Api/Auction_Header`,
     MATERIAL_PAGINATION_MASTER: `${environment.ApiUrl}api/MasterMgmt/MaterialMasterPage`,
     VENDOR_MASTER_HEAD_LIST: `${environment.ApiUrl}api/VendorMaster/VendorMasterHeadList`,
     GetAllUOMList: `${environment.ApiUrl}api/MasterDataList/M_UOMBase`,
     VENDOR_BY_BY_DATA: `${environment.ApiUrl}Api/AuctionLineItems/GetMapVendorDataBy_HeaderID`,
     UPDATEAUCTIONWITHLINEITEM: `${environment.ApiUrl}api/Auction_Header/PutActionHeaderWithLineItem`,
       AUCTION_HEADER_CREATE_ADDLINEITEM:`${environment.ApiUrl}api/Auction_Header/PostActionHeaderWithLineItem`,
       GetAllCategoryList:`${environment.ApiUrl}api/MasterDataList/M_MaterialGroup`,
};
