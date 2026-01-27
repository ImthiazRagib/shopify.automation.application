import { Error } from "@shopify/polaris";
import {
  PRODUCTS,
  PRODUCTS_NOTES,
  PRODUCTS_DRAFTS,
  TAGS,
  PRODUCTS_MAIN_IMAGE,
  CATEGORIES,
  BUSINESS_POLICIES,
  UPDATE_PRODUCT_DETAILS,
  PRODUCT_OPTIMIZATION,
  PUBLISHED_PRODUCT,
} from "app/api/ApiEndpoints";
import {
  ProductsQueryParams,
  ProductsResponse,
  PublishProductPayload,
} from "app/types/products";
import apiClient from "app/utils/apiClient";
import { handleApiSuccess, showSuccess } from "app/utils/toast";

export const getProducts = async (
  params: ProductsQueryParams = {},
): Promise<ProductsResponse> => {
  try {
    const response = await apiClient.post<ProductsResponse>(
      PRODUCTS,
      {},
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch products:", error);
    throw error;
  }
};

/**
 * Update product note
 */
export const updateProductNote = async (
  productId: string,
  note: string,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClient.put(`${PRODUCTS_NOTES}/${productId}`, {
      note,
    });
    handleApiSuccess(response.data, "Product note updated successfully!");
    return response.data;
  } catch (error) {
    console.error("Failed to update product note:", error);
    throw error;
  }
};

/**
 * Get draft products with pagination
 */
export const getDraftProducts = async (
  params: ProductsQueryParams = {},
): Promise<ProductsResponse> => {
  try {
    const response = await apiClient.get<ProductsResponse>(PRODUCTS_DRAFTS, {
      params: {
        ...params,
        status: "draft",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch draft products:", error);
    throw error;
  }
};

/**
 * Get tags with pagination and search
 */
export interface TagsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface TagsResponse {
  success: boolean;
  data: {
    list: string[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

export const getTags = async (
  params: TagsQueryParams = {},
): Promise<TagsResponse> => {
  try {
    const response = await apiClient.get<TagsResponse>(TAGS, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        search: params.search || "",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch tags:", error);
    throw error;
  }
};

/**
 * Get categories with pagination and search
 */
export interface CategoriesQueryParams {
  page?: number;
  limit?: number;
  region?: string;
  search?: string;
}

export interface Category {
  _id: string;
  categoryName: string;
  categoryId?: string;
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

export const getCategories = async (
  params: CategoriesQueryParams = {},
): Promise<CategoriesResponse> => {
  try {
    const response = await apiClient.get<CategoriesResponse>(CATEGORIES, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        region: params.region || "IT",
        search: params.search || "",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    throw error;
  }
};

/**
 * Set product main image
 */
export const setProductMainImage = async (
  imageId: string,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClient.put(`${PRODUCTS_MAIN_IMAGE}/${imageId}`);
    handleApiSuccess(response.data, "Main image set successfully!");
    return response.data;
  } catch (error) {
    console.error("Failed to set main image:", error);
    throw error;
  }
};

/**
 * Update product details
 */
export interface UpdateProductDetailsPayload {
  monitoring: Array<{
    name: string;
    active: boolean;
  }>;
  title: string;
  categoryId: string | null;
  details: {
    description: {
      content: string;
    };
    tags: string[];
    specification: Array<{
      name: string;
      value: string;
      required: boolean;
      _id: string;
    }>;
  };
  dynamicPolicies: boolean;
  businessPolicies: {
    shippingMethod: string | null;
    returnPolicy: string | null;
    paymentPolicy: string | null;
    shippingPolicy: string | null;
  };
  images: Array<{
    _id: string;
    selected: boolean;
  }>;
  isPublish: boolean;
  updateType: string;
  regionCity: string;
  variants: {
    included: string[];
    excluded: string[];
  };
  pricingSettingStrategyId: string | null;
  productPublishedId: string;
}

export interface UpdateProductDetailsResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export const updateProductDetails = async (
  productId: string,
  payload: UpdateProductDetailsPayload,
): Promise<UpdateProductDetailsResponse> => {
  try {
    const response = await apiClient.put(
      `${UPDATE_PRODUCT_DETAILS}/${productId}`,
      payload,
    );
    handleApiSuccess(response.data, "Product details updated successfully!");
    return response.data;
  } catch (error) {
    console.error("Failed to update product details:", error);
    throw error;
  }
};

/**
 * Business Policies Types
 */
export interface PaymentPolicy {
  name: string;
  paymentPolicyId: number;
  description: string;
  marketplaceId: string;
  immediatePay: boolean;
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReturnPolicy {
  name: string;
  returnPolicyId: number;
  marketplaceId: string;
  returnsAccepted: boolean;
  returnPeriod: {
    value: number;
    unit: string;
  };
  returnShippingCostPayer: string;
  internationalOverride?: {
    returnsAccepted: boolean;
    returnPeriod: {
      value: number;
      unit: string;
    };
    returnShippingCostPayer: string;
  };
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingPolicy {
  name: string;
  fulfillmentPolicyId: number;
  description: string;
  marketplaceId: string;
  globalShipping: boolean;
  pickupDropOff: boolean;
  localPickup: boolean;
  freighShipping: boolean;
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingMethod {
  label: string;
  value: string;
}

export interface BusinessPoliciesResponse {
  PAYMENT_POLICIES: PaymentPolicy[];
  RETURN_POLICIES: ReturnPolicy[];
  SHIPPING_POLICIES: ShippingPolicy[];
  SHIPPING_METHODS: ShippingMethod[];
}

/**
 * Get business policies (payment, return, shipping)
 */
export const getBusinessPolicies = async (
  storeId: string,
): Promise<BusinessPoliciesResponse> => {
  try {
    const response = await apiClient.get<BusinessPoliciesResponse>(
      `${BUSINESS_POLICIES}/${storeId}`,
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch business policies:", error);
    throw error;
  }
};

/**
 * Optimize product title using AI
 */
export interface OptimizeProductTitleResponse {
  status: boolean;
  data?: {
    title: string;
  };
  message?: string;
}

export const optimizeProductTitle = async (
  title: string,
): Promise<OptimizeProductTitleResponse> => {
  try {
    const encodedTitle = encodeURIComponent(title);
    const response = await apiClient.get<OptimizeProductTitleResponse>(
      `${PRODUCT_OPTIMIZATION}/${encodedTitle}`,
    );

    if (response.data.status) {
      showSuccess("Product title optimized successfully!");
    }

    return response.data;
  } catch (error) {
    console.error("Failed to optimize product title:", error);
    throw error;
  }
};

export const publishProductFunc = async ({
  productIds,
  storeId,
  successCallback,
}: PublishProductPayload) => {
  try {
    const response = await apiClient.post(`${PUBLISHED_PRODUCT}/${storeId}`, {
      products: productIds,
    });
    successCallback?.();
    showSuccess(response?.data?.message || "Products published successfully!");
    return response.data;
  } catch (error) {
    console.error("Failed to publish products:", error);
    throw error;
  }
};
