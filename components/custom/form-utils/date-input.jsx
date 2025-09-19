// components/form-utils/date-input.jsx
"use client";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import BaseFormField from "./base-form-field";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";

const DateInput = ({
  control,
  name,
  label,
  description,
  placeholder,
  required,
  disabled,
  className,
  labelClassName,
  inputClassName,
  minDate,
  maxDate,
  onValueChange,
  // For direct usage without form
  value: propValue,
  onChange: propOnChange,
  Icon = CalendarIcon,
  ...props
}) => {
  const [open, setOpen] = useState(false);

  // Handle change event
  const handleSelect = (date, field) => {
    if (field) {
      field.onChange(date);
    } else if (propOnChange) {
      propOnChange(date);
    }

    onValueChange?.(date);
    setOpen(false);
  };

  const renderDateInput = ({ field, disabled: isDisabled }) => {
    // Get value from either form field or direct props
    const value = field ? field.value : propValue;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground",
              inputClassName
            )}
            disabled={isDisabled}
          >
            <Icon className="mr-2 h-4 w-4" />
            {value ? (
              format(new Date(value), "PPP")
            ) : (
              <span>{placeholder || "Pick a date"}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value ? new Date(value) : undefined}
            onSelect={(date) => handleSelect(date, field)}
            disabled={(date) =>
              (minDate &&
                date < new Date(new Date(minDate).toDateString())) ||
              (maxDate && date > new Date(new Date(maxDate).toDateString()))
            }
            initialFocus
            {...props}
          />
        </PopoverContent>
      </Popover>
    );
  };

  return (
    <BaseFormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      labelClassName={labelClassName}
      value={propValue}
      onChange={propOnChange}
    >
      {renderDateInput}
    </BaseFormField>
  );
};

export default DateInput;