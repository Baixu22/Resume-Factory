"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SuggestOption {
  label: string;
  value: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: SuggestOption[];
  placeholder?: string;
  className?: string;
}

export const SuggestInput: React.FC<Props> = ({
  value,
  onChange,
  options,
  placeholder,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const isExactMatch = options.some((o) => o.value === value);

  const filtered = useMemo(() => {
    if (!value || value.trim() === "") return options;
    const q = value.toLowerCase().trim();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
  }, [value, options]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = useCallback(
    (val: string) => {
      onChange(val);
      setOpen(false);
      setActiveIdx(-1);
    },
    [onChange]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((p) => Math.min(p + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((p) => Math.max(p - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      select(filtered[activeIdx].value);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIdx(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        placeholder={placeholder}
        className={cn(
          "block w-full rounded-md border-0 py-1.5 px-3",
          "text-foreground bg-background",
          "shadow-sm ring-1 ring-inset ring-input",
          "placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary",
          "sm:text-sm sm:leading-6",
          className
        )}
      />
      <AnimatePresence>
        {open && !isExactMatch && filtered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={cn(
              "absolute z-50 mt-1.5 w-full",
              "bg-popover border border-border rounded-lg shadow-lg",
              "max-h-[200px] overflow-y-auto",
              "py-1"
            )}
          >
            {filtered.map((o, i) => (
              <div
                key={`${o.value}-${i}`}
                onMouseDown={() => select(o.value)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 cursor-pointer",
                  "text-sm text-foreground",
                  "transition-colors duration-75",
                  i === activeIdx ? "bg-accent" : "hover:bg-accent/50"
                )}
              >
                <span className="truncate">{o.label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
