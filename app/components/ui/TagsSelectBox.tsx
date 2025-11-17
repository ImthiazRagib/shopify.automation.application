/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import GlobalCreatableSelect from "./GlobalCreatableSelect";

type Option = { label: string; value: string; isDisabled?: boolean };

interface TagsSelectBoxProps {
  label?: string;
  placeholder?: string;
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  tooltip?: string;
  className?: string;
  width?: string;
  availableTags: string[];
  isLoading?: boolean;
  onLoadMore?: () => void;
  onSearch?: (search: string) => Promise<string[]>;
}

export function TagsSelectBox({
  label = "Tags",
  placeholder = "Search tags...",
  selectedTags = [],
  onTagsChange,
  tooltip,
  className = "",
  width = "100%",
  availableTags = [],
  isLoading = false,
  onLoadMore,
  onSearch,
}: TagsSelectBoxProps) {
  const [inputValue, setInputValue] = useState("");
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const defaultOptions: Option[] = useMemo(
    () => [
      ...availableTags.map((t: any) => ({
        label: typeof t === "string" ? t : t?.tag,
        value: typeof t === "string" ? t : t?.tag,
      })),
      ...(isLoading
        ? [{ label: "Loading More Tags ...", value: "", isDisabled: true }]
        : []),
    ],
    [availableTags, isLoading],
  );

  const loadSearchTagOptions = (
    searchValue: string,
    callback: (options: Option[]) => void,
  ) => {
    if (!onSearch) {
      const filtered = defaultOptions.filter((opt) =>
        opt.label?.toLowerCase().includes(searchValue.toLowerCase()),
      );
      callback(filtered);
      return;
    }

    if (!searchValue.trim()) {
      callback(defaultOptions);
      return;
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const tags = await onSearch(searchValue);
        callback(tags.map((t) => ({ label: t, value: t })));
      } catch (err) {
        console.error("Error searching tags:", err);
        callback([]);
      }
    }, 600);
  };

  const handleMenuScrollToBottom = () => {
    if (!isLoading && onLoadMore && !inputValue.trim()) {
      onLoadMore();
    }
  };

  const currentValue = selectedTags.map((tag) => ({ label: tag, value: tag }));

  return (
    <div className={className}>
      <GlobalCreatableSelect
        icon={false}
        label={label}
        placeholder={placeholder}
        tooltip={tooltip}
        width={width}
        isMulti={true}
        defaultOptions={defaultOptions}
        loadOptions={loadSearchTagOptions}
        onSearchHandler={(e: string) => setInputValue(e)}
        inputValue={inputValue}
        value={currentValue}
        onChange={(values: any) => {
          const newTags = values ? values.map((v: any) => v.value) : [];

          onTagsChange(newTags);
        }}
        onCreateOption={(newTag: string) => {
          if (!selectedTags.includes(newTag)) {
            onTagsChange([...selectedTags, newTag]);
          }
          setInputValue("");
        }}
        handleMenuScrollToBottom={handleMenuScrollToBottom}
        optionMenuHeight={220}
      />
    </div>
  );
}
