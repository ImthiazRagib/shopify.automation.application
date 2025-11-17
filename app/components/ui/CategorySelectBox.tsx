import { useMemo } from "react";
import GlobalReactAsyncSelect from "./GlobalReactAsyncSelect";
import { CategoryOption } from "app/types/categories";

interface Props {
  label?: string;
  placeholder?: string;
  value: CategoryOption | null;
  onChange: (value: CategoryOption | null) => void;
  showTooltip?: boolean;
  disabled?: boolean;
  tooltip?: string;
  categories: CategoryOption[];
  isLoading: boolean;
  loadCategories: (pageNum: number, search: string) => Promise<void>;
  setSearchQuery: (search: string) => void;
  searchQuery: string;
  pageRef: React.MutableRefObject<number>;
}

export default function CategorySelectBox({
  label,
  placeholder = "Select a category",
  value,
  onChange,
  showTooltip = false,
  disabled = false,
  tooltip,
  categories,
  isLoading,
  loadCategories,
  setSearchQuery,
  searchQuery,
  pageRef,
}: Props) {
  const options = useMemo(
    () => [
      ...categories,
      ...(isLoading
        ? [{ label: "Loading more categories...", value: "", isDisabled: true }]
        : []),
    ],
    [categories, isLoading],
  );

  const handleScrollToBottom = () => {
    if (!isLoading) {
      const nextPage = pageRef.current + 1;
      loadCategories(nextPage, searchQuery);
    }
  };

  return (
    <GlobalReactAsyncSelect
      label={showTooltip ? label : undefined}
      tooltip={showTooltip ? tooltip : undefined}
      placeholder={placeholder}
      value={value}
      options={options}
      onChange={onChange}
      onSearchHandler={setSearchQuery}
      inputValue={searchQuery}
      disabled={disabled}
      width="100%"
      handleMenuScrollToBottom={handleScrollToBottom}
      optionMenuHeight={220}
      isLoading={isLoading}
    />
  );
}
