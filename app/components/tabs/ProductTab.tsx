/* eslint-disable @typescript-eslint/no-explicit-any */
import { BlockStack, InlineStack } from "@shopify/polaris";
import { CategoryOption } from "app/types/categories";
import { FormikProps } from "formik";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  getCategories,
  getTags,
  optimizeProductTitle,
} from "../../services/products.api";
import { ProductDetailsFormValues } from "../../validations/product/schema";
import CategorySelectBox from "../ui/CategorySelectBox";
import FormText from "../ui/FormText";
import GlobalSwitch from "../ui/GlobalSwitch";
import { SelectBox } from "../ui/SelectBox";
import { TagsSelectBox } from "../ui/TagsSelectBox";

interface ProductTabProps {
  product: any;
  formik?: FormikProps<ProductDetailsFormValues>;
}

export function ProductTab({ product, formik }: ProductTabProps) {
  // Local state fallback when formik is not provided
  const [localTitle, setLocalTitle] = useState(product.title);
  const [localTags, setLocalTags] = useState<string[]>(product.tags || []);
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Tags state
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [tagsLoading, setTagsLoading] = useState(false);
  const tagsPageRef = useRef(1);

  // Use formik values if available, otherwise use local state
  const title = formik ? formik.values.title : localTitle;
  const tags = formik ? formik.values.tags : localTags;
  const isControlled = Boolean(formik);

  // Load tags on component mount
  const loadTags = useCallback(async (page: number, search: string = "") => {
    setTagsLoading(true);
    try {
      const response = await getTags({ page, limit: 10, search });
      if (response.data) {
        const newTags = response.data.list || [];
        if (page === 1) {
          setAvailableTags(newTags);
        } else {
          setAvailableTags((prev) => [...prev, ...newTags]);
        }
        tagsPageRef.current = page;
      }
    } catch (error) {
      console.error("Error loading tags:", error);
    } finally {
      setTagsLoading(false);
    }
  }, []);

  // Load initial tags
  useEffect(() => {
    loadTags(1, "");
  }, [loadTags]);

  const handleTagsSearch = async (search: string): Promise<string[]> => {
    const response = await getTags({ page: 1, limit: 10, search });
    return response.success && response.data ? response.data.list || [] : [];
  };

  // Handle AI optimization
  const handleOptimizeWithAI = async () => {
    const currentTitle = title || "";
    if (!currentTitle.trim()) {
      // showToast("Please enter a title first", true);
      return;
    }

    setIsOptimizing(true);
    try {
      const response = await optimizeProductTitle(currentTitle);

      if (response.data?.title) {
        const optimizedTitle = response.data.title;
        if (formik) {
          formik.setFieldValue("title", optimizedTitle);
        } else {
          setLocalTitle(optimizedTitle);
        }
      }
    } catch (error) {
      console.error("Error optimizing title:", error);
      // showToast("Failed to optimize title. Please try again.", true);
    } finally {
      setIsOptimizing(false);
    }
  };

  const shippingOptions = [
    { label: "Softcare Express", value: "Softcare Express" },
    { label: "Cheapest With Tracking", value: "Cheapest With Tracking" },
    { label: "Fastest Shipping", value: "Fastest Shipping" },
  ];

  const paymentPolicyOptions = [
    { label: "eBay payments", value: "eBay payments" },
    { label: "PayPal", value: "PayPal" },
    { label: "Credit Card", value: "Credit Card" },
  ];

  const shippingPolicyOptions = [
    { label: "3-5 giorni", value: "3-5 giorni" },
    { label: "1-2 giorni", value: "1-2 giorni" },
    { label: "5-7 giorni", value: "5-7 giorni" },
  ];

  const returnPolicyOptions = [
    { label: "Return", value: "Return" },
    { label: "No Returns", value: "No Returns" },
    { label: "30 Days Return", value: "30 Days Return" },
  ];

  const pricingStrategyOptions = [
    { label: "Default Pricing Strategy", value: "Default Pricing Strategy" },
    { label: "Premium Pricing", value: "Premium Pricing" },
    { label: "Economy Pricing", value: "Economy Pricing" },
  ];

  const countryOptions = [
    { label: "World Wide", value: "World Wide" },
    { label: "United States", value: "United States" },
    { label: "Europe", value: "Europe" },
    { label: "Asia", value: "Asia" },
  ];

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebounce(searchQuery, 1500); // 500ms debounce
  const pageRef = useRef(1);

  const loadCategories = useCallback(
    async (page: number, search: string = "") => {
      try {
        const response = await getCategories({
          page,
          limit: 10,
          region: "IT",
          search,
        });

        if (response.data) {
          const newOptions = response.data.map((cat: any) => ({
            label: cat.categoryName,
            value: cat._id,
          }));

          setCategories((prev) =>
            page === 1 ? newOptions : [...prev, ...newOptions],
          );
          pageRef.current = page;
        }
      } catch (error) {
        console.error("Error loading categories:", error);
      } finally {
        setCategoryLoading(false);
      }
    },
    [],
  );

  // Load categories whenever the debounced search changes
  useEffect(() => {
    setCategoryLoading(true);
    loadCategories(1, debouncedSearch.trim());
  }, [debouncedSearch, loadCategories]);

  return (
    <BlockStack gap="400">
      {/* Title Section */}

      <div className="flex gap-4 items-end">
        <div className="flex-1 flex flex-col gap-2">
          <span className="block text-sm font-medium text-grayish">
            <FormText
              className="text-sm font-medium"
              text={`Title (${title?.length || 0}/80)`}
              infoText="A selling channel, such as eBay, might restrict the number of characters in a title. Some keywords may prevent the listing from uploading."
            />
          </span>
          <input
            type="text"
            name="title"
            value={title || ""}
            onChange={(e) => {
              if (formik) {
                formik.handleChange(e);
              } else {
                setLocalTitle(e.target.value);
              }
            }}
            onBlur={formik?.handleBlur}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#F79A20]"
            maxLength={80}
            placeholder="Pro Wireless Gaming Mouse: 10 Customizable Controls..."
            readOnly={!isControlled}
          />
          {formik?.touched.title && formik?.errors.title && (
            <span className="text-xs text-red-600">{formik.errors.title}</span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              if (formik) {
                formik.setFieldValue("title", product.originalTitle);
              } else {
                setLocalTitle(product.originalTitle);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-[#F79A20] border border-[#F79A20] rounded-lg hover:bg-[#F79A20] hover:text-white transition-colors duration-200 cursor-pointer"
          >
            Original Title
          </button>
          <button
            type="button"
            onClick={handleOptimizeWithAI}
            disabled={isOptimizing}
            className="px-4 py-2 text-sm font-medium text-white bg-[#8B5CF6] border border-[#8B5CF6] rounded-lg hover:bg-[#7C3AED] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            <span>✨</span>
            <span>{isOptimizing ? "Optimizing..." : "Optimize With AI"}</span>
          </button>
        </div>
      </div>

      {/* Category & Shipping Methods */}
      <div className="flex  gap-4">
        <CategorySelectBox
          label="Category"
          value={formik?.values.category || null}
          onChange={(val: CategoryOption | null) =>
            formik?.setFieldValue("category", val)
          }
          categories={categories}
          isLoading={categoryLoading}
          loadCategories={loadCategories}
          setSearchQuery={setSearchQuery}
          searchQuery={searchQuery}
          pageRef={pageRef}
          showTooltip
          tooltip="Select product category"
        />

        <SelectBox
          label="Shipping Methods"
          value={
            formik?.values.shippingMethod?.value ||
            product.shippingMethod ||
            "Softcare Express"
          }
          options={shippingOptions}
          onChange={(value) => {
            if (formik) {
              const option = shippingOptions.find((opt) => opt.value === value);
              formik.setFieldValue("shippingMethod", option || null);
            }
          }}
          showTooltip
        />
      </div>

      {/* Tags */}
      <TagsSelectBox
        label="Tags"
        placeholder="Search tags..."
        selectedTags={(tags || []).filter((tag): tag is string => Boolean(tag))}
        onTagsChange={(newTags) => {
          if (formik) {
            formik.setFieldValue("tags", newTags, false);
            formik.setFieldTouched("tags", true, false);
          } else {
            setLocalTags(newTags);
          }
        }}
        tooltip="Define the tags of this product"
        availableTags={availableTags}
        isLoading={tagsLoading}
        // onLoadMore={handleLoadMoreTags}
        onSearch={handleTagsSearch}
      />

      {/* Use Dynamic Policies */}
      <div className="flex items-center gap-2 pt-1">
        <GlobalSwitch
          id="dynamic-policies"
          checked={formik?.values.useDynamicPolicies || false}
          label="Use Dynamic Policies (Shipping, Payment, Returns)."
          onChange={() =>
            formik &&
            formik.setFieldValue(
              "useDynamicPolicies",
              !formik.values.useDynamicPolicies,
            )
          }
          labelDirection="right"
        />
      </div>

      {/* Payment & Shipping Policy */}
      {!formik?.values.useDynamicPolicies && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SelectBox
              label="Payment Policy"
              value={formik?.values.paymentPolicy?.value || "eBay payments"}
              options={paymentPolicyOptions}
              onChange={(value) => {
                if (formik) {
                  const option = paymentPolicyOptions.find(
                    (opt) => opt.value === value,
                  );
                  formik.setFieldValue("paymentPolicy", option || null);
                }
              }}
              showTooltip
            />
            <SelectBox
              label="Shipping Policy"
              value={formik?.values.shippingPolicy?.value || "3-5 giorni"}
              options={shippingPolicyOptions}
              onChange={(value) => {
                if (formik) {
                  const option = shippingPolicyOptions.find(
                    (opt) => opt.value === value,
                  );
                  formik.setFieldValue("shippingPolicy", option || null);
                }
              }}
              showTooltip
            />
          </div>

          {/* Return Policy & Pricing Strategy */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SelectBox
              label="Return Policy"
              value={formik?.values.returnPolicy?.value || "Return"}
              options={returnPolicyOptions}
              onChange={(value) => {
                if (formik) {
                  const option = returnPolicyOptions.find(
                    (opt) => opt.value === value,
                  );
                  formik.setFieldValue("returnPolicy", option || null);
                }
              }}
              showTooltip
            />
            <SelectBox
              label="Pricing Strategy"
              value={
                formik?.values.pricingStrategy?.value ||
                "Default Pricing Strategy"
              }
              options={pricingStrategyOptions}
              onChange={(value) => {
                if (formik) {
                  const option = pricingStrategyOptions.find(
                    (opt) => opt.value === value,
                  );
                  formik.setFieldValue("pricingStrategy", option || null);
                }
              }}
              showTooltip
            />
          </div>
        </>
      )}

      {/* Country Location & Default City */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SelectBox
          label="Country Location"
          value={formik?.values.countryLocation?.value || "World Wide"}
          options={countryOptions}
          onChange={(value) => {
            if (formik) {
              const option = countryOptions.find((opt) => opt.value === value);
              formik.setFieldValue("countryLocation", option || null);
            }
          }}
          showTooltip
        />
        <div className="flex flex-col gap-2">
          <span className="block text-sm font-medium text-grayish">
            <FormText
              className="text-sm font-medium"
              text="Default City"
              infoText="Which city the product is being shipped from. (If you're not sure, use any city which exists in the country)."
            />
          </span>
          <input
            type="text"
            name="defaultCity"
            value={formik?.values.defaultCity || ""}
            onChange={formik?.handleChange}
            onBlur={formik?.handleBlur}
            placeholder="Enter city name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#F79A20]"
            readOnly={!isControlled}
          />
        </div>
      </div>

      {/* Brand */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <span className="block text-sm font-medium text-grayish">Brand</span>
          <input
            type="text"
            name="brand"
            value={formik?.values.brand || product.brand || ""}
            onChange={formik?.handleChange}
            onBlur={formik?.handleBlur}
            placeholder="Enter your brand"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#F79A20]"
            readOnly={!isControlled}
          />
        </div>
      </div>

      {/* Monitoring Section */}
      <div className="space-y-3">
        <span className="block text-sm font-medium text-grayish">
          Monitoring
        </span>

        <div className="flex flex-col gap-3">
          <InlineStack gap="200" blockAlign="center">
            <GlobalSwitch
              id="stock-monitoring"
              checked={
                formik
                  ? formik.values.stockMonitoring
                  : product.stockMonitoring || false
              }
              label="Stock Monitoring"
              onChange={() =>
                formik &&
                formik.setFieldValue(
                  "stockMonitoring",
                  !formik.values.stockMonitoring,
                )
              }
              labelDirection="right"
            />
            <FormText
              text=""
              infoText="Monitor stock levels and automatically update inventory."
            />
          </InlineStack>

          <InlineStack gap="200" blockAlign="center">
            <GlobalSwitch
              id="price-monitoring"
              checked={
                formik
                  ? formik.values.priceMonitoring
                  : product.priceMonitoring || false
              }
              label="Price Monitoring"
              onChange={() =>
                formik &&
                formik.setFieldValue(
                  "priceMonitoring",
                  !formik.values.priceMonitoring,
                )
              }
              labelDirection="right"
            />
            <FormText
              text=""
              infoText="Monitor price changes from the supplier."
            />
          </InlineStack>

          <InlineStack gap="200" blockAlign="center">
            <GlobalSwitch
              id="auto-order"
              checked={
                formik ? formik.values.autoOrder : product.autoOrder || false
              }
              label="Auto Order"
              onChange={() =>
                formik &&
                formik.setFieldValue("autoOrder", !formik.values.autoOrder)
              }
              labelDirection="right"
            />
            <FormText
              text=""
              infoText="Automatically place orders when stock is low."
            />
          </InlineStack>

          <InlineStack gap="200" blockAlign="center">
            <GlobalSwitch
              id="auto-relist"
              checked={formik ? formik.values.autoRelist : false}
              label="Auto Relist"
              onChange={() =>
                formik &&
                formik.setFieldValue("autoRelist", !formik.values.autoRelist)
              }
              labelDirection="right"
            />
            <FormText
              text=""
              infoText="Automatically relist products when they expire."
            />
          </InlineStack>
        </div>
      </div>
    </BlockStack>
  );
}
