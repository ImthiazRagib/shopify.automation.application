/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import {
  Page,
  Card,
  Button,
  InlineStack,
  Badge,
  BlockStack,
  Pagination,
  Select,
  Text,
  Spinner,
  Banner,
  Icon,
} from "@shopify/polaris";
import { PlusCircleIcon, PackageIcon } from "@shopify/polaris-icons";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { DraftProductRow } from "../components/DraftProductRow";
import { ProtectedRoute } from "app/components/auth/ProtectedRoute";
import type { HeadersFunction } from "react-router";
import { useRouteError } from "react-router";
import { getDraftProducts } from "app/services/products.api";
import type { ProductsResponse } from "app/types/products";
import { useStore } from "app/context/StoreContext";

export default function DraftsPage() {
  const { storeId } = useStore();
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [productsData, setProductsData] = useState<ProductsResponse | null>(
    null,
  );

  const draftProducts = productsData?.data?.list || [];
  const totalProducts = productsData?.data?.total || 0;
  const totalPages = productsData?.data?.totalPages || 1;

  // Load draft products from API
  const loadDraftProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getDraftProducts({
        page: currentPage,
        limit: parseInt(itemsPerPage),
        storeId: storeId!,
      });
      setProductsData(response);
    } catch (err: unknown) {
      console.error("Failed to fetch draft products:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load draft products. Please try again.",
      );
      setProductsData(null);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, itemsPerPage, storeId]);

  // Load products when page or limit changes
  useEffect(() => {
    loadDraftProducts();
  }, [loadDraftProducts]);

  const handleSelectProduct = (productId: string) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter((id) => id !== productId));
    } else {
      setSelectedProducts([...selectedProducts, productId]);
    }
  };

  const handlePageChange = (direction: "previous" | "next") => {
    if (direction === "next" && currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    } else if (direction === "previous" && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(value);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  return (
    <ProtectedRoute>
      <Page title="Drafts" fullWidth>
        <BlockStack gap="400">
          {/* Filter Section */}
          {/* <Card>
            <InlineStack align="space-between" blockAlign="center">
              <InlineStack gap="300" blockAlign="center">
                <Badge tone="info">Drafts</Badge>
                <Text as="span" variant="bodyMd" fontWeight="semibold">
                  {totalProducts}
                </Text>
              </InlineStack>
              <Button icon={PlusCircleIcon} variant="plain">
                Add filter
              </Button>
            </InlineStack>
          </Card> */}

          {/* Error Message */}
          {error && (
            <Banner tone="critical" onDismiss={() => setError(null)}>
              <p>{error}</p>
            </Banner>
          )}

          {/* Loading State */}

          {/* Products List */}

          <Card padding="0">
            {isLoading ? (
              <Card>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "48px",
                  }}
                >
                  <BlockStack gap="200" inlineAlign="center">
                    <Spinner size="large" />
                    <Text as="p" variant="bodyMd" tone="subdued">
                      Loading draft products...
                    </Text>
                  </BlockStack>
                </div>
              </Card>
            ) :
              draftProducts.length > 0 ? (
                draftProducts.map((product: any) => (
                  <DraftProductRow
                    key={product._id}
                    product={product}
                    selected={selectedProducts.includes(product._id)}
                    onSelect={handleSelectProduct}
                    loadDraftProducts={loadDraftProducts}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-gray-100">
                    <Icon source={PackageIcon} tone="subdued" />
                  </div>
                  <BlockStack gap="200" inlineAlign="center">
                    <Text as="h2" variant="headingMd" fontWeight="semibold">
                      No draft products found
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      There are no draft products available at the moment
                    </Text>
                  </BlockStack>
                </div>
              )}
          </Card>

          {/* Pagination */}
          {!isLoading && draftProducts.length > 0 && (
            <Card>
              <InlineStack align="space-between" blockAlign="center">
                {/* Page Navigation */}
                <Pagination
                  hasPrevious={currentPage > 1}
                  onPrevious={() => handlePageChange("previous")}
                  hasNext={currentPage < totalPages}
                  onNext={() => handlePageChange("next")}
                  label={
                    <InlineStack gap="200">
                      <Text as="span" variant="bodySm">
                        Page {currentPage} of {totalPages}
                      </Text>
                    </InlineStack>
                  }
                />

                {/* Items Per Page & Total Count */}
                <InlineStack gap="300" blockAlign="center">
                  <Text as="span" variant="bodySm">
                    Show
                  </Text>
                  <div style={{ width: "80px" }}>
                    <Select
                      label=""
                      labelInline
                      options={[
                        { label: "10", value: "10" },
                        { label: "20", value: "20" },
                        { label: "50", value: "50" },
                      ]}
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                    />
                  </div>
                  <Text as="span" variant="bodySm">
                    Out of {totalProducts}
                  </Text>
                </InlineStack>
              </InlineStack>
            </Card>
          )}
        </BlockStack>
      </Page>
    </ProtectedRoute>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
