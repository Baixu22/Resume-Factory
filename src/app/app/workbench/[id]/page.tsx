"use client";

import React, { useEffect, useCallback, useState } from "react";
import { DockviewReact, DockviewApi, DockviewReadyEvent } from "dockview-react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { MobileWorkbench } from "@/components/mobile/MobileWorkbench";
import SidebarPanel from "@/components/dockview/panels/SidebarPanel";
import EditorPanel from "@/components/dockview/panels/EditorPanel";
import PreviewPanel from "@/components/dockview/panels/PreviewPanel";
import CustomTab from "@/components/dockview/CustomTab";
import FloatingHeaderActions from "@/components/dockview/FloatingHeader";
import EmptyWatermark from "@/components/dockview/EmptyWatermark";
import FloatingPanelManager from "@/components/dockview/FloatingPanelManager";
import { DockviewApiProvider } from "@/components/dockview/DockviewApiContext";
import {
  usePanelManager,
  loadLayout,
  PANEL_TITLES,
} from "@/components/dockview/usePanelManager";
import { useWorkbenchHotkeys } from "@/hooks/useWorkbenchHotkeys";
import { cn } from "@/lib/utils";

// ── Inner component (inside DockviewApiProvider) ─────────────────────────
function WorkbenchInner({
  dockviewApi,
  onReady,
}: {
  dockviewApi: DockviewApi | null;
  onReady: (event: DockviewReadyEvent) => void;
}) {
  // Activate keyboard shortcuts (reads DockviewApi from context)
  useWorkbenchHotkeys();

  const resumeContentRef = React.useRef<HTMLDivElement>(null);

  return (
    <main
      className={cn(
        "w-full min-h-screen overflow-hidden bg-background text-foreground"
      )}
    >
      <EditorHeader dockviewApi={dockviewApi} />

      {/* Desktop layout */}
      <div className="hidden md:block h-[calc(100vh-56px)]">
        <DockviewReact
          onReady={onReady}
          components={{
            sidebar: SidebarPanel,
            editor: EditorPanel,
            preview: PreviewPanel,
          }}
          defaultTabComponent={CustomTab}
          rightHeaderActionsComponent={FloatingHeaderActions}
          watermarkComponent={EmptyWatermark}
          className="dockview-theme-resume-factory"
          disableFloatingGroups={false}
          floatingGroupBounds="boundedWithinViewport"
        />
      </div>

      {/* Mobile layout — unchanged */}
      <div className="md:hidden h-[calc(100vh-56px)]">
        <MobileWorkbench />
      </div>

      {/* Floating panel manager — only shows when panels are floating */}
      <div className="hidden md:block">
        <FloatingPanelManager />
      </div>
    </main>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────
export const runtime = "edge";

export default function Home() {
  const { setApi, debouncedSave } = usePanelManager();
  const [dockviewApi, setDockviewApi] = useState<DockviewApi | null>(null);

  // Lock body scroll
  useEffect(() => {
    document.body.classList.add("workbench-body-lock");
    return () => {
      document.body.classList.remove("workbench-body-lock");
    };
  }, []);

  const onReady = useCallback(
    (event: DockviewReadyEvent) => {
      const api = event.api;
      setApi(api);
      setDockviewApi(api);

      // Listen for layout changes to persist
      api.onDidLayoutChange(() => {
        debouncedSave();
      });

      // Try restoring saved layout first
      const saved = loadLayout();
      if (saved) {
        try {
          api.fromJSON(saved as any);
          return;
        } catch {
          // Corrupted layout — fall through to default
          localStorage.removeItem("dockview-layout-v2");
        }
      }

      // ── Default layout: sidebar (20) | editor (40) | preview (40) ──
      api.addPanel({
        id: "sidebar",
        component: "sidebar",
        title: PANEL_TITLES.sidebar,
        params: {},
      });

      api.addPanel({
        id: "editor",
        component: "editor",
        title: PANEL_TITLES.editor,
        params: {},
        position: { direction: "right", referencePanel: "sidebar" },
      });

      api.addPanel({
        id: "preview",
        component: "preview",
        title: PANEL_TITLES.preview,
        params: {},
        position: { direction: "right", referencePanel: "editor" },
      });

      // Set initial proportional sizes
      requestAnimationFrame(() => {
        try {
          const groups = api.groups;
          if (groups.length === 3) {
            const totalWidth = api.width;
            if (totalWidth > 0) {
              groups[0].api.setSize({ width: Math.round(totalWidth * 0.2) });
              groups[1].api.setSize({ width: Math.round(totalWidth * 0.4) });
              groups[2].api.setSize({ width: Math.round(totalWidth * 0.4) });
            }
          }
        } catch {
          // Ignore sizing errors on init
        }
      });
    },
    [setApi]
  );

  return (
    <DockviewApiProvider api={dockviewApi}>
      <WorkbenchInner
        dockviewApi={dockviewApi}
        onReady={onReady}
      />
    </DockviewApiProvider>
  );
}
