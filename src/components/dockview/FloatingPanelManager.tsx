"use client";

import React, { useMemo } from "react";
import { useDockviewApi } from "@/components/dockview/DockviewApiContext";
import {
  toggleFloatOrDock,
  isPanelFloating,
  PANEL_TITLES,
  type PanelId,
} from "@/components/dockview/usePanelManager";
import {
  Settings,
  FileText,
  Eye,
  PanelRight,
  ExternalLink,
  Combine,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const PANEL_ICONS: Record<PanelId, React.ReactNode> = {
  sidebar: <Settings className="w-3 h-3" />,
  editor: <FileText className="w-3 h-3" />,
  preview: <Eye className="w-3 h-3" />,
};

/**
 * Floating panel manager — appears in top-right corner when panels are floating.
 *
 * Shows per-panel toggle (dock-back / float) + a "dock all" button.
 * No "reset to default" here — that's in the EditorHeader menu.
 */
const FloatingPanelManager: React.FC = () => {
  const api = useDockviewApi();

  const panelStates = useMemo(() => {
    if (!api) return [];
    return (["sidebar", "editor", "preview"] as PanelId[]).map((id) => ({
      id,
      title: PANEL_TITLES[id],
      icon: PANEL_ICONS[id],
      floating: isPanelFloating(api, id),
    }));
  }, [api]);

  const floatingCount = panelStates.filter((p) => p.floating).length;

  // Don't render if no panels are floating
  if (floatingCount === 0) return null;

  const handleDockAll = () => {
    if (!api) return;
    panelStates.forEach((p) => {
      if (p.floating) {
        toggleFloatOrDock(api, p.id);
      }
    });
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div
        className={cn(
          "fixed top-16 right-4 z-[60] flex items-center gap-0.5",
          "px-1.5 py-1 rounded-xl",
          "bg-background/80 backdrop-blur-md border border-border/50",
          "shadow-lg shadow-black/5"
        )}
      >
        {panelStates
          .filter((p) => p.floating)
          .map((panel) => (
            <Tooltip key={panel.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => {
                    if (api) toggleFloatOrDock(api, panel.id);
                  }}
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all duration-150",
                    "text-xs font-medium",
                    "bg-primary/8 text-foreground hover:bg-primary/15"
                  )}
                >
                  {panel.icon}
                  <span className="hidden sm:inline">{panel.title}</span>
                  <PanelRight className="w-3 h-3" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={4} className="text-[11px]">
                收回{panel.title}
              </TooltipContent>
            </Tooltip>
          ))}

        {/* Divider — only show if there are floating panels */}
        {floatingCount > 1 && (
          <>
            <div className="w-px h-4 bg-border/50 mx-0.5" />

            {/* Dock all button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleDockAll}
                  className={cn(
                    "flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-150",
                    "text-muted-foreground/60 hover:text-foreground hover:bg-muted",
                    "hover:ring-1 hover:ring-primary/15"
                  )}
                >
                  <Combine className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={4} className="text-[11px]">
                全部收回
              </TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </TooltipProvider>
  );
};

export default FloatingPanelManager;
