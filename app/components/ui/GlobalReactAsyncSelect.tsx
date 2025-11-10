/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import AsyncSelect from "react-select/async";
import FormText from "./FormText";

interface Props {
  label?: string;
  labelClassName?: string;
  name?: any;
  options: any[];
  loadOptions?: (
    inputValue: string,
    callback: (options: any[]) => void,
  ) => void;
  icon?: boolean;
  value?: any;
  placeholder?: any;
  disabled?: boolean;
  tooltip?: string;
  width?: any;
  error?: any;
  className?: string;
  cs?: string;
  touched?: any;
  backgroundColor?: any;
  isMulti?: boolean;
  isRequired?: boolean;
  optionMenuHeight?: number;
  handleMenuScrollToBottom?: any;
  onSearchHandler?: any;
  inputValue?: any;
  defaultOptions?: any;
  onMenuOpen?: any;
  onChange?: any;
  onBlur?: (event: React.FocusEvent<Element>) => void;
  onFocus?: (event: React.FocusEvent<Element>) => void;
  isLoading: boolean;
}

function GlobalReactAsyncSelect({
  icon = false,
  label,
  labelClassName,
  className,
  name,
  options,
  value,
  loadOptions,
  onChange,
  placeholder,
  disabled = false,
  tooltip = "",
  width,
  onBlur,
  error,
  onFocus,
  cs,
  touched,
  backgroundColor = "",
  isMulti = false,
  isRequired = false,
  optionMenuHeight = 120,
  handleMenuScrollToBottom,
  onSearchHandler,
  inputValue,
  defaultOptions,
  onMenuOpen,
  isLoading,
}: Props) {
  const customStyles = {
    control: (provided: any, state: any) => {
      return {
        ...provided,
        height: 45,
        fontSize: "0.8rem",
        backgroundColor: backgroundColor ? backgroundColor : "",
        width: width ? width : 240,
        border:
          error && touched
            ? "1px solid red"
            : state?.isFocused
              ? "1px solid #F79A20"
              : "1px solid #D1D5DB",
        outline: state.isFocused ? "1px solid #F79A20" : "none",
        "&:hover": {
          border: "1px solid #F79A20",
        },
        cursor: state?.isDisabled ? "not-allowed !important" : "pointer",
      };
    },
    placeholder: (provided: any) => ({
      ...provided,
      fontSize: "0.8rem",
    }),
    menu: (provided: any) => ({
      ...provided,
      width: width ? width : 240,
      fontSize: "0.8rem",
      zIndex: 9999,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      color: state.isSelected
        ? "white"
        : state.data.label === "Loading More Categories ..." && "black",
      backgroundColor:
        state.data.label === "Loading More Categories ..." && "#F3F4F6",
      fontSize:
        state.data.label === "Loading More Categories ..."
          ? "0.9rem"
          : "0.8rem",
      cursor: "pointer",
      background: state.isSelected ? "#F59E0BCC" : "",
      opacity: state.data.label === "Loading More Categories ..." ? 0.5 : 1,
    }),
    menuPortal: (provided: any) => ({
      ...provided,
      zIndex: 10000,
    }),
  };
  console.log(defaultOptions);

  return (
    <>
      <div
        className={`flex flex-col gap-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${cs ? cs : " w-full"}`}
      >
        {label && (
          <label
            htmlFor={name}
            className={`block text-sm font-medium text-grayish ${labelClassName || ""}`}
          >
            {isRequired && <span className="text-red-500">* </span>}
            {tooltip ? (
              <FormText
                className="text-semibold font-medium"
                text={label}
                infoText={tooltip}
              />
            ) : (
              label
            )}
          </label>
        )}
        {icon ? (
          <AsyncSelect
            cacheOptions={false}
            defaultOptions={options}
            className={`${className}`}
            onBlur={onBlur}
            onFocus={onFocus}
            maxMenuHeight={optionMenuHeight}
            value={value || null}
            styles={customStyles}
            isLoading={isLoading}
            loadOptions={loadOptions}
            placeholder={placeholder}
            isDisabled={disabled}
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : undefined
            }
            menuPosition="fixed"
            onChange={onChange}
            isMulti={isMulti}
            onMenuScrollToBottom={handleMenuScrollToBottom}
          />
        ) : (
          <AsyncSelect
            cacheOptions={false}
            defaultOptions={options}
            defaultValue={null}
            isMulti={isMulti}
            className={`${className}`}
            onBlur={onBlur}
            onFocus={onFocus}
            maxMenuHeight={optionMenuHeight}
            styles={customStyles}
            loadOptions={loadOptions}
            isLoading={isLoading}
            onChange={onChange}
            value={value || null}
            inputValue={inputValue}
            onInputChange={(newValue, { action }) => {
              if (action === "input-change" && onSearchHandler) {
                onSearchHandler(newValue);
              }
            }}
            name={name}
            placeholder={placeholder}
            isDisabled={disabled}
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : undefined
            }
            menuPosition="fixed"
            onMenuOpen={onMenuOpen}
            onMenuScrollToBottom={handleMenuScrollToBottom}
          />
        )}
        {error && touched && (
          <p className="text-xs font-semibold text-red-500 mt-2">{error}</p>
        )}
      </div>
    </>
  );
}

export default GlobalReactAsyncSelect;
