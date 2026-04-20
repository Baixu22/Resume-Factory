"use client";

import React, { useCallback, useState, useEffect } from "react";
import { IDockviewPanelHeaderProps } from "dockview-react";
import { PanelRight, ExternalLink, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  isPanelFloating,
  toggleFloatOrDock,
  canHide,
  hidePanel,
} from "@/components/dockview/usePanelManager";
import { cn } from "@/lib/utils";

/**
 * Custom Dockview tab — streamlined interaction:
 *
 * - Status dot: visual indicator (docked = subtle, floating = highlighted)
 * - Float/dock button: ExternalLink (float) / PanelRight (dock-back)
 * - Close (X) button: hides the panel; only shown when 2+ panels visible
 * - Double-click: toggle float/dock
 */
const CustomTab: React.FC<IDockviewPanelHeaderProps> = ({
  api: panelApi,
  containerApi,
}) => {
  const title = panelApi.title || panelApi.id;
  const panelId = panelApi.id;

  // Use state + polling to ensure reactivity (dockview events may not all be public)
  const [floating, setFloating] = useState(() =>
    isPanelFloating(containerApi, panelId)
  );
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    const update = () => {
      setFloating(isPanelFloating(containerApi, panelId));
      // Can close only if there are 2+ panels present in the layout
      const panels = containerApi.panels;
      setCanClose(panels.length > 1);
    };

    update();
    const interval = setInterval(update, 300);
    return () => clearInterval(interval);
  }, [containerApi, panelId]);

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleFloatOrDock(containerApi, panelId);
    },
    [containerApi, panelId]
  );

  const handleClose = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (canHide(containerApi, panelId)) {
        hidePanel(containerApi, panelId);
      }
    },
    [containerApi, panelId]
  );

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            onDoubleClick={(e) => {
              e.stopPropagation();
              toggleFloatOrDock(containerApi, panelId);
            }}
            className={cn(
              "group relative flex items-center gap-1.5 pl-2.5 pr-1.5 h-full select-none",
              "transition-all duration-150",
              "hover:ring-1 hover:ring-primary/20 hover:ring-offset-1 hover:ring-offset-background",
              "rounded-t-md",
              floating && "bg-primary/5"
            )}
          >
            {/* Status dot */}
            <span
              className={cn(
                "shrink-0 w-1.5 h-1.5 rounded-full transition-colors duration-200",
                floating
                  ? "bg-primary shadow-[0_0_6px_hsl(var(--primary)/0.4)]"
                  : "bg-primary/50 shadow-[0_0_4px_hsl(var(--primary)/0.15)]"
              )}
            />

            {/* Title */}
            <span
              className={cn(
                "truncate max-w-[120px] text-xs font-medium transition-colors",
                floating
                  ? "text-foreground"
                  : "text-foreground/80 group-hover:text-foreground"
              )}
            >
              {title}
            </span>

            {/* Float/dock button */}
            <button
              onClick={handleToggle}
              className={cn(
                "flex items-center justify-center w-5 h-5 rounded-sm transition-all duration-150 shrink-0",
                "text-muted-foreground/50 hover:text-foreground hover:bg-muted",
                floating
                  ? "text-primary/70 hover:text-primary hover:bg-primary/8"
                  : ""
              )}
            >
              {floating ? (
                <PanelRight className="w-3 h-3" />
              ) : (
                <ExternalLink className="w-3 h-3" />
              )}
            </button>

            {/* Close button — only shown when 2+ panels visible */}
            {canClose && (
              <button
                onClick={handleClose}
                className={cn(
                  "flex items-center justify-center w-5 h-5 rounded-sm transition-all duration-150 shrink-0",
                  "text-muted-foreground/30 hover:text-red-500 hover:bg-red-500/10"
                )}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={4} className="text-[11px]">
          {floating ? "收回到主区域" : "浮出为独立窗口"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default CustomTab;
