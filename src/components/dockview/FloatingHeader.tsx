"use client";

import React, { useCallback, useState, useEffect } from "react";
import { IDockviewHeaderActionsProps } from "dockview-react";
import { PanelRight, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toggleFloatOrDock, canHide, hidePanel } from "@/components/dockview/usePanelManager";
import { cn } from "@/lib/utils";

/**
 * Header actions for floating groups.
 *
 * - "收回" button: docks the panel back to the main area
 * - Close (X) button: hides the panel; only shown when 2+ panels visible
 */
const FloatingHeaderActions: React.FC<IDockviewHeaderActionsProps> = ({
  containerApi,
  group,
}) => {
  const [isFloating, setIsFloating] = useState(
    () => group.api.location.type === "floating"
  );
  const [canClose, setCanClose] = useState(false);
  const activePanel = group.panels[0];

  useEffect(() => {
    const update = () => {
      setIsFloating(group.api.location.type === "floating");
      const panels = containerApi.panels;
      setCanClose(panels.length > 1);
    };

    update();
    const interval = setInterval(update, 300);
    return () => clearInterval(interval);
  }, [containerApi, group]);

  const handleDock = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (activePanel) {
        toggleFloatOrDock(containerApi, activePanel.id);
      }
    },
    [containerApi, activePanel]
  );

  const handleClose = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (activePanel && canHide(containerApi, activePanel.id)) {
        hidePanel(containerApi, activePanel.id as "sidebar" | "editor" | "preview");
      }
    },
    [containerApi, activePanel]
  );

  if (!isFloating) {
    return null;
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center gap-1.5 h-full px-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleDock}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-md transition-all duration-150",
                "text-xs font-medium",
                "bg-primary/6 hover:bg-primary/12",
                "text-muted-foreground/70 hover:text-foreground"
              )}
            >
              <PanelRight className="w-3 h-3" />
              <span>收回</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6} className="text-[11px]">
            收回到主区域
          </TooltipContent>
        </Tooltip>

        {/* Close button — only shown when 2+ panels visible */}
        {canClose && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleClose}
                className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-md transition-all duration-150",
                  "text-muted-foreground/40 hover:text-red-500 hover:bg-red-500/10"
                )}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6} className="text-[11px]">
              关闭面板
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
};

export default FloatingHeaderActions;
