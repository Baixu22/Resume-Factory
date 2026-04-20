"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  hintTooShort?: string;
  hintTooLong?: string;
  hintNonDigit?: string;
}

export const PhoneInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  className,
  hintTooShort,
  hintTooLong,
  hintNonDigit,
}) => {
  const trimmed = (value || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  const hasNonDigit = trimmed.length > 0 && /[^\d\s\-+()]/.test(trimmed);
  const shouldValidate = digits.length > 9;
  const isValid = !hasNonDigit && digits.length === 11;
  const isTooShort = !hasNonDigit && shouldValidate && digits.length < 11;
  const isTooLong = !hasNonDigit && digits.length > 11;

  const hintText = hasNonDigit
    ? hintNonDigit
    : isTooShort
      ? hintTooShort
      : isTooLong
        ? hintTooLong
        : null;

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "block w-full rounded-md border-0 py-1.5 px-3",
          "text-foreground bg-background",
          "shadow-sm ring-1 ring-inset",
          "placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary",
          "sm:text-sm sm:leading-6",
          hasNonDigit
            ? "ring-red-500/60"
            : shouldValidate
              ? isValid
                ? "ring-emerald-500/50"
                : "ring-amber-500/50"
              : "ring-input",
          className
        )}
      />
      {hintText && (
        <span
          className={cn(
            "absolute right-0 top-full mt-0.5",
            "text-[11px] leading-none text-amber-500 whitespace-nowrap",
            "pointer-events-none"
          )}
        >
          {hintText}
        </span>
      )}
    </div>
  );
};
