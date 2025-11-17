/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ActionList,
  Banner,
  BlockStack,
  Button,
  Card,
  DataTable,
  Icon,
  InlineStack,
  Page,
  Popover,
  Spinner,
  Text,
  TextField,
  Tooltip,
} from "@shopify/polaris";
import {
  ClipboardIcon,
  DeleteIcon,
  EditIcon,
  MenuVerticalIcon,
  SearchIcon,
  PackageIcon,
} from "@shopify/polaris-icons";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { ProtectedRoute } from "app/components/auth";
import Image from "app/components/Image";
import { ProductDetail } from "app/components/ProductDetail";
import { dummyProducts, tableStyles } from "app/data/products";
import { getProducts, updateProductNote } from "app/services/products.api";
import { truncateString } from "app/utils/helper";
import { useCallback, useEffect, useState } from "react";
import type { HeadersFunction } from "react-router";
import { useRouteError } from "react-router";
import moment from "moment";
import { PRODUCTS_QUICK_EDIT } from "app/api/ApiEndpoints";
import { PLATFORM_URL } from "app/utils/constants";

export default function Products() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<any>([]);
  const [products, setProducts] = useState<any>(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "published.createdAt",
    sortOrder: -1 as -1 | 1,
    // expired: true,
  });

  const [debouncedSearch, setDebouncedSearch] = useState<string>("");

  // State for managing note popovers and note values
  const [notePopovers, setNotePopovers] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [notes, setNotes] = useState<{ [key: string]: string }>({});
  const [noteSaving, setNoteSaving] = useState<{ [key: string]: boolean }>({});

  // State for managing action menu popovers
  const [actionMenuPopovers, setActionMenuPopovers] = useState<{
    [key: string]: boolean;
  }>({});

  const [selectedProduct, setSelectedProduct] = useState<
    (typeof dummyProducts)[0] | null
  >(null);

  // Toggle note popover
  const toggleNotePopover = useCallback((productId: string) => {
    setNotePopovers((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  }, []);

  // Handle note change
  const handleNoteChange = useCallback((productId: string, value: string) => {
    setNotes((prev) => ({
      ...prev,
      [productId]: value,
    }));
  }, []);

  // Handle note save
  const handleNoteSave = useCallback(
    async (productId: string) => {
      const noteValue = notes[productId] || "";

      setNoteSaving((prev) => ({ ...prev, [productId]: true }));
      setError(null);

      try {
        await updateProductNote(productId, noteValue);

        // Close the popover on success
        setNotePopovers((prev) => ({
          ...prev,
          [productId]: false,
        }));
      } catch (err: unknown) {
        console.error("Failed to save note:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to save note. Please try again.",
        );
      } finally {
        setNoteSaving((prev) => ({ ...prev, [productId]: false }));
      }
    },
    [notes],
  );

  // Toggle action menu popover
  const toggleActionMenu = useCallback((productId: string) => {
    setActionMenuPopovers((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  }, []);

  // Handle edit action
  const handleEdit = (product: any) => {
    window.open(
      `${PLATFORM_URL}${PRODUCTS_QUICK_EDIT}?productId=${product._id}`,
      "_blank",
      "noopener,noreferrer",
    );
    // setSelectedProduct(product);
    // // Close the menu
    // setActionMenuPopovers((prev) => ({
    //   ...prev,
    //   [product._id]: false,
    // }));
  };

  // Handle delete action
  const handleDelete = useCallback((productId: string) => {
    console.log("Delete product:", productId);
    // TODO: Implement delete functionality
    // Close the menu
    setActionMenuPopovers((prev) => ({
      ...prev,
      [productId]: false,
    }));
  }, []);

  // Helper function to render status badges
  const renderStatusBadge = useCallback((value: number, color: string) => {
    return (
      <span
        style={{ backgroundColor: color }}
        className="inline-flex items-center justify-center w-6 h-6 rounded-md text-sm font-medium"
      >
        {value}
      </span>
    );
  }, []);

  // Helper function to render ID with copy icon
  const renderIdWithCopy = useCallback((id: string, type: "buy" | "sell") => {
    if (!id) return null;
    const color = type === "buy" ? "text-blue-600" : "text-green-600";

    return (
      <div className="flex items-center gap-1">
        <span className={`text-xs ${color}`}>
          {type === "buy" ? "Buy: " : "Sell: "}
        </span>
        <span className={`text-xs ${color} font-medium`}>{id}</span>
      </div>
    );
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Fetch products when filters change
  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getProducts({
        ...filters,
        search: debouncedSearch || undefined,
      });
      setProducts(response);
    } catch (err: unknown) {
      console.error("Failed to fetch products:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products. Please try again.",
      );
      setProducts(null);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters.page, debouncedSearch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Initialize notes from API response
  useEffect(() => {
    if (products?.data?.list?.length) {
      const notesFromApi = products.data.list.reduce(
        (acc: { [key: string]: string }, product: any) => {
          acc[product._id] = product.note || "";
          return acc;
        },
        {},
      );
      setNotes(notesFromApi);
    }
  }, [products]);

  useEffect(() => {
    // Clear rows if no products data
    if (!products || !products.data || !products.data.list) {
      setRows([]);
      return;
    }

    // Clear rows if search returns no results
    if (products.data.list.length === 0) {
      setRows([]);
      return;
    }

    // Generate table rows from products data
    setRows(
      products.data.list.map((product: any) => [
        // Name with image and tooltip
        <div
          key={`name-${product._id}`}
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setSelectedProduct(product)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              setSelectedProduct(product);
            }
          }}
        >
          <Image src={product?.mainImage?.url} />
          <Tooltip
            content={product?.originalTitle || product?.title || ""}
            dismissOnMouseOut
          >
            <span className="text-sm cursor-pointer font-bold hover:underline">
              {truncateString(
                product?.originalTitle || product?.title || "",
                45,
              )}
            </span>
          </Tooltip>
        </div>,

        // Uploaded date with clipboard popover and menu icon
        <div
          key={`uploaded-${product._id}`}
          className="flex items-center gap-2"
        >
          <span className="text-sm">
            {moment(product.updatedAt).format("DD MMM YYYY") || "—"}
          </span>
        </div>,

        <div key={`note-${product._id}`} className="flex gap-1">
          <Popover
            active={notePopovers[product._id] || false}
            activator={
              <button
                onClick={() => toggleNotePopover(product._id)}
                className="cursor-pointer"
                type="button"
              >
                <Icon source={ClipboardIcon} />
              </button>
            }
            onClose={() => {
              // Only close when clicking outside
              setNotePopovers((prev) => ({
                ...prev,
                [product._id]: false,
              }));
            }}
            autofocusTarget="none"
            preventCloseOnChildOverlayClick
          >
            <div
              className="p-4 w-64"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <BlockStack gap="300">
                <Text as="h3" variant="headingSm" fontWeight="semibold">
                  Note
                </Text>
                <TextField
                  label=""
                  value={notes[product._id] || ""}
                  onChange={(value) => handleNoteChange(product._id, value)}
                  multiline={3}
                  autoComplete="off"
                  disabled={noteSaving[product._id]}
                />
                <Button
                  onClick={() => handleNoteSave(product._id)}
                  loading={noteSaving[product._id]}
                  disabled={noteSaving[product._id]}
                >
                  Save
                </Button>
              </BlockStack>
            </div>
          </Popover>

          <Popover
            active={actionMenuPopovers[product._id] || false}
            activator={
              <button
                onClick={() => toggleActionMenu(product._id)}
                className="cursor-pointer"
                type="button"
              >
                <Icon source={MenuVerticalIcon} />
              </button>
            }
            onClose={() => {
              setActionMenuPopovers((prev) => ({
                ...prev,
                [product._id]: false,
              }));
            }}
            autofocusTarget="none"
          >
            <ActionList
              items={[
                {
                  content: "Edit",
                  icon: EditIcon,
                  onAction: () => handleEdit(product),
                },
                {
                  content: "Delete",
                  icon: DeleteIcon,
                  destructive: true,
                  onAction: () => handleDelete(product._id),
                },
              ]}
            />
          </Popover>
        </div>,
        // Available
        <div
          key={`available-${product._id}`}
          className="flex items-center justify-center"
        >
          {renderStatusBadge(product?.productCount?.available || 0, "#b4fed2")}
        </div>,

        // On Hold
        <div
          key={`onhold-${product._id}`}
          className="flex items-center justify-center"
        >
          {renderStatusBadge(product?.productCount?.onHold || 0, "#ffd79d")}
        </div>,

        // Out of Stock
        <div
          key={`outofstock-${product._id}`}
          className="flex items-center justify-center"
        >
          {renderStatusBadge(product?.productCount?.outOfStock || 0, "#ffc2cc")}
        </div>,

        // Total Variations
        <span
          key={`variations-${product._id}`}
          className="text-sm flex items-center justify-center"
        >
          {product?.totalVariants || 0}
        </span>,

        // Price (Buy/Sell)
        <BlockStack key={`price-${product._id}`} gap="100">
          <Text as="span" variant="bodySm">
            Buy: €{product?.buyMinPrice || 0} - €{product?.buyMaxPrice || 0}
          </Text>
          <Text as="span" variant="bodySm">
            Sell: €{product?.sellMinPrice || 0} - €{product?.sellMAXPrice || 0}
          </Text>
        </BlockStack>,

        // Profit
        <span
          key={`profit-${product._id}`}
          className="text-sm flex items-center justify-center"
        >
          €{product?.minProfit || "—"} - €{product?.maxProfit || "—"}
        </span>,

        // Item ID (Buy/Sell)
        <BlockStack key={`itemid-${product._id}`} gap="100">
          {renderIdWithCopy(product?.productItemId, "buy")}
          {renderIdWithCopy(product?.published?.itemId, "sell")}
        </BlockStack>,

        // Sold
        <span
          key={`sold-${product._id}`}
          className="text-sm flex items-center justify-center"
        >
          {product?.published?.quantity?.sold || 0}
        </span>,

        // Days Without Sale
        <span
          key={`nosale-${product._id}`}
          className="text-sm flex items-center justify-center"
        >
          {product?.daysWithoutSale || 0}
        </span>,

        // ASIN
        <span
          key={`asin-${product._id}`}
          className="text-sm flex items-center justify-center"
        >
          {product?.asin || "—"}
        </span>,

        // Tags
        <div
          key={`tags-${product._id}`}
          className="flex gap-1 items-center justify-center"
        >
          {product?.details?.tags?.[0] && (
            <span className="px-2 py-1 text-xs bg-primary/40 rounded-md">
              {product.details.tags[0]}
            </span>
          )}
          {product?.details?.tags && product.details.tags.length > 1 && (
            <Tooltip
              content={
                <div className="flex flex-col gap-1">
                  {product.details.tags
                    .slice(1)
                    .map((tag: string, index: number) => (
                      <div key={index}>{tag}</div>
                    ))}
                </div>
              }
              dismissOnMouseOut
            >
              <span className="px-2 py-1 text-xs bg-primary/40 rounded-md cursor-pointer">
                {`+${product.details.tags.length - 1}`}
              </span>
            </Tooltip>
          )}
        </div>,
      ]),
    );
  }, [
    products,
    actionMenuPopovers,
    handleDelete,
    handleNoteChange,
    handleNoteSave,
    notePopovers,
    notes,
    noteSaving,
    renderIdWithCopy,
    renderStatusBadge,
    toggleActionMenu,
    toggleNotePopover,
  ]);

  // Handlers
  const handleSearchChange = (value: string) => {
    setFilters((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handlePageChange = (direction: "previous" | "next") => {
    setFilters((prev) => ({
      ...prev,
      page: direction === "next" ? prev.page + 1 : prev.page - 1,
    }));
  };

  // If a product is selected, show the detail view
  if (selectedProduct) {
    return (
      <ProtectedRoute>
        <Page fullWidth>
          <ProductDetail
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
          />
        </Page>
      </ProtectedRoute>
    );
  }

  // Otherwise, show the products table
  return (
    <ProtectedRoute>
      <style dangerouslySetInnerHTML={{ __html: tableStyles }} />
      <Page fullWidth>
        <div className="flex flex-col gap-5">
          {/* Header */}
          <InlineStack align="space-between" blockAlign="center">
            {products?.data?.list && (
              <Text as="h1" variant="headingLg">
                Products ({products?.data?.list?.length})
              </Text>
            )}
          </InlineStack>

          <div className="max-w-2xs">
            <TextField
              label=""
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Search products..."
              prefix={<Icon source={SearchIcon} />}
              clearButton
              onClearButtonClick={() => handleSearchChange("")}
              autoComplete="off"
              size="medium"
            />
          </div>

          {/* Error Message */}
          {error && (
            <Banner tone="critical" onDismiss={() => setError(null)}>
              <p>{error}</p>
            </Banner>
          )}

          {/* Table */}

          {!isLoading ? (
            rows.length > 0 ? (
              <DataTable
                columnContentTypes={[
                  "text", // Name
                  "text", // Uploaded
                  "text", // Uploaded
                  "numeric", // Available
                  "numeric", // On Hold
                  "numeric", // Out of Stock
                  "numeric", // Total Variations
                  "text", // Price
                  "text", // Profit
                  "text", // Item ID
                  "numeric", // Sold
                  "numeric", // Days Without Sale
                  "text", // ASIN
                  "text", // Tags
                ]}
                headings={[
                  "Name",
                  "Uploaded",
                  "Actions",
                  "Available",
                  "On Hold",
                  "Out of Stock",
                  "Total Variations",
                  "Price",
                  "Profit",
                  "Item ID",
                  "Sold",
                  "Days Without Sale",
                  "ASIN",
                  "Tags",
                ]}
                rows={rows}
                hoverable
                fixedFirstColumns={3}
                pagination={{
                  hasNext:
                    products?.data?.totalPages > filters.page ? true : false,
                  onNext: () => {
                    handlePageChange("next");
                  },
                  onPrevious: () => {
                    handlePageChange("previous");
                  },
                }}
              />
            ) : (
              <Card>
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-gray-100">
                    <Icon source={PackageIcon} tone="subdued" />
                  </div>
                  <BlockStack gap="200" inlineAlign="center">
                    <Text as="h2" variant="headingMd" fontWeight="semibold">
                      No products found
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      {filters.search
                        ? `No products match your search "${filters.search}"`
                        : "Get started by adding your first product"}
                    </Text>
                  </BlockStack>
                </div>
              </Card>
            )
          ) : (
            <div className="flex w-full justify-center items-center py-16">
              <Spinner size="large" />
            </div>
          )}
        </div>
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
