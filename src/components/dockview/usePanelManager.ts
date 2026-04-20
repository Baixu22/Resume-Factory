"use client";

import { useCallback, useRef } from "react";
import { DockviewApi } from "dockview-react";
import { toast } from "sonner";

// ── Constants ────────────────────────────────────────────────────────────
const PANEL_IDS = ["sidebar", "editor", "preview"] as const;
export type PanelId = (typeof PANEL_IDS)[number];

export const PANEL_TITLES: Record<PanelId, string> = {
  sidebar: "设置",
  editor: "编辑",
  preview: "预览",
};

const LAYOUT_VERSION = 4;
const LAYOUT_STORAGE_KEY = `dockview-layout-v${LAYOUT_VERSION}`;

// ── Panel state enum ────────────────────────────────────────────────────
export type PanelState = "docked" | "floating" | "hidden";

export function getPanelState(containerApi: DockviewApi, panelId: string): PanelState {
  const panel = containerApi.getPanel(panelId);
  if (!panel) return "hidden";
  if (panel.group.api.location.type === "floating") return "floating";
  return "docked";
}

// ── Helper: check if a panel's group is floating ─────────────────────────
export function isPanelFloating(containerApi: DockviewApi, panelId: string): boolean {
  return getPanelState(containerApi, panelId) === "floating";
}

// ── Helper: count visible panels (docked + floating) ─────────────────────
function getVisiblePanelCount(containerApi: DockviewApi): number {
  return PANEL_IDS.filter((id) => containerApi.getPanel(id) != null).length;
}

// ── Helper: count docked groups ──────────────────────────────────────────
function getDockedGroupCount(containerApi: DockviewApi): number {
  return containerApi.groups.filter(
    (g) => g.api.location.type !== "floating"
  ).length;
}

// ── Helper: count floating panels ────────────────────────────────────────
function getFloatingPanelCount(containerApi: DockviewApi): number {
  return containerApi.groups.filter(
    (g) => g.api.location.type === "floating"
  ).length;
}

// ── Helper: get next floating position (staggered) ───────────────────────
export function getNextFloatingPosition(
  containerApi: DockviewApi
): { x: number; y: number; width: number; height: number } {
  const offset = getFloatingPanelCount(containerApi) * 32;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1440;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  return {
    x: Math.min(120 + offset, vw - 520),
    y: Math.min(80 + offset, vh - 640),
    width: Math.max(440, Math.round(vw * 0.42)),
    height: Math.max(560, Math.round(vh * 0.62)),
  };
}

// ── canFloat: prevent all panels from being hidden/floated ───────────────
export function canFloat(containerApi: DockviewApi, panelId: string): boolean {
  const panel = containerApi.getPanel(panelId);
  if (!panel) return false;
  if (panel.group.api.location.type === "floating") return true;
  const dockedCount = getDockedGroupCount(containerApi);
  if (dockedCount <= 1) {
    toast.warning("至少保留一个面板在主区域内", { duration: 2000 });
    return false;
  }
  return true;
}

// ── canHide: prevent hiding the last visible panel ───────────────────────
export function canHide(containerApi: DockviewApi, _panelId: string): boolean {
  const visibleCount = getVisiblePanelCount(containerApi);
  if (visibleCount <= 1) {
    toast.warning("至少保留一个面板可见", { duration: 2000 });
    return false;
  }
  return true;
}

// ── forceDockToParallel: dock a panel, ensuring it lands as a parallel column ─
export function forceDockToParallel(
  containerApi: DockviewApi,
  panelId: string
): void {
  const panel = containerApi.getPanel(panelId);
  if (!panel) return;
  const group = panel.group;
  if (group.api.location.type !== "floating") return;

  const dockedGroups = containerApi.groups.filter(
    (g) => g.api.location.type !== "floating"
  );

  if (dockedGroups.length > 0) {
    panel.api.moveTo({
      group: dockedGroups[dockedGroups.length - 1],
      position: "right",
    });
  } else {
    panel.api.moveTo({ position: "right" });
  }
}

// ── toggleFloatOrDock: unified float/dock toggle ────────────────────────
export function toggleFloatOrDock(
  containerApi: DockviewApi,
  panelId: string
): void {
  const panel = containerApi.getPanel(panelId);
  if (!panel) return;

  const isCurrentFloating = panel.group.api.location.type === "floating";

  if (isCurrentFloating) {
    forceDockToParallel(containerApi, panelId);
  } else {
    if (!canFloat(containerApi, panelId)) return;
    containerApi.addFloatingGroup(panel.group, {
      ...getNextFloatingPosition(containerApi),
    });
  }
}

// ── hidePanel: remove panel from layout (keep it recoverable) ────────────
export function hidePanel(
  containerApi: DockviewApi,
  panelId: PanelId
): void {
  const panel = containerApi.getPanel(panelId);
  if (!panel) return; // already hidden
  if (!canHide(containerApi, panelId)) return;
  
  // If the panel is floating, we need to remove the floating group
  // Otherwise just close the panel
  panel.api.close();
}

// ── showPanel: re-add a hidden panel to the layout ──────────────────────
export function showPanel(
  containerApi: DockviewApi,
  panelId: PanelId
): void {
  // Already visible
  if (containerApi.getPanel(panelId)) return;

  // Find the rightmost docked panel to position after
  const dockedPanels = PANEL_IDS.filter(
    (id) => containerApi.getPanel(id) != null && getPanelState(containerApi, id) === "docked"
  );

  const position: { direction: "right"; referencePanel?: string } = { direction: "right" };
  if (dockedPanels.length > 0) {
    position.referencePanel = dockedPanels[dockedPanels.length - 1];
  }

  containerApi.addPanel({
    id: panelId,
    component: panelId,
    title: PANEL_TITLES[panelId],
    params: {},
    position,
  });
}

// ── cyclePanelState: docked → floating → hidden → docked ────────────────
export function cyclePanelState(
  containerApi: DockviewApi,
  panelId: PanelId
): void {
  const state = getPanelState(containerApi, panelId);

  switch (state) {
    case "docked":
      // docked → floating
      toggleFloatOrDock(containerApi, panelId);
      break;
    case "floating":
      // floating → hidden
      hidePanel(containerApi, panelId);
      break;
    case "hidden":
      // hidden → docked
      showPanel(containerApi, panelId);
      break;
  }
}

// ── resetToDefaultLayout ─────────────────────────────────────────────────
export function resetToDefaultLayout(api: DockviewApi): void {
  api.clear();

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
      // Ignore sizing errors
    }
  });

  localStorage.removeItem(LAYOUT_STORAGE_KEY);
}

// ── Layout persistence helpers ───────────────────────────────────────────
export function saveLayout(api: DockviewApi): void {
  try {
    const serialized = api.toJSON();
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(serialized));
  } catch {
    // Silently fail
  }
}

export function loadLayout(): unknown | null {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ── usePanelManager hook ─────────────────────────────────────────────────
export function usePanelManager() {
  const apiRef = useRef<DockviewApi | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setApi = useCallback((api: DockviewApi) => {
    apiRef.current = api;
  }, []);

  const getApi = useCallback(() => apiRef.current, []);

  const debouncedSave = useCallback(() => {
    if (!apiRef.current) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      if (apiRef.current) saveLayout(apiRef.current);
    }, 500);
  }, []);

  return {
    setApi,
    getApi,
    debouncedSave,
    resetToDefaultLayout: useCallback(() => {
      if (apiRef.current) resetToDefaultLayout(apiRef.current);
    }, []),
    togglePanel: useCallback((panelId: PanelId) => {
      if (apiRef.current) toggleFloatOrDock(apiRef.current, panelId);
    }, []),
    cyclePanel: useCallback((panelId: PanelId) => {
      if (apiRef.current) cyclePanelState(apiRef.current, panelId);
    }, []),
    hidePanel: useCallback((panelId: PanelId) => {
      if (apiRef.current) hidePanel(apiRef.current, panelId);
    }, []),
    showPanel: useCallback((panelId: PanelId) => {
      if (apiRef.current) showPanel(apiRef.current, panelId);
    }, []),
    getPanelState: useCallback((panelId: PanelId): PanelState => {
      if (!apiRef.current) return "hidden";
      return getPanelState(apiRef.current, panelId);
    }, []),
  };
}
