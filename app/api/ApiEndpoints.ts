import { BACKEND_BASE_URL } from "app/utils/constants";

export const DASHBOARD = "/dashboard";

// Product endpoints
export const PRODUCTS = "/product/published";
export const PRODUCTS_NOTES = "/product/note";
export const PRODUCTS_QUICK_EDIT = "/products/quick-edit";
export const PRODUCTS_DRAFTS = "/product/store";
export const UPDATE_PRODUCT_DETAILS = "/product/draft";
export const PRODUCT_OPTIMIZATION = "/product/optimization";

export const PRODUCTS_MAIN_IMAGE = "/product/user/main/image";
export const BUSINESS_POLICIES = "/store/business/policies";

// Utils endpoints
export const TAGS = "/utils/tags";
export const CATEGORIES = "/utils/categories";

// verify store
export const VERIFY_STORE = `${BACKEND_BASE_URL}/platform/shopify/shopify-store/detail`;
