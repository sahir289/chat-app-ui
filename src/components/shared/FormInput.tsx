"use client";

import React, { ChangeEvent, useId } from "react";
import { ControllerRenderProps } from "react-hook-form";

interface FormInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onBlur' | 'value' | 'name' | 'ref'> {
  field?: ControllerRenderProps<any, any>;
  id?: string;
  type?: string;
  label?: string;
  labelRequired?: boolean;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  maxLength?: number;
  className?: string;
  customOnChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  name?: string;
}

export function FormInput({
  field,
  id,
  type = "text",
  label,
  labelRequired = false,
  placeholder,
  error,
  disabled = false,
  required = false,
  autoComplete,
  maxLength,
  className = "",
  customOnChange,
  icon,
  value: controlledValue,
  onChange: controlledOnChange,
  onBlur: controlledOnBlur,
  name: controlledName,
  suppressHydrationWarning,
  ...props
}: FormInputProps) {
  // Use field if provided (react-hook-form), otherwise use controlled props
  const isUsingField = !!field;
  const generatedId = useId();
  const inputValue = isUsingField ? field.value : (controlledValue ?? "");
  const inputId = id || (isUsingField ? field.name : generatedId);
  const inputName = isUsingField ? field.name : controlledName;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (customOnChange) {
      customOnChange(e);
    }
    if (isUsingField) {
      field.onChange(e.target.value);
    } else if (controlledOnChange) {
      controlledOnChange(e);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (isUsingField) {
      field.onBlur();
    } else if (controlledOnBlur) {
      controlledOnBlur(e);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium tracking-[-0.012em] text-[#292555]/85">
          {label} {labelRequired && <span className="text-rose-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          type={type}
          value={inputValue}
          onBlur={handleBlur}
          onChange={handleChange}
          name={inputName}
          ref={isUsingField ? field.ref : undefined}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          suppressHydrationWarning={suppressHydrationWarning ?? true}
          className={`w-full rounded-xl border ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-[#292555]/15 focus:border-[var(--color-primary)] focus:ring-[#292555]/15'} bg-white ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 text-[15px] leading-6 text-[#292555] placeholder:text-[#292555]/40 shadow-sm transition-all focus:outline-none focus:ring-4 ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-[13px] leading-5 text-red-600">{error}</p>
      )}
    </div>
  );
}

