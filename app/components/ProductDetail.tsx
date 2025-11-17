/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ActionList,
  Badge,
  BlockStack,
  Button,
  Card,
  Icon,
  InlineStack,
  Popover,
  Spinner,
  Text,
} from "@shopify/polaris";
import {
  ArrowLeftIcon,
  DeleteIcon,
  EditIcon,
  ExternalIcon,
  MenuVerticalIcon,
} from "@shopify/polaris-icons";
import { useState, useMemo } from "react";
import { Formik, FormikHelpers } from "formik";
import Image from "./Image";
import Tabs from "./Tabs";
import { DescriptionTab } from "./tabs/DescriptionTab";
import { ImagesTab } from "./tabs/ImagesTab";
import { ItemSpecificationsTab } from "./tabs/ItemSpecificationsTab";
import { ProductTab } from "./tabs/ProductTab";
import { VariantsTab } from "./tabs/VariantsTab";
import { PRODUCTS_QUICK_EDIT } from "app/api/ApiEndpoints";
import { PLATFORM_URL } from "app/utils/constants";
import {
  productDetailsSchema,
  ProductDetailsFormValues,
} from "app/validations/product/schema";
import { updateProductDetails } from "app/services/products.api";

interface ProductDetailProps {
  product: any; // Using any to handle full API response with all nested properties
  onBack: () => void;
}

export function ProductDetail({ product, onBack }: ProductDetailProps) {
  const [activeTab, setActiveTab] = useState("product");
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEdit = (product: any) => {
    window.open(
      `${PLATFORM_URL}${PRODUCTS_QUICK_EDIT}?productId=${product._id}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleDelete = () => {
    // TODO: Implement delete functionality
    setActionMenuOpen(false);
  };

  // Helper function to check dropdown data (similar to reference)
  const checkPolicies = (list: any[], item?: string) => {
    if (!list || list.length === 0) return null;

    if (list[0]?.name) {
      const res = list.find((dt: any) => dt._id === item);
      if (res) return { label: res?.name, value: res?._id };
      return { label: list[0]?.name, value: list[0]?._id };
    }

    if (list[0]?.label) {
      const res = list.find((dt: any) => dt.value === item);
      if (res) return { label: res?.label, value: res?.value };
      return { label: list[0]?.label, value: list[0]?.value };
    }

    return null;
  };

  // Initialize form values from product data (matching reference pattern)
  // Use useMemo to prevent recreating initialValues on every render
  const initialValues: ProductDetailsFormValues = useMemo(
    () => ({
      title: product.title,
      tags: product?.details?.tags || product?.tags || [],
      category: product.category
        ? {
            label: product.category.categoryName || product.category.name,
            value: product.category._id,
          }
        : null,
      shippingMethod: checkPolicies([], product.businessPolicy?.shippingMethod),
      paymentPolicy: checkPolicies([], product.businessPolicy?.paymentPolicy),
      shippingPolicy: checkPolicies([], product.businessPolicy?.shippingPolicy),
      returnPolicy: checkPolicies([], product.businessPolicy?.returnPolicy),
      pricingStrategy: product.pricingSettingStrategyId
        ? {
            label: "Default Pricing Strategy",
            value: product.pricingSettingStrategyId,
          }
        : null,
      countryLocation: product.region
        ? { label: product.region.name, value: product.region._id }
        : null,
      defaultCity: product.regionCity || "",
      brand:
        product?.details?.specification?.find(
          (spec: any) => spec.name === "Marchio" || spec.name === "Brand",
        )?.value ||
        product.brand ||
        "",
      useDynamicPolicies: product.dynamicPolicies || false,
      stockMonitoring:
        product.monitoring?.includes("STOCK_MONITORING") || false,
      priceMonitoring:
        product.monitoring?.includes("PRICE_MONITORING") || false,
      autoOrder: product.monitoring?.includes("AUTO_ORDER") || false,
      autoRelist: product.monitoring?.includes("AUTO_RELIST") || false,
      descriptionText: product?.details?.description?.content || "",
      template: product?.details?.description?.templateId
        ? { label: "Template", value: product.details.description.templateId }
        : null,
      itemSpecifications:
        product?.details?.specification?.map((spec: any, index: number) => ({
          id: spec._id || `spec${index + 1}`,
          key: spec.name,
          value: spec.value,
        })) || [],
      images:
        product.images?.map((img: any) => ({
          _id: img._id,
          selected: img.selected || false,
        })) || [],
      variants:
        product.variants?.map((variant: any) => ({
          _id: variant._id,
          selected: variant.selected || false,
        })) || [],
    }),
    [product],
  );

  const handleSubmit = async (
    values: ProductDetailsFormValues,
    { setSubmitting }: FormikHelpers<ProductDetailsFormValues>,
  ) => {
    try {
      setIsSubmitting(true);

      // Validate title length
      if (values.title.length >= 80) {
        console.error("Title must be less than 80 characters");
        setIsSubmitting(false);
        setSubmitting(false);
        return;
      }

      // Build monitoring array with name and active properties
      const monitoring = [
        {
          name: "STOCK_MONITORING",
          active: values.stockMonitoring || false,
        },
        {
          name: "PRICE_MONITORING",
          active: values.priceMonitoring || false,
        },
        {
          name: "AUTO_ORDER",
          active: values.autoOrder || false,
        },
        {
          name: "AUTO_RELIST",
          active: values.autoRelist || false,
        },
      ];

      // Build the payload for API (matching exact structure)
      const selectedTags = (values.tags || []).filter((tag): tag is string =>
        Boolean(tag),
      );

      console.log("🏷️ Selected tags before payload:", selectedTags);

      const payload = {
        monitoring,
        title: values.title,
        categoryId: values.category?.value || null,
        details: {
          description: {
            content: values.descriptionText || "",
          },
          tags: selectedTags,
          specification: (values.itemSpecifications || [])
            .filter((spec) => spec.value.length <= 65)
            .map((spec) => ({
              name: spec.key,
              value: spec.value,
              required: false,
              _id: spec.id || "",
            })),
        },
        dynamicPolicies: values.useDynamicPolicies || false,
        businessPolicies: {
          shippingMethod: values.shippingMethod?.value ?? null,
          returnPolicy: values.returnPolicy?.value ?? null,
          paymentPolicy: values.paymentPolicy?.value ?? null,
          shippingPolicy: values.shippingPolicy?.value ?? null,
        },
        images: (values.images || []).map((img) => ({
          _id: img._id,
          selected: img.selected,
        })),
        isPublish: true,
        updateType: "PLATFORM_ONLY",
        regionCity: values.defaultCity || "",
        variants: {
          included: (values.variants || [])
            .filter((v) => v.selected)
            .map((v) => v._id),
          excluded: (values.variants || [])
            .filter((v) => !v.selected)
            .map((v) => v._id),
        },
        pricingSettingStrategyId: values.pricingStrategy?.value || null,
        productPublishedId: product.productPublishedId || product._id || "",
      };

      await updateProductDetails(product._id, payload);

      // TODO: Show success notification
    } catch (error) {
      console.error("Failed to update product:", error);
      // TODO: Show error notification
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  const tabs = [
    {
      label: "Product",
      value: "product",
      component: ProductTab,
    },
    {
      label: "Description",
      value: "description",
      component: DescriptionTab,
    },
    {
      label: "Variants",
      value: "variants",
      count: product.variantCount || product.totalVariants || 0,
      component: VariantsTab,
    },
    {
      label: "Images",
      value: "images",
      component: ImagesTab,
    },
    {
      label: "Item Specifications",
      value: "item-specifications",
      component: ItemSpecificationsTab,
    },
  ];

  // Convert product data to match DraftProduct interface
  const draftProduct = {
    id: product._id?.toString() || "unknown",
    title: product.title,
    image: product.mainImage?.url || product.image || "",
    destination:
      typeof product.destination === "string"
        ? product.destination
        : product.store?.name || product.destination?.name || "Unknown",
    supplier:
      typeof product.supplier === "string"
        ? product.supplier
        : product.userSupplier?.name || product.supplier?.name || "Unknown",
    variantCount: product.variantCount || product.totalVariants || 0,
    sourceProductUrl: product.productURL || product.sourceProductUrl || "#",
    collections: [],
    tags: product?.details?.tags || product?.tags || [],
    shippingMethod:
      product.businessPolicy?.shippingMethod || "Cheapest With Tracking",
    brand:
      product?.details?.specification?.find(
        (spec: any) => spec.name === "Marchio" || spec.name === "Brand",
      )?.value || "",
    stockMonitoring: product.monitoring?.includes("STOCK_MONITORING") || false,
    priceMonitoring: product.monitoring?.includes("PRICE_MONITORING") || false,
    autoOrder: true,
    description: product?.details?.description?.content,
    variants: [
      {
        id: product._id?.toString() || "v1",
        color: "Default",
        colorCode: product.variantKey || "100001",
        status: ((product.productCount?.available || product.available || 0) > 0
          ? "In Stock"
          : "Out of Stock") as "In Stock" | "Out of Stock",
        buyId:
          product.productItemId ||
          product.general?.buyId ||
          product.buyItemId ||
          "N/A",
        price: `€${product.pricing?.buyPrice || product.buyMinPrice || "N/A"}`,
        image: product.mainImage?.url || product.image || "",
      },
    ],
    images: product.images?.map((img: any, index: number) => ({
      id: img._id || `img${index + 1}`,
      url: img.url || "",
      isMain: img.isMain || false,
    })) || [
      {
        id: "img1",
        url: product.mainImage?.url || product.image || "",
        isMain: true,
      },
    ],
    itemSpecifications:
      product?.details?.specification?.map((spec: any, index: number) => ({
        id: spec._id || `spec${index + 1}`,
        key: spec.name,
        value: spec.value,
      })) || [],
    originalTitle: product.originalTitle,
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={productDetailsSchema}
      onSubmit={handleSubmit}
      enableReinitialize={false}
    >
      {(formikProps) => {
        return (
          <BlockStack gap="400">
            {/* Back Button */}
            <div>
              <Button icon={ArrowLeftIcon} onClick={onBack}>
                Back to Products
              </Button>
            </div>

            {/* Product Header */}
            <Card>
              <div className="flex gap-4 w-full justify-start items-start">
                {/* Product Image */}
                <div className="w-16 h-16 shrink-0">
                  <Image
                    src={product.mainImage?.url}
                    className="w-16 h-16 object-cover"
                  />
                </div>

                {/* Product Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <BlockStack gap="300">
                    <Text as="h2" variant="headingLg" fontWeight="semibold">
                      {product.originalTitle ||
                        product.title ||
                        product.name ||
                        "Untitled Product"}
                    </Text>
                    <InlineStack gap="200" wrap>
                      <InlineStack gap="100" align="center">
                        <Text as="span" variant="bodySm" tone="subdued">
                          Destination:
                        </Text>
                        <InlineStack gap="100" align="center">
                          <Icon source={ExternalIcon} tone="base" />
                          <Text as="span" variant="bodySm">
                            {typeof product.destination === "string"
                              ? product.destination
                              : product.destination?.name || "N/A"}
                          </Text>
                        </InlineStack>
                      </InlineStack>
                      <div
                        style={{
                          width: "1px",
                          height: "16px",
                          backgroundColor: "#e1e3e5",
                        }}
                      />
                      <Text as="span" variant="bodySm" tone="subdued">
                        Supplier:{" "}
                        {typeof product.supplier === "string"
                          ? product.supplier
                          : product.supplier?.name || "N/A"}
                      </Text>
                      <div
                        style={{
                          width: "1px",
                          height: "16px",
                          backgroundColor: "#e1e3e5",
                        }}
                      />
                      <Text as="span" variant="bodySm" tone="subdued">
                        Variants:{" "}
                        {product.variantCount || product.totalVariants || 0}
                      </Text>
                      <a
                        href={product.sourceProductUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#2c6ecb", textDecoration: "none" }}
                      >
                        <Text as="span" variant="bodySm">
                          View Source Product
                        </Text>
                      </a>
                    </InlineStack>

                    {/* Tags */}
                    <InlineStack gap="200">
                      {(formikProps.values.tags || [])
                        .filter((tag): tag is string => Boolean(tag))
                        .map((tag: string, index: number) => (
                          <Badge
                            key={index}
                            tone={index === 0 ? "info" : undefined}
                          >
                            {tag}
                          </Badge>
                        ))}
                    </InlineStack>
                  </BlockStack>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 items-center">
                  <Popover
                    active={actionMenuOpen}
                    activator={
                      <button
                        onClick={() => setActionMenuOpen(!actionMenuOpen)}
                        className="cursor-pointer"
                        type="button"
                      >
                        <Icon source={MenuVerticalIcon} />
                      </button>
                    }
                    onClose={() => setActionMenuOpen(false)}
                    autofocusTarget="none"
                    fullHeight
                    preferredAlignment="left"
                  >
                    <ActionList
                      items={[
                        {
                          content: "Advance Edit",
                          icon: EditIcon,
                          onAction: () => handleEdit(product),
                        },
                        {
                          content: "Delete",
                          icon: DeleteIcon,
                          destructive: true,
                          onAction: handleDelete,
                        },
                      ]}
                    />
                  </Popover>

                  <button
                    className="bg-primary px-3 py-1 cursor-pointer text-white rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    onClick={() => formikProps.handleSubmit()}
                    disabled={isSubmitting || formikProps.isSubmitting}
                    type="button"
                  >
                    {isSubmitting && (
                      <Spinner accessibilityLabel="Saving" size="small" />
                    )}
                    {isSubmitting ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </Card>

            {/* Product Details Tabs */}
            <Card>
              <div className="p-4">
                <Tabs
                  tabs={tabs}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  containeClass="flex gap-2 mb-4"
                />
                <div className="mt-4">
                  {activeTab === "product" && (
                    <ProductTab product={draftProduct} formik={formikProps} />
                  )}
                  {activeTab === "description" && (
                    <DescriptionTab product={draftProduct} />
                  )}
                  {activeTab === "variants" && (
                    <VariantsTab product={draftProduct} />
                  )}
                  {activeTab === "images" && (
                    <ImagesTab product={draftProduct} />
                  )}
                  {activeTab === "item-specifications" && (
                    <ItemSpecificationsTab
                      product={draftProduct}
                      formik={formikProps}
                    />
                  )}
                </div>
              </div>
            </Card>
          </BlockStack>
        );
      }}
    </Formik>
  );
}
