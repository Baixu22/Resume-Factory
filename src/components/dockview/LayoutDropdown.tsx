"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  RotateCcw,
  LayoutGrid,
  Eye,
  Columns2,
  Settings,
  Edit2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DockviewApi } from "dockview-react";
import {
  resetToDefaultLayout,
  cyclePanelState,
  getPanelState,
  PANEL_TITLES,
  type PanelId,
  type PanelState,
} from "@/components/dockview/usePanelManager";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

const PANEL_IDS: PanelId[] = ["sidebar", "editor", "preview"];

const PANEL_ICONS: Record<PanelId, React.ReactNode> = {
  sidebar: <Settings className="w-3.5 h-3.5" />,
  editor: <Edit2 className="w-3.5 h-3.5" />,
  preview: <Eye className="w-3.5 h-3.5" />,
};

const STATE_DOT: Record<PanelState, string> = {
  docked: "bg-primary",
  floating: "bg-sky-500",
  hidden: "bg-muted-foreground/30",
};

interface LayoutDropdownProps {
  api: DockviewApi | null;
}

/**
 * Layout control dropdown for the EditorHeader.
 * Shows real-time panel state, allows cycling each panel, and displays a
 * non-toast callout when a panel is hidden so users know where to restore it.
 */
const LayoutDropdown: React.FC<LayoutDropdownProps> = ({ api }) => {
  const t = useTranslations("editorHeader");
  const [panelStates, setPanelStates] = useState<Record<PanelId, PanelState>>({
    sidebar: "docked",
    editor: "docked",
    preview: "docked",
  });
  const [showRestoreHint, setShowRestoreHint] = useState(false);
  const prevStatesRef = useRef<Record<PanelId, PanelState>>({
    sidebar: "docked",
    editor: "docked",
    preview: "docked",
  });
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      const next: Record<PanelId, PanelState> = {
        sidebar: getPanelState(api, "sidebar"),
        editor: getPanelState(api, "editor"),
        preview: getPanelState(api, "preview"),
      };
      const prev = prevStatesRef.current;
      const justHid = PANEL_IDS.some(
        (id) => prev[id] !== "hidden" && next[id] === "hidden"
      );
      if (justHid) {
        setShowRestoreHint(true);
        if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
        hintTimerRef.current = setTimeout(() => setShowRestoreHint(false), 4000);
      }
      prevStatesRef.current = next;
      setPanelStates(next);
    };
    update();
    const interval = setInterval(update, 300);
    return () => {
      clearInterval(interval);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, [api]);

  const hiddenCount = PANEL_IDS.filter((id) => panelStates[id] === "hidden").length;
  const stateLabel: Record<PanelState, string> = {
    docked: t("docked"),
    floating: t("floating"),
    hidden: t("hidden"),
  };
  const panelTitle: Record<PanelId, string> = {
    sidebar: t("settingsPanel"),
    editor: t("editorPanel"),
    preview: t("previewPanel"),
  };

  const handleReset = useCallback(() => {
    if (api) resetToDefaultLayout(api);
  }, [api]);

  const handleCyclePanel = useCallback(
    (panelId: PanelId) => {
      if (api) cyclePanelState(api, panelId);
    },
    [api]
  );

  const handlePreset = useCallback(
    (preset: "editor-preview" | "preview-only") => {
      if (!api) return;
      api.clear();
      if (preset === "editor-preview") {
        api.addPanel({ id: "editor", component: "editor", title: PANEL_TITLES.editor, params: {} });
        api.addPanel({
          id: "preview", component: "preview", title: PANEL_TITLES.preview, params: {},
          position: { direction: "right", referencePanel: "editor" },
        });
        requestAnimationFrame(() => {
          const groups = api.groups;
          if (groups.length === 2) {
            const total = api.width;
            if (total > 0) {
              groups[0].api.setSize({ width: Math.round(total * 0.42) });
              groups[1].api.setSize({ width: Math.round(total * 0.58) });
            }
          }
        });
      } else {
        api.addPanel({ id: "preview", component: "preview", title: PANEL_TITLES.preview, params: {} });
      }
    },
    [api]
  );

  return (
    <div className="relative">
      <DropdownMenu>
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "relative h-9 gap-1.5 px-3 text-xs font-medium",
                    "text-muted-foreground hover:text-foreground",
                    "border border-border/70 rounded-lg bg-background/60",
                    "shadow-[inset_0_1px_0_0_hsl(var(--background))]",
                    "hover:border-foreground/30 hover:bg-accent/60",
                    "data-[state=open]:border-foreground/40 data-[state=open]:text-foreground data-[state=open]:bg-accent/60",
                    "transition-all duration-200"
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t("layout")}</span>
                  {hiddenCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-white ring-1 ring-background">
                      {hiddenCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={4}>
              {t("layoutManagement")}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <DropdownMenuContent align="end" className="w-56 fancy-menu">
          {/* ── Panel state rows ── */}
          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            {t("panelState")}
          </DropdownMenuLabel>
          {PANEL_IDS.map((id) => {
            const state = panelStates[id];
            return (
              <DropdownMenuItem
                key={id}
                onClick={() => handleCyclePanel(id)}
                className="gap-2 text-xs"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded",
                    state === "docked" && "bg-primary/10 text-primary",
                    state === "floating" && "bg-sky-500/10 text-sky-500",
                    state === "hidden" && "bg-muted/60 text-muted-foreground/30"
                  )}
                >
                  {PANEL_ICONS[id]}
                </span>
                <span className="flex-1">{panelTitle[id]}</span>
                <span
                  className={cn(
                    "flex items-center gap-1 text-[10px] font-medium",
                    state === "docked" && "text-primary/70",
                    state === "floating" && "text-sky-500/70",
                    state === "hidden" && "text-amber-500"
                  )}
                >
                  <span className={cn("inline-block h-1.5 w-1.5 rounded-full", STATE_DOT[state])} />
                  {stateLabel[state]}
                </span>
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuSeparator />

          {/* ── Preset layouts ── */}
          <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            {t("presetLayout")}
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={handleReset} className="gap-2 text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            {t("resetLayout")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handlePreset("editor-preview")} className="gap-2 text-xs">
            <Columns2 className="w-3.5 h-3.5" />
            {t("editorPreview")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handlePreset("preview-only")} className="gap-2 text-xs">
            <Eye className="w-3.5 h-3.5" />
            {t("previewOnly")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* ── Restore hint callout (replaces toast) ── */}
      <AnimatePresence>
        {showRestoreHint && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "absolute top-full left-1/2 -translate-x-1/2 mt-2.5 z-50",
              "flex items-center gap-2 whitespace-nowrap",
              "rounded-lg border border-amber-500/25 bg-amber-50 dark:bg-amber-950/40",
              "px-3 py-2 text-[11px] font-medium text-amber-700 dark:text-amber-300",
              "shadow-md shadow-amber-500/10 pointer-events-none"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
            {t("panelHiddenHint")}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LayoutDropdown;
