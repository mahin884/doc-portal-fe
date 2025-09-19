// components/form-utils/compact-forms/compact-input.jsx
"use client";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BaseFormField from "../base-form-field";

/**
 * CompactInput - A space-efficient form input with floating label
 * 
 * Features:
 * - Floating label that moves to top border
 * - Support for prefix/suffix icons or text
 * - Form integration via control prop
 * - Direct usage without form via value/onChange
 * - Error state handling
 * 
 * @example
 * // With react-hook-form
 * <CompactInput
 *   control={control}
 *   name="email"
 *   label="Email"
 *   placeholder="Enter email"
 *   prefix={<Mail className="h-4 w-4" />}
 * />
 * 
 * // Direct usage
 * <CompactInput
 *   label="Phone"
 *   value={phone}
 *   onChange={(e) => setPhone(e.target.value)}
 *   prefix="+880"
 * />
 */
const CompactInput = forwardRef(({
  // Form integration props
  control,
  name,
  
  // Label and display props
  label,
  placeholder,
  description,
  required,
  disabled,
  
  // Input configuration
  type = "text",
  
  // Styling props
  className,
  labelClassName,
  inputClassName,
  containerClassName,
  
  // Prefix/Suffix
  prefix,
  suffix,
  
  // Event handlers
  onValueChange,
  transform,
  
  // Direct usage props (without form)
  value,
  onChange,
  error,
  
  // Rest props passed to input
  ...props
}, ref) => {
  // If using with form control, wrap with BaseFormField
  if (control && name) {
    return (
      <BaseFormField
        control={control}
        name={name}
        label=""  // We handle label internally
        description={description}
        required={required}
        disabled={disabled}
        className={containerClassName}
      >
        {({ field, fieldState, disabled: isDisabled }) => (
          <CompactInputInternal
            ref={ref}
            label={label}
            placeholder={placeholder}
            type={type}
            disabled={isDisabled}
            className={className}
            inputClassName={inputClassName}
            labelClassName={labelClassName}
            prefix={prefix}
            suffix={suffix}
            error={fieldState?.error?.message}
            value={field.value}
            onChange={(e) => {
              const newValue = transform?.output 
                ? transform.output(e.target.value) 
                : e.target.value;
              
              field.onChange(newValue);
              onValueChange?.(newValue);
            }}
            {...props}
          />
        )}
      </BaseFormField>
    );
  }
  
  // Direct usage without form
  return (
    <CompactInputInternal
      ref={ref}
      label={label}
      placeholder={placeholder}
      type={type}
      disabled={disabled}
      className={className}
      inputClassName={inputClassName}
      labelClassName={labelClassName}
      containerClassName={containerClassName}
      prefix={prefix}
      suffix={suffix}
      error={error}
      value={value}
      onChange={(e) => {
        const newValue = transform?.output 
          ? transform.output(e.target.value) 
          : e.target.value;
        
        onChange?.(e);
        onValueChange?.(newValue);
      }}
      {...props}
    />
  );
});

// Internal component that handles the actual rendering
const CompactInputInternal = forwardRef(({
  label,
  error,
  className,
  inputClassName,
  labelClassName,
  containerClassName,
  prefix,
  suffix,
  disabled,
  ...props
}, ref) => {
  return (
    <div className={cn("relative group", containerClassName)}>
      {label && (
        <Label 
          className={cn(
            "absolute left-3 top-0 -translate-y-1/2 bg-background px-1",
            "text-xs text-muted-foreground z-10",
            "transition-colors duration-200",
            "group-focus-within:text-primary",
            disabled && "opacity-50",
            error && "text-destructive",
            labelClassName
          )}
        >
          {label}
        </Label>
      )}
      <div className="relative">
        {prefix && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {prefix}
          </div>
        )}
        <Input
          ref={ref}
          disabled={disabled}
          className={cn(
            "h-10 pt-2 transition-all duration-200",
            "border-input",
            "focus:border-primary focus:ring-1 focus:ring-primary/20",
            "hover:border-primary/50",
            prefix && (typeof prefix === 'string' ? `pl-${8 + prefix.length}` : "pl-10"),
            suffix && (typeof suffix === 'string' ? `pr-${8 + suffix.length}` : "pr-10"),
            error && "border-destructive focus:border-destructive focus:ring-destructive/20",
            disabled && "opacity-50 cursor-not-allowed",
            inputClassName
          )}
          {...props}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {suffix}
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-destructive mt-1 animate-in fade-in slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
});

CompactInput.displayName = "CompactInput";
CompactInputInternal.displayName = "CompactInputInternal";

export default CompactInput;
