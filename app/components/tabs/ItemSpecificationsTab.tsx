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

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  const [localSpecs, setLocalSpecs] = useState<ItemSpecification[]>([
    { id: "1", key: "Material", value: "Cotton" },
    { id: "2", key: "Color", value: "Blue" },
    { id: "3", key: "Size", value: "Large" },
  ]);

  const specifications = formik?.values.itemSpecifications || localSpecs;

  const handleEdit = (spec: ItemSpecification) => {
    setEditingId(spec.id || "");
    setEditKey(spec.key || "");
    setEditValue(spec.value || "");
  };

  const handleSaveExisting = () => {
    if (!editKey.trim() || !editValue.trim()) {
      return;
    }

    if (formik) {
      const currentSpecs = formik.values.itemSpecifications || [];
      const updatedSpecs = currentSpecs.map((spec) =>
        spec.id === editingId
          ? { ...spec, key: editKey.trim(), value: editValue.trim() }
          : spec,
      );
      formik.setFieldValue("itemSpecifications", updatedSpecs);
    } else {
      const updatedSpecs = localSpecs.map((spec) =>
        spec.id === editingId
          ? { ...spec, key: editKey.trim(), value: editValue.trim() }
          : spec,
      );
      setLocalSpecs(updatedSpecs);
    }

    setEditingId(null);
    setEditKey("");
    setEditValue("");
  };

  const handleDelete = (id: string) => {
    if (formik) {
      const currentSpecs = formik.values.itemSpecifications || [];
      const updatedSpecs = currentSpecs.filter((spec) => spec.id !== id);
      formik.setFieldValue("itemSpecifications", updatedSpecs);
    } else {
      const updatedSpecs = localSpecs.filter((spec) => spec.id !== id);
      setLocalSpecs(updatedSpecs);
    }
  };

  const handleAdd = () => {
    setIsAddingNew(true);
    setNewKey("");
    setNewValue("");
  };

  const handleSaveNew = () => {
    if (!newKey.trim() || !newValue.trim()) {
      return;
    }

    const newSpec: ItemSpecification = {
      id: `spec-${Date.now()}`,
      key: newKey.trim(),
      value: newValue.trim(),
    };

    if (formik) {
      const currentSpecs = formik.values.itemSpecifications || [];
      const updatedSpecs = [newSpec, ...currentSpecs];
      formik.setFieldValue("itemSpecifications", updatedSpecs);
    } else {
      const updatedSpecs = [newSpec, ...localSpecs];
      setLocalSpecs(updatedSpecs);
    }

    setIsAddingNew(false);
    setNewKey("");
    setNewValue("");
  };

  const handleCancelNew = () => {
    setIsAddingNew(false);
    setNewKey("");
    setNewValue("");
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
        {/* New spec input row */}
        {isAddingNew && (
          <Box
            padding="300"
            background="bg-surface-secondary"
            borderRadius="200"
          >
            <InlineStack gap="300" align="space-between" blockAlign="center">
              <div style={{ flex: 1 }}>
                <TextField
                  placeholder="Enter key"
                  label=""
                  value={newKey}
                  onChange={setNewKey}
                  autoComplete="off"
                />
              </div>

              <div style={{ flex: 2 }}>
                <TextField
                  placeholder="Enter value"
                  label=""
                  value={newValue}
                  onChange={setNewValue}
                  autoComplete="off"
                />
              </div>

              <InlineStack gap="100">
                <Button
                  size="slim"
                  onClick={handleSaveNew}
                  disabled={!newKey || !newValue}
                >
                  Save
                </Button>
                <Button size="slim" variant="plain" onClick={handleCancelNew}>
                  Cancel
                </Button>
              </InlineStack>
            </InlineStack>
          </Box>
        )}

        {/* Existing specifications */}
        {specifications.map((spec, index) => (
          <Box
            key={spec.id || `new-${index}`}
            padding="300"
            background="bg-surface-secondary"
            borderRadius="200"
          >
            {editingId === spec.id ? (
              <InlineStack gap="300" align="space-between" blockAlign="center">
                <div style={{ flex: 1 }}>
                  <TextField
                    value={editKey}
                    label=""
                    onChange={setEditKey}
                    autoComplete="off"
                  />
                </div>

                <div style={{ flex: 2 }}>
                  <TextField
                    value={editValue}
                    label=""
                    onChange={setEditValue}
                    autoComplete="off"
                  />
                </div>

                <InlineStack gap="100">
                  <Button size="slim" onClick={handleSaveExisting}>
                    Save
                  </Button>
                  <Button
                    size="slim"
                    variant="plain"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </Button>
                </InlineStack>
              </InlineStack>
            ) : (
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
                  {spec.id && (
                    <Button
                      icon={EditIcon}
                      variant="plain"
                      onClick={() => handleEdit(spec)}
                    />
                  )}

                  {spec.id && (
                    <Button
                      icon={DeleteIcon}
                      tone="critical"
                      variant="plain"
                      onClick={() => handleDelete(spec.id!)}
                    />
                  )}
                </InlineStack>
              </InlineStack>
            )}
          </Box>
        ))}
      </BlockStack>
    </BlockStack>
  );
}
