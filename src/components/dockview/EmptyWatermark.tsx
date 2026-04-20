"use client";

import React from "react";
import { IWatermarkPanelProps } from "dockview-react";
import { RotateCcw, LayoutGrid, PanelRight } from "lucide-react";
import { resetToDefaultLayout } from "@/components/dockview/usePanelManager";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Watermark component shown when the docked area is empty.
 * Provides a prominent "restore default layout" action.
 */
const EmptyWatermark: React.FC<IWatermarkPanelProps> = ({ containerApi }) => {
  const hasFloatingPanels = containerApi.groups.some(
    (g) => g.api.location.type === "floating"
  );

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center h-full w-full",
        "bg-background text-muted-foreground"
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center gap-5 p-10 rounded-2xl",
          "bg-background/80 backdrop-blur-sm border border-border/50",
          "shadow-xl shadow-black/5"
        )}
      >
        {/* Icon with primary accent */}
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/8">
          <LayoutGrid className="w-8 h-8 text-primary/50" />
        </div>

        {/* Title */}
        <div className="text-center space-y-2">
          <h3 className="text-sm font-semibold text-foreground/90">
            {hasFloatingPanels ? "所有面板已浮出" : "布局区域为空"}
          </h3>
          <p className="text-xs text-muted-foreground/70 max-w-[240px] leading-relaxed">
            {hasFloatingPanels
              ? "面板已浮出到窗口上方，点击下方按钮将它们归位到默认并列布局"
              : "点击下方按钮恢复默认布局"}
          </p>
        </div>

        {/* Primary action button */}
        <Button
          variant="default"
          size="sm"
          className="gap-2 text-xs shadow-sm"
          onClick={() => resetToDefaultLayout(containerApi)}
        >
          <PanelRight className="w-3.5 h-3.5" />
          恢复默认布局
        </Button>
      </div>
    </div>
  );
};

export default EmptyWatermark;
