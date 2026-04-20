"use client";

import React, { useState, useMemo } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { format, parse, isValid } from "date-fns";
import { zhCN, enUS } from "date-fns/locale";
import { useLocale } from "@/i18n/compat/client";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Inline chevron-down SVG for custom select arrow (URL-encoded)
const CHEVRON_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const BirthDatePicker: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const isZh = locale === "zh" || locale?.startsWith("zh");
  const dfLocale = isZh ? zhCN : enUS;

  const selectedDate = useMemo(() => {
    if (!value) return undefined;
    const fmts = ["yyyy-MM-dd", "yyyy/MM/dd", "yyyy/MM", "yyyy-MM"];
    for (const fmt of fmts) {
      const d = parse(value, fmt, new Date());
      if (isValid(d)) return d;
    }
    return undefined;
  }, [value]);

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(format(date, "yyyy/MM/dd"));
      setOpen(false);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center rounded-md border-0 py-1.5 px-3",
            "text-foreground bg-background text-left",
            "shadow-sm ring-1 ring-inset ring-input",
            "hover:ring-primary/50 transition-shadow",
            "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary",
            "sm:text-sm sm:leading-6",
            !value && "text-muted-foreground",
            className
          )}
        >
          <span className="flex-1 truncate">
            {selectedDate ? format(selectedDate, "yyyy/MM/dd") : placeholder}
          </span>
          <CalendarIcon className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" sideOffset={4}>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          defaultMonth={selectedDate || new Date(currentYear - 25, 0)}
          locale={dfLocale}
          formatters={{
            formatMonthCaption: (date) =>
              isZh ? `${date.getMonth() + 1}月` : format(date, "MMM", { locale: dfLocale }),
            formatYearCaption: (date) =>
              isZh ? `${date.getFullYear()}年` : `${date.getFullYear()}`,
            formatWeekdayName: (date) =>
              isZh ? ["日", "一", "二", "三", "四", "五", "六"][date.getDay()] : format(date, "EEEEEE", { locale: dfLocale }),
          }}
          captionLayout="dropdown-buttons"
          fromYear={1940}
          toYear={currentYear}
          className="p-3"
          classNames={{
            months:
              "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
            month: "space-y-4",
            caption:
              "flex justify-center pt-1 pb-1 relative items-center gap-2",
            caption_label: "hidden",
            caption_dropdowns: "flex items-center gap-1.5",
            dropdown: cn(
              "appearance-none",
              "bg-background text-foreground text-sm font-medium",
              "border border-input rounded-md",
              "h-8 pl-2.5 pr-7 py-0",
              "shadow-sm",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary",
              "hover:border-primary/60 hover:bg-accent/40",
              "cursor-pointer transition-colors"
            ),
            dropdown_month:
              "relative [&>span]:hidden [&>select]:min-w-[5.5rem]",
            dropdown_year:
              "relative [&>span]:hidden [&>select]:min-w-[5rem]",
            vhidden: "sr-only",
            nav: "space-x-1 flex items-center",
            nav_button: cn(
              buttonVariants({ variant: "outline" }),
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
            ),
            nav_button_previous: "absolute left-1",
            nav_button_next: "absolute right-1",
            table: "w-full border-collapse space-y-1",
            head_row: "flex",
            head_cell:
              "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
            row: "flex w-full mt-2",
            cell: cn(
              "h-9 w-9 text-center text-sm p-0 relative",
              "focus-within:relative focus-within:z-20"
            ),
            day: cn(
              buttonVariants({ variant: "ghost" }),
              "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
            ),
            day_selected:
              "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
            day_today: "bg-accent text-accent-foreground",
            day_outside: "text-muted-foreground opacity-50",
            day_disabled: "text-muted-foreground opacity-50",
            day_hidden: "invisible",
          }}
          components={{
            IconLeft: () => <ChevronLeft className="h-4 w-4" />,
            IconRight: () => <ChevronRight className="h-4 w-4" />,
          }}
          styles={{
            dropdown: {
              backgroundImage: CHEVRON_BG,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.5rem center",
              backgroundSize: "12px",
            },
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
