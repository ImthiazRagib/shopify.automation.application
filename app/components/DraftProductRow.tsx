/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import {
  // Checkbox,
  Text,
  Button,
  Icon,
  Collapsible,
  InlineStack,
  BlockStack,
  Box,
  Card,
  Link,
} from "@shopify/polaris";
import {
  ChevronRightIcon,
  ChevronDownIcon,
  ExternalIcon,
  MenuHorizontalIcon,
} from "@shopify/polaris-icons";
import type { DraftProduct } from "../data/draftProducts";
import { ProductTab } from "./tabs/ProductTab";
import { DescriptionTab } from "./tabs/DescriptionTab";
import { VariantsTab } from "./tabs/VariantsTab";
import { ImagesTab } from "./tabs/ImagesTab";
import { ItemSpecificationsTab } from "./tabs/ItemSpecificationsTab";
import GlobalButton from "./ui/GlobalButton";
import Checkbox from "./Checkbox";
import Tabs from "./Tabs";
import { Formik, FormikHelpers } from "formik";
import {
  productDetailsSchema,
  ProductDetailsFormValues,
} from "app/validations/product/schema";
import {
  publishProductFunc,
  updateProductDetails,
  UpdateProductDetailsPayload,
} from "app/services/products.api";
import Image from "./Image";

interface DraftProductRowProps {
  product: any; // API data structure
  selected: boolean;
  onSelect: (id: string) => void;
  loadDraftProducts: () => Promise<void>;
}

export function DraftProductRow({
  product,
  selected,
  onSelect,
  loadDraftProducts,
}: DraftProductRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("product");
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Map API data to DraftProduct format for tabs
  const mappedProduct: DraftProduct = {
    id: product._id || product.id || "",
    title: product.title || product.originalTitle || "",
    originalTitle: product.originalTitle || product.title || "",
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
    autoOrder: product.monitoring?.includes("AUTO_ORDER") || false,
    description:
      product?.details?.description?.content || product.description || "",
    variants: product.variants || [],
    images: (product.images || []).map((img: any) => ({
      id: img._id || img.id,
      url: img.url || img.path || "",
      isMain: img.isMain || false,
    })),
    itemSpecifications: (product?.details?.specification || []).map(
      (spec: any) => ({
        id: spec._id || spec.id || "",
        key: spec.name || spec.key || "",
        value: spec.value || "",
      }),
    ),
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
      count: mappedProduct.variantCount,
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

  const handleToggle = () => {
    setExpanded(!expanded);
  };

  // Initial form values
  const initialValues: ProductDetailsFormValues = {
    title: product.originalTitle || product.title || "",
    category: product.category
      ? {
        label: product.category.categoryName || product.category.name,
        value: product.category._id,
      }
      : null,
    shippingMethod: product.businessPolicy?.shippingMethod
      ? {
        label: product.businessPolicy.shippingMethod,
        value: product.businessPolicy.shippingMethod,
      }
      : null,
    tags: (product?.details?.tags || []).filter((tag: string) => tag),
    useDynamicPolicies: product.dynamicPolicies || false,
    paymentPolicy: product.businessPolicy?.paymentPolicy
      ? {
        label: product.businessPolicy.paymentPolicy,
        value: product.businessPolicy.paymentPolicy,
      }
      : null,
    shippingPolicy: product.businessPolicy?.shippingPolicy
      ? {
        label: product.businessPolicy.shippingPolicy,
        value: product.businessPolicy.shippingPolicy,
      }
      : null,
    returnPolicy: product.businessPolicy?.returnPolicy
      ? {
        label: product.businessPolicy.returnPolicy,
        value: product.businessPolicy.returnPolicy,
      }
      : null,
    pricingStrategy: product.pricingSettingStrategyId
      ? {
        label: "Default Pricing Strategy",
        value: product.pricingSettingStrategyId,
      }
      : null,
    countryLocation: { label: "World Wide", value: "World Wide" },
    defaultCity: product.regionCity || "",
    brand:
      product?.details?.specification?.find(
        (spec: any) => spec.name === "Marchio" || spec.name === "Brand",
      )?.value || "",
    stockMonitoring: product.monitoring?.includes("STOCK_MONITORING") || false,
    priceMonitoring: product.monitoring?.includes("PRICE_MONITORING") || false,
    autoOrder: product.monitoring?.includes("AUTO_ORDER") || false,
    autoRelist: product.monitoring?.includes("AUTO_RELIST") || false,
    descriptionText: product?.details?.description?.content || "",
    template: null,
    variants: (product.variants || []).map((v: any) => ({
      _id: v._id || v.id,
      selected: v.selected !== undefined ? v.selected : true,
    })),
    images: (product.images || []).map((img: any) => ({
      _id: img._id || img.id,
      selected: img.selected !== undefined ? img.selected : false,
    })),
    itemSpecifications: (product?.details?.specification || []).map(
      (spec: any) => ({
        id: spec._id || spec.id || "",
        key: spec.name || spec.key || "",
        value: spec.value || "",
      }),
    ),
  };

  // Handle save/update
  const handleSave = async (
    values: ProductDetailsFormValues,
    actions: FormikHelpers<ProductDetailsFormValues>,
    isImport: boolean = false,
  ) => {
    setIsSaving(true);
    try {
      // Construct payload matching UpdateProductDetailsPayload
      const payload: UpdateProductDetailsPayload = {
        monitoring: [
          { name: "STOCK_MONITORING", active: values.stockMonitoring },
          { name: "PRICE_MONITORING", active: values.priceMonitoring },
          { name: "AUTO_ORDER", active: values.autoOrder },
          { name: "AUTO_RELIST", active: values.autoRelist },
        ],
        title: values.title,
        categoryId: values.category?.value || null,
        details: {
          description: {
            content: values.descriptionText || "",
          },
          tags: (values.tags || []).filter(
            (tag): tag is string => typeof tag === "string",
          ),
          specification: (values.itemSpecifications || []).map((spec) => ({
            name: spec.key,
            value: spec.value,
            required: false,
            _id: spec.id,
          })),
        },
        dynamicPolicies: values.useDynamicPolicies,
        businessPolicies: {
          shippingMethod: values.shippingMethod?.value || null,
          returnPolicy: values.returnPolicy?.value || null,
          paymentPolicy: values.paymentPolicy?.value || null,
          shippingPolicy: values.shippingPolicy?.value || null,
        },
        images: (values.images || []).map((img: any) => ({
          _id: img._id || img.id,
          selected: img.selected || false,
        })),
        isPublish: isImport,
        updateType: isImport ? "PUBLISH" : "DRAFT",
        regionCity: values.defaultCity || "",
        variants: {
          included: (values.variants || [])
            .filter((v: any) => v.included)
            .map((v: any) => v._id || v.id),
          excluded: (values.variants || [])
            .filter((v: any) => !v.included)
            .map((v: any) => v._id || v.id),
        },
        pricingSettingStrategyId: values.pricingStrategy?.value || null,
        productPublishedId: product.productPublishedId || "",
      };

      await updateProductDetails(product._id || product.id, payload);

      // showToast(isImport ? "Product imported successfully!" : "Changes saved successfully!");

      if (!isImport) {
        setExpanded(false);
      }
    } catch (error) {
      console.error("Failed to save product:", error);
      // showToast("Failed to save changes. Please try again.", true);
    } finally {
      setIsSaving(false);
      actions.setSubmitting(false);
    }
  };

  // const onRetry = () => {
  //   const res = productActionsData.published.map((dt: any) => {
  //     if (dt.storeProductId == product._id) {
  //       return { ...dt, status: 'PENDING' };
  //     }
  //     return dt;
  //   });
  //   dispatch(changeActionProductStatus(res));
  //   onPublish();
  // };

  const onPublish = async () => {
    // set loading state
    setIsPublishing(true);
    try {
      await publishProductFunc({
        productIds: [product._id],
        storeId: product?.store?._id || "",
        successCallback: async () => {
          loadDraftProducts();
        },
      });
    } catch (error) {
      console.error('Error in onPublish:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Box padding="400" borderBlockEndWidth="025" borderColor="border">
      <div className="flex gap-2 w-full justify-start align-middle items-center">
        {/* Checkbox */}
        <div>
          <Checkbox
            // label=""
            checked={selected}
            onChange={() => onSelect(product._id || product.id)}
          />
        </div>

        {/* Expand/Collapse Icon */}
        <Link
          onClick={handleToggle}
        // style={{ cursor: "pointer", paddingTop: "4px" }}
        >
          <Icon
            source={expanded ? ChevronDownIcon : ChevronRightIcon}
            tone="base"
          />
        </Link>

        {/* Product Image */}
        <div className="w-12 h-12 shrink-0">
          <Image
            src={mappedProduct.image}
            title={mappedProduct.title}
            className="w-full h-full object-cover rounded-md"
          />
        </div>

        {/* Product Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <BlockStack gap="200">
            <Text as="h3" variant="bodyMd" fontWeight="semibold">
              {mappedProduct.title}
            </Text>
            <InlineStack gap="200" wrap={false}>
              <Text as="span" variant="bodySm" tone="subdued">
                Destination:
              </Text>
              <InlineStack gap="100" align="center">
                <Icon source={ExternalIcon} tone="base" />
                <Text as="span" variant="bodySm">
                  {mappedProduct.destination}
                </Text>
              </InlineStack>
              <div
                style={{
                  width: "1px",
                  height: "16px",
                  backgroundColor: "#e1e3e5",
                }}
              />
              <Text as="span" variant="bodySm" tone="subdued">
                Supplier: {mappedProduct.supplier}
              </Text>
              <div
                style={{
                  width: "1px",
                  height: "16px",
                  backgroundColor: "#e1e3e5",
                }}
              />
              <Text as="span" variant="bodySm" tone="subdued">
                Variants: {mappedProduct.variantCount}
              </Text>
              <a
                href={mappedProduct.sourceProductUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#2c6ecb", textDecoration: "none" }}
              >
                <Text as="span" variant="bodySm">
                  View Source Product
                </Text>
              </a>
            </InlineStack>
          </BlockStack>
        </div>

        {/* Action Buttons */}
        <InlineStack gap="200">
          <Button
            icon={ExternalIcon}
            variant="plain"
            onClick={() =>
              window.open(mappedProduct.sourceProductUrl, "_blank")
            }
          />
          {/* <Button icon={MenuHorizontalIcon} variant="plain" /> */}
          {!expanded && (
            <GlobalButton title="Import"
              onClick={onPublish}
              isLoading={isPublishing}
              showLoader
            />
          )}
        </InlineStack>
      </div>

      {/* Collapsible Content */}
      <Collapsible
        open={expanded}
        id={`product-${product._id || product.id}`}
        transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
      >
        <Formik
          initialValues={initialValues}
          validationSchema={productDetailsSchema}
          onSubmit={(values, actions) => handleSave(values, actions, false)}
          enableReinitialize
        >
          {(formik) => (
            <div style={{ marginTop: "16px" }}>
              <Card>
                <div className="p-4">
                  <Tabs
                    tabs={tabs}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    containeClass="flex gap-2 mb-4"
                  />
                  <div className="mt-4">
                    {tabs.map((tab) =>
                      tab.value === activeTab ? (
                        <tab.component
                          key={tab.value}
                          product={mappedProduct}
                          formik={formik}
                        />
                      ) : null,
                    )}
                  </div>
                </div>
              </Card>

              {/* Action Buttons in Expanded State */}
              <div style={{ marginTop: "16px", textAlign: "right" }}>
                <InlineStack gap="200" align="end">
                  {/* <GlobalButton
                    title={isSaving ? "Saving..." : "Save"}
                    onClick={() => formik.handleSubmit()}
                    classNames="bg-white border border-gray-200 !text-black shadow-sm"
                    isLoading={isSaving}
                  /> */}

                  <GlobalButton
                    title={isSaving ? "Updating..." : "Update"}
                    onClick={() => handleSave(formik.values, formik, true)}
                    isLoading={isSaving}
                  />
                </InlineStack>
              </div>
            </div>
          )}
        </Formik>
      </Collapsible>
    </Box>
  );
}
