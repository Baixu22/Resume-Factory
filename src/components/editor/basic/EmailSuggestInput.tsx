"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const EMAIL_DOMAINS = [
  {
    domain: "@qq.com", label: "QQ邮箱", letter: "Q", color: "#FF7A00",
    iconUrl: "https://qc4n.bigmodel.cn/imageF0Rw_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609177&Signature=R9mF431%2B%2BbCnUzRHc0b8v4DP94Y%3D",
  },
  {
    domain: "@163.com", label: "网易163", letter: "163", color: "#D93025",
    iconUrl: "https://qc4n.bigmodel.cn/imagekOHB_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609217&Signature=r9TSJmbW3Niz01Uug%2FhCPc%2Flh6o%3D",
  },
  {
    domain: "@126.com", label: "网易126", letter: "126", color: "#47A83E",
    iconUrl: "https://qc4n.bigmodel.cn/imageIMOb_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609313&Signature=6EGsZyiLZHLbIxgMQ7ceUZcD3dg%3D",
  },
  {
    domain: "@gmail.com", label: "Gmail", letter: "G", color: "#EA4335",
    iconUrl: "https://qc4n.bigmodel.cn/imagesZFW_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609260&Signature=YF7VX0BfeJIn%2FdsyJIyUTp7ptYQ%3D",
  },
  {
    domain: "@outlook.com", label: "Outlook", letter: "O", color: "#0078D4",
    iconUrl: "https://qc4n.bigmodel.cn/imageiTcq_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609289&Signature=NPKp7kvZMicg%2Fuja6BxtJEyJ6xY%3D",
  },
  {
    domain: "@foxmail.com", label: "Foxmail", letter: "F", color: "#E01E26",
    iconUrl: "https://qc4n.bigmodel.cn/imagejxxk_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609904&Signature=T%2B1GHe7qoiy5BwkkB1ORs7d8EwI%3D",
  },
  {
    domain: "@hotmail.com", label: "Hotmail", letter: "H", color: "#0078D4",
    iconUrl: "https://qc4n.bigmodel.cn/imagesOed_searched_original.png?UCloudPublicKey=TOKEN_3f4277c6-f8d6-41a9-968b-dbfa0994d483&Expires=1807609289&Signature=gWXa8SLWBPql5oODpSoNpCqVneo%3D",
  },
  {
    domain: "@yahoo.com", label: "Yahoo", letter: "Y", color: "#6001D2",
    iconUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiByeD0iNiIgZmlsbD0iIzYwMDFEMiIvPgo8cGF0aCBkPSJNMTIgNkM5Ljc5IDYgOCA3Ljc5IDggMTBTOS43OSAxNiAxMiAxNlMxNiAxNC4yMSAxNiAxMlMxNC4yMSA2IDEyIDZaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K",
  },
  {
    domain: "@icloud.com", label: "iCloud", letter: "iC", color: "#3B82F6",
    iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%233693F5'/%3E%3Cpath d='M18 16H8.5C6.57 16 5 14.43 5 12.5c0-1.58 1.06-2.9 2.5-3.33C7.67 7.27 9.38 6 11.5 6c1.16 0 2.22.47 2.98 1.22C15.21 6.47 16.18 6 17.25 6 19.32 6 21 7.68 21 9.75c0 .3-.04.6-.1.88C22.14 11.08 23 12.12 23 13.35c0 1.46-1.2 2.65-2.67 2.65H18z' fill='white'/%3E%3C/svg%3E",
  },
  {
    domain: "@sina.com", label: "新浪邮箱", letter: "S", color: "#E6162D",
    iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%23E6162D'/%3E%3Cpath d='M12 6.5c-4 0-7.5 2.8-7.5 5.5s3.5 5.5 7.5 5.5 7.5-2.8 7.5-5.5S16 6.5 12 6.5zm0 9c-2.49 0-4.5-1.57-4.5-3.5S9.51 8.5 12 8.5s4.5 1.57 4.5 3.5-2.01 3.5-4.5 3.5zm0-5.5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z' fill='white'/%3E%3C/svg%3E",
  },
];

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const EmailSuggestInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!value || value.trim() === "") return [];
    const atIndex = value.indexOf("@");
    if (atIndex === -1) {
      return EMAIL_DOMAINS.map((d) => ({ ...d, full: value.trim() + d.domain }));
    }
    const prefix = value.substring(0, atIndex);
    const partial = value.substring(atIndex).toLowerCase();
    if (!prefix) return [];
    if (EMAIL_DOMAINS.some((d) => d.domain === partial)) return [];
    return EMAIL_DOMAINS.filter((d) => d.domain.startsWith(partial) && d.domain !== partial).map(
      (d) => ({ ...d, full: prefix + d.domain })
    );
  }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = useCallback(
    (email: string) => {
      onChange(email);
      setOpen(false);
      setActiveIdx(-1);
    },
    [onChange]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((p) => Math.min(p + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((p) => Math.max(p - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      select(suggestions[activeIdx].full);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const isValid = !!value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const hasInput = !!value && value.trim().length > 0;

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
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onKeyDown={onKey}
        placeholder={placeholder}
        className={cn(
          "block w-full rounded-md border-0 py-1.5 px-3",
          "text-foreground bg-background",
          "shadow-sm ring-1 ring-inset",
          "placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary",
          "sm:text-sm sm:leading-6",
          hasInput
            ? isValid
              ? "ring-emerald-500/50"
              : "ring-amber-500/50"
            : "ring-input",
          className
        )}
      />
      <AnimatePresence>
        {open && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={cn(
              "absolute z-50 mt-1.5 w-full",
              "bg-popover border border-border rounded-lg shadow-lg",
              "max-h-[260px] overflow-y-auto",
              "py-1"
            )}
          >
            {suggestions.map((s, i) => (
              <div
                key={s.domain}
                onMouseDown={() => select(s.full)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 cursor-pointer",
                  "text-sm text-foreground",
                  "transition-colors duration-75",
                  i === activeIdx ? "bg-accent" : "hover:bg-accent/50"
                )}
              >
                <span className="w-6 h-6 rounded-md shrink-0 overflow-hidden flex items-center justify-center">
                  {s.iconUrl ? (
                    <img
                      src={s.iconUrl}
                      alt={s.label}
                      className="w-6 h-6 object-contain rounded-md"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = "none";
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = "flex";
                      }}
                    />
                  ) : null}
                  <span
                    className="w-6 h-6 rounded-md items-center justify-center text-white text-[10px] font-bold leading-none"
                    style={{
                      backgroundColor: s.color,
                      display: s.iconUrl ? "none" : "flex",
                    }}
                  >
                    {s.letter}
                  </span>
                </span>
                <span className="truncate flex-1">{s.full}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {s.label}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
