"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CalendarMonthInput } from "./CalendarMonthInput";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const SEPARATOR = " - ";
const PRESENT_VALUES = ["至今", "Present", "Now"];

const isPresentValue = (s: string) =>
  PRESENT_VALUES.some((p) => s === p || s.includes(p));

export const CalendarMonthRangeInput: React.FC<Props> = ({
  value,
  onChange,
  className,
}) => {
  const [startValue, endValue] = (() => {
    if (!value) return ["", ""];
    if (value.includes(SEPARATOR)) {
      const parts = value.split(SEPARATOR);
      return [parts[0] || "", parts[1] || ""];
    }
    return [value, ""];
  })();

  const endIsPresent = isPresentValue(endValue);

  const handleStartChange = (newStart: string) => {
    if (!newStart && !endValue) {
      onChange("");
      return;
    }
    onChange(`${newStart}${SEPARATOR}${endValue}`);
  };

  const handleEndChange = (newEnd: string) => {
    if (!startValue && !newEnd) {
      onChange("");
      return;
    }
    onChange(`${startValue}${SEPARATOR}${newEnd}`);
  };

  return (
    <div className={cn("flex items-center gap-2 w-full", className)}>
      <div className="flex-1 min-w-0">
        <CalendarMonthInput
          value={startValue}
          onChange={handleStartChange}
        />
      </div>
      <span className="text-muted-foreground shrink-0">-</span>
      <div className="flex-1 min-w-0">
        {endIsPresent ? (
          <div
            className={cn(
              "flex w-full items-center rounded-md border-0 py-1.5 px-3",
              "text-muted-foreground bg-background",
              "shadow-sm ring-1 ring-inset ring-input",
              "sm:text-sm sm:leading-6 opacity-60 cursor-not-allowed"
            )}
          >
            <span className="flex-1 truncate">{endValue}</span>
          </div>
        ) : (
          <CalendarMonthInput
            value={endValue}
            onChange={handleEndChange}
          />
        )}
      </div>
    </div>
  );
};
