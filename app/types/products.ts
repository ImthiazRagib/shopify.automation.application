/**
 * Product interface matching API response
 */
export interface Product {
  _id: string;
  title: string;
  description?: string;
  price?: number;
  compareAtPrice?: number;
  images?: Array<{
    url: string;
    altText?: string;
  }>;
  mainImage?: {
    url: string;
    id?: string;
  };

  status?: string;
  vendor?: string;
  productType?: string;
  tags?: string[];
  variants?: Array<{
    id: string;
    title: string;
    price: string;
    sku?: string;
  }>;
  published?: {
    createdAt: string;
    updatedAt: string;
  };
}

/**
 * API response structure for products list
 */
export interface ProductsResponse {
  data: {
    list: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Query parameters for fetching products
 */
export interface ProductsQueryParams {
  page?: number;
  limit?: number;
  sortOrder?: -1 | 1;
  sortBy?: string;
  expired?: boolean;
  search?: string;
  status?: string;
  storeId: string;
}

export type PublishProductPayload = {
  productIds: Array<string>;
  storeId: string;
} & Callbacks;
export type Callbacks = Partial<{
  successCallback: () => void;
  errorCallback: () => void;
}>;
