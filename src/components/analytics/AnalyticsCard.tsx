"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Analytics 卡片通用外壳
 * -----------------------------------------------------------------------------
 * 统一 Analytics 页面 3 个卡片的视觉样式：圆角 + 边框 + header 分隔 + padding。
 */

export interface AnalyticsCardProps {
  icon: React.ReactNode;
  iconBg?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function AnalyticsCard({
  icon,
  iconBg = "bg-primary/10 text-primary",
  title,
  description,
  action,
  children,
  className,
}: AnalyticsCardProps) {
  return (
    <section
      className={cn(
        "rounded-[22px] border border-border/55 bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--muted)/0.22)_100%)] shadow-[0_20px_50px_-34px_rgba(15,23,42,0.22)] overflow-hidden backdrop-blur-sm",
        className,
      )}
    >
      <header className="flex items-center gap-3 px-5 py-4 border-b border-border/45 bg-background/78">
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-[13px] shrink-0 ring-1 ring-inset ring-black/5 dark:ring-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
            iconBg,
          )}
        >
          {icon}
        </span>
        <div className="flex-1 min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight truncate text-foreground">{title}</h2>
          {description && (
            <p className="text-[12px] text-muted-foreground/78 truncate mt-0.5">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className="px-5 py-5">{children}</div>
    </section>
  );
}
