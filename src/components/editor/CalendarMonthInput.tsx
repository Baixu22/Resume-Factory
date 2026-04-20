"use client";

import React, { useState, useMemo, useEffect } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { parse, isValid } from "date-fns";
import { useLocale } from "@/i18n/compat/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const CHEVRON_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const CalendarMonthInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  className,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const isZh = locale === "zh" || locale?.startsWith("zh");
  const currentYear = new Date().getFullYear();

  const parsed = useMemo(() => {
    if (!value) return null;
    const fmts = [
      "yyyy/MM",
      "yyyy-MM",
      "yyyy.MM",
      "yyyy/MM/dd",
      "yyyy-MM-dd",
    ];
    for (const fmt of fmts) {
      const d = parse(value, fmt, new Date());
      if (isValid(d)) return d;
    }
    return null;
  }, [value]);

  const [viewYear, setViewYear] = useState(
    parsed ? parsed.getFullYear() : currentYear
  );

  useEffect(() => {
    if (open && parsed) setViewYear(parsed.getFullYear());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = 1950; y <= currentYear + 10; y++) arr.push(y);
    return arr;
  }, [currentYear]);

  const monthLabels = isZh
    ? Array.from({ length: 12 }, (_, i) => `${i + 1}月`)
    : [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

  const handleSelect = (monthIndex: number) => {
    const month = (monthIndex + 1).toString().padStart(2, "0");
    onChange(`${viewYear}/${month}`);
    setOpen(false);
  };

  const display = value || placeholder;

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "flex w-full items-center rounded-md border-0 py-1.5 px-3",
            "text-foreground bg-background text-left",
            "shadow-sm ring-1 ring-inset ring-input",
            "hover:ring-primary/50 transition-shadow",
            "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary",
            "sm:text-sm sm:leading-6",
            !value && "text-muted-foreground",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
        >
          <span className="flex-1 truncate">{display}</span>
          <CalendarIcon className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start" sideOffset={4}>
        <div className="flex items-center justify-between mb-3 gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-7 p-0 shrink-0"
            onClick={() => setViewYear((y) => Math.max(1950, y - 1))}
            aria-label="Previous year"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <select
            value={viewYear}
            onChange={(e) => setViewYear(Number(e.target.value))}
            className={cn(
              "appearance-none flex-1 bg-background text-foreground text-sm font-semibold text-center",
              "border border-input rounded-md h-8 pl-2.5 pr-7 py-0 shadow-sm",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary",
              "hover:border-primary/60 hover:bg-accent/40",
              "cursor-pointer transition-colors"
            )}
            style={{
              backgroundImage: CHEVRON_BG,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.5rem center",
              backgroundSize: "12px",
            }}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {isZh ? `${y}年` : y}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-7 p-0 shrink-0"
            onClick={() =>
              setViewYear((y) => Math.min(currentYear + 10, y + 1))
            }
            aria-label="Next year"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 w-[220px]">
          {monthLabels.map((label, i) => {
            const isSelected =
              parsed?.getFullYear() === viewYear &&
              parsed?.getMonth() === i;
            const now = new Date();
            const isCurrent =
              now.getFullYear() === viewYear && now.getMonth() === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(i)}
                className={cn(
                  "h-9 rounded-md text-sm font-medium transition-colors",
                  "focus:outline-none focus:ring-2 focus:ring-primary",
                  isSelected
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : isCurrent
                      ? "bg-accent text-accent-foreground hover:bg-accent/80"
                      : "hover:bg-accent hover:text-accent-foreground text-foreground"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};
