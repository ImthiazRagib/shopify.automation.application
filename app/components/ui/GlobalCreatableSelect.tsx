'use client';
import FormText from './FormText';
import CreatableSelect from 'react-select/creatable';
import AsyncCreatableSelect from 'react-select/async-creatable';

type Option = {label: string; value: string; isDisabled?: boolean};

interface Props {
  label?: string;
  labelClassName?: string;
  name?: string;
  options?: Option[];
  icon?: boolean;
  value?: any;
  placeholder?: string;
  disabled?: boolean;
  tooltip?: string;
  width?: string;
  error?: string;
  className?: string;
  cs?: string;
  touched?: boolean;
  backgroundColor?: string;
  isMulti?: boolean;
  isRequired?: boolean;
  optionMenuHeight?: number;
  handleMenuScrollToBottom?: () => void;
  loadOptions?: any;
  onSearchHandler?: Function;
  defaultOptions?: Option[];
  inputValue?: string;
  onChange?: any;
  onBlur?: (event: React.FocusEvent<Element>) => void;
  onFocus?: (event: React.FocusEvent<Element>) => void;
  onCreateOption?: any;
}

function GlobalCreatableSelect({
  icon = false,
  label,
  labelClassName,
  className,
  name,
  value,
  options,
  onChange,
  placeholder,
  disabled = false,
  tooltip = '',
  width,
  onBlur,
  error = '',
  onFocus,
  cs,
  touched = false,
  backgroundColor = '',
  isMulti = false,
  isRequired = false,
  optionMenuHeight = 120,
  handleMenuScrollToBottom,
  loadOptions,
  onSearchHandler,
  defaultOptions,
  inputValue,
  onCreateOption,
}: Props) {
  const customStyles = {
    control: (provided: any, state: any) => {
      return {
        ...provided,
        minHeight: 45,
        optionMenuHeight: 45,
        fontSize: '0.8rem',
        backgroundColor: backgroundColor ? backgroundColor : '',
        width: width ? width : 240,
        border:
          error && touched
            ? '1px solid red'
            : state?.isFocused
              ? '1px solid #F79A20'
              : '1px solid #D1D5DB',
        outline: state.isFocused ? '1px solid #F79A20' : 'none',
        '&:hover': {
          border: '1px solid #F79A20',
        },
        cursor: state?.isDisabled ? 'not-allowed !important' : 'pointer',
      };
    },
    placeholder: (provided: any, state: any) => ({
      ...provided,
      fontSize: '0.8rem',
    }),
    menu: (provided: any, state: any) => ({
      ...provided,
      width: width ? width : 240,
      fontSize: '0.8rem',
      zIndex: 9999,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      color: state.isSelected
        ? 'white'
        : state.data.label === 'Loading More Tags ...' && 'black',
      backgroundColor:
        state.data.label === 'Loading More Tags ...' && '#F3F4F6',
      fontSize:
        state.data.label === 'Loading More Tags ...' ? '0.9rem' : '0.8rem',
      cursor: 'pointer',
      background: state.isSelected ? '#F59E0BCC' : '',
      Opacity: state.data.label === 'Loading More Tags ...' && 0.5,
    }),
    menuPortal: (provided: any) => ({
      ...provided,
      zIndex: 10000,
    }),
  };

  return (
    <>
      <div
        className={`flex flex-col gap-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}${cs ? cs : ' w-full'}`}>
        {label && (
          <label
            htmlFor={name}
            className={`block text-sm font-medium text-grayish ${labelClassName || ''}`}>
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
          <CreatableSelect
            className={`${className}`}
            onBlur={onBlur}
            onFocus={onFocus}
            maxMenuHeight={optionMenuHeight}
            value={value || null}
            styles={customStyles}
            options={options?.length ? options : []}
            placeholder={placeholder}
            isDisabled={disabled}
            menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
            menuPosition="fixed"
            onChange={onChange}
            onMenuScrollToBottom={handleMenuScrollToBottom}
          />
        ) : (
          <AsyncCreatableSelect
            isMulti={isMulti}
            defaultOptions={defaultOptions}
            cacheOptions={false}
            className={`${className}`}
            onBlur={onBlur}
            onFocus={onFocus}
            maxMenuHeight={optionMenuHeight}
            styles={customStyles}
            loadOptions={loadOptions}
            menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
            menuPosition="fixed"
            onChange={onChange}
            onInputChange={(e: any) => {
              onSearchHandler && onSearchHandler(e);
            }}
            value={value || []}
            name={name}
            placeholder={placeholder}
            isDisabled={disabled}
            onMenuScrollToBottom={handleMenuScrollToBottom}
            inputValue={inputValue}
            onCreateOption={onCreateOption}
          />
        )}
        {error && touched && (
          <p className="text-xs font-semibold text-red-500 mt-2">{error}</p>
        )}
      </div>
    </>
  );
}

export default GlobalCreatableSelect;
