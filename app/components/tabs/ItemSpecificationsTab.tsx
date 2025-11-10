import {
  BlockStack,
  Box,
  Button,
  InlineStack,
  Text,
  TextField,
} from "@shopify/polaris";
import { DeleteIcon, EditIcon, PlusCircleIcon } from "@shopify/polaris-icons";
import { useState } from "react";
import { FormikProps } from "formik";
import type { DraftProduct, ItemSpecification } from "../../data/draftProducts";
import { ProductDetailsFormValues } from "../../validations/product/schema";
import { PLATFORM_URL } from "app/utils/constants";
import { PRODUCTS_QUICK_EDIT } from "app/api/ApiEndpoints";

interface ItemSpecificationsTabProps {
  product: DraftProduct;
  formik?: FormikProps<ProductDetailsFormValues>;
}

export function ItemSpecificationsTab({
  product,
  formik,
}: ItemSpecificationsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKey, setEditKey] = useState("");
  const [editValue, setEditValue] = useState("");
  const [localSpecs, setLocalSpecs] = useState<ItemSpecification[]>([]);

  const specifications = formik?.values.itemSpecifications || localSpecs;

  const handleEdit = (spec: ItemSpecification) => {
    setEditingId(spec.id);
    setEditKey(spec.key);
    setEditValue(spec.value);
  };

  const handleSave = () => {
    if (editingId) {
      const updatedSpecs = specifications.map((spec) =>
        spec.id === editingId
          ? { ...spec, key: editKey, value: editValue }
          : spec,
      );
      if (formik) {
        formik.setFieldValue("itemSpecifications", updatedSpecs);
      } else {
        setLocalSpecs(updatedSpecs);
      }
      setEditingId(null);
      setEditKey("");
      setEditValue("");
    }
  };

  const handleDelete = (id: string) => {
    const updatedSpecs = specifications.filter((spec) => spec.id !== id);
    if (formik) {
      formik.setFieldValue("itemSpecifications", updatedSpecs);
    } else {
      setLocalSpecs(updatedSpecs);
    }
  };

  const handleAdd = () => {
    const newSpec: ItemSpecification = {
      id: `spec-${Date.now()}`,
      key: "new_key",
      value: "New Value",
    };
    if (formik) {
      formik.setFieldValue("itemSpecifications", [...specifications, newSpec]);
    } else {
      setLocalSpecs([...specifications, newSpec]);
    }
  };

  return (
    <BlockStack gap="400">
      {/* Header */}
      <InlineStack align="space-between">
        <InlineStack gap="200">
          <Button icon={PlusCircleIcon} onClick={handleAdd}>
            Add Item Specification
          </Button>
          <Button
            icon={EditIcon}
            variant="plain"
            onClick={() =>
              window.open(
                `${PLATFORM_URL}${PRODUCTS_QUICK_EDIT}?productId=${product.id}&currentTab=item_description`,
                "_blank",
                "noopener,noreferrer",
              )
            }
          >
            Edit All Item Specifications
          </Button>
        </InlineStack>
      </InlineStack>

      {/* Specifications List */}
      <BlockStack gap="200">
        {specifications.map((spec) => (
          <Box
            key={spec.id}
            padding="300"
            background="bg-surface-secondary"
            borderRadius="200"
          >
            {editingId === spec.id ? (
              // Edit Mode
              <InlineStack gap="300" align="space-between" blockAlign="center">
                <div style={{ flex: 1 }}>
                  <TextField
                    label=""
                    value={editKey}
                    onChange={setEditKey}
                    autoComplete="off"
                  />
                </div>
                <div style={{ flex: 2 }}>
                  <TextField
                    label=""
                    value={editValue}
                    onChange={setEditValue}
                    autoComplete="off"
                  />
                </div>
                <InlineStack gap="100">
                  <Button size="slim" onClick={handleSave}>
                    Save
                  </Button>
                  <Button
                    size="slim"
                    onClick={() => setEditingId(null)}
                    variant="plain"
                  >
                    Cancel
                  </Button>
                </InlineStack>
              </InlineStack>
            ) : (
              // View Mode
              <InlineStack gap="300" align="space-between" blockAlign="center">
                <div style={{ flex: 1 }}>
                  <Text as="p" variant="bodyMd" tone="subdued">
                    {spec.key}
                  </Text>
                </div>
                <div style={{ flex: 2 }}>
                  <Text as="p" variant="bodyMd">
                    {spec.value}
                  </Text>
                </div>
                <InlineStack gap="100">
                  <Button
                    icon={EditIcon}
                    variant="plain"
                    onClick={() => handleEdit(spec)}
                  />
                  <Button
                    icon={DeleteIcon}
                    variant="plain"
                    tone="critical"
                    onClick={() => handleDelete(spec.id)}
                  />
                </InlineStack>
              </InlineStack>
            )}
          </Box>
        ))}
      </BlockStack>
    </BlockStack>
  );
}
