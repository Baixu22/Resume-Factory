import { create } from "zustand";
import { persist } from "zustand/middleware";

/* ─── Key combo helpers ─── */

export interface KeyCombo {
  key: string; // e.key value, e.g. "s", "Escape", "ArrowLeft"
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** Normalize a keyboard event into a stable KeyCombo */
export function eventToKeyCombo(e: KeyboardEvent): KeyCombo {
  return {
    key: e.key,
    ctrlKey: e.ctrlKey,
    metaKey: e.metaKey,
    shiftKey: e.shiftKey,
    altKey: e.altKey,
  };
}

/** Convert KeyCombo to a human-readable string, e.g. "Ctrl+S" */
export function keyComboToString(combo: KeyCombo): string {
  const parts: string[] = [];
  if (combo.ctrlKey || combo.metaKey) parts.push("Ctrl");
  if (combo.shiftKey) parts.push("Shift");
  if (combo.altKey) parts.push("Alt");

  let key = combo.key;
  // Normalize special keys
  const keyMap: Record<string, string> = {
    " ": "Space",
    Escape: "Esc",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
    Delete: "Del",
    Backspace: "⌫",
    Enter: "↵",
  };
  key = keyMap[key] || key.toUpperCase();
  parts.push(key);
  return parts.join("+");
}

/** Convert KeyCombo to a stable string key for map storage */
export function keyComboToId(combo: KeyCombo): string {
  const mods = [
    combo.ctrlKey || combo.metaKey ? "c" : "",
    combo.shiftKey ? "s" : "",
    combo.altKey ? "a" : "",
  ].filter(Boolean).join("");
  return `${mods}+${combo.key.toLowerCase()}`;
}

/* ─── Hotkey definitions ─── */

export type HotkeyAction =
  | "save"
  | "undo"
  | "preview"
  | "exportPdf"
  | "aiPolish"
  | "aiCopilot"
  | "grammarCheck"
  | "versionHistory"
  | "aiSnapshot"
  | "shareResume"
  | "goDashboard"
  | "toggleSidePanel"
  | "toggleEditPanel"
  | "togglePreviewPanel";

export interface HotkeyDefinition {
  id: HotkeyAction;
  /** Default key combo */
  defaultCombo: KeyCombo;
  /** Whether this hotkey works only in workbench */
  workbenchOnly: boolean;
  /** i18n label key under dashboard.settings.shortcuts */
  labelKey: string;
}

export const HOTKEY_DEFINITIONS: HotkeyDefinition[] = [
  {
    id: "save",
    defaultCombo: { key: "s", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "save",
  },
  {
    id: "undo",
    defaultCombo: { key: "z", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "undo",
  },
  {
    id: "preview",
    defaultCombo: { key: "p", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "preview",
  },
  {
    id: "exportPdf",
    defaultCombo: { key: "e", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "exportPdf",
  },
  {
    id: "aiPolish",
    defaultCombo: { key: "j", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "aiPolish",
  },
  {
    id: "grammarCheck",
    defaultCombo: { key: "g", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "grammarCheck",
  },
  {
    id: "aiCopilot",
    defaultCombo: { key: "k", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "aiCopilot",
  },
  {
    id: "versionHistory",
    defaultCombo: { key: "h", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "versionHistory",
  },
  {
    id: "aiSnapshot",
    defaultCombo: { key: "k", ctrlKey: true, metaKey: false, shiftKey: true, altKey: false },
    workbenchOnly: true,
    labelKey: "aiSnapshot",
  },
  {
    id: "shareResume",
    defaultCombo: { key: "l", ctrlKey: true, metaKey: false, shiftKey: true, altKey: false },
    workbenchOnly: true,
    labelKey: "shareResume",
  },
  {
    id: "goDashboard",
    defaultCombo: { key: "Escape", ctrlKey: false, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "goDashboard",
  },
  {
    id: "toggleSidePanel",
    defaultCombo: { key: "1", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "toggleSidePanel",
  },
  {
    id: "toggleEditPanel",
    defaultCombo: { key: "2", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "toggleEditPanel",
  },
  {
    id: "togglePreviewPanel",
    defaultCombo: { key: "3", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
    workbenchOnly: true,
    labelKey: "togglePreviewPanel",
  },
];

/* ─── System-reserved combos (browser / OS) ─── */

const SYSTEM_RESERVED_IDS: string[] = [
  "c+t", // New tab
  "c+n", // New window
  "c+w", // Close tab
  "c+l", // Focus URL bar
  "c+f", // Find
  "c+r", // Reload
  "c+shift+r", // Hard reload
  "c+p", // Print — also our default preview, but we allow override
  "c+a", // Select all — needed in editors
  "c+c", // Copy
  "c+v", // Paste
  "c+x", // Cut
  "c+shift+i", // DevTools
  "c+shift+j", // Console
  "c+tab", // Switch tab
  "c+shift+tab", // Switch tab reverse
  "c+q", // Quit (macOS)
  "c+m", // Minimize (Windows)
];

/** Check if a combo conflicts with system browser shortcuts */
export function isSystemConflict(combo: KeyCombo): boolean {
  const id = keyComboToId(combo);
  return SYSTEM_RESERVED_IDS.includes(id);
}

/** Check if a combo conflicts with another registered hotkey */
export function findConflictingHotkey(
  combo: KeyCombo,
  actionId: HotkeyAction,
  overrides: Record<string, KeyCombo>
): HotkeyDefinition | null {
  const id = keyComboToId(combo);
  for (const def of HOTKEY_DEFINITIONS) {
    if (def.id === actionId) continue;
    const effective = overrides[def.id] || def.defaultCombo;
    if (keyComboToId(effective) === id) return def;
  }
  return null;
}

/* ─── Store ─── */

interface HotkeyState {
  /** User overrides: actionId → KeyCombo */
  overrides: Record<string, KeyCombo>;
  /** Set a custom key combo for an action */
  setOverride: (actionId: HotkeyAction, combo: KeyCombo) => void;
  /** Reset a specific action to its default */
  resetOverride: (actionId: HotkeyAction) => void;
  /** Reset all to defaults */
  resetAll: () => void;
  /** Get the effective key combo for an action (override or default) */
  getCombo: (actionId: HotkeyAction) => KeyCombo;
  /** Get the display string for an action */
  getDisplayString: (actionId: HotkeyAction) => string;
}

export const useHotkeyStore = create<HotkeyState>()(
  persist(
    (set, get) => ({
      overrides: {},

      setOverride: (actionId, combo) =>
        set((state) => ({
          overrides: { ...state.overrides, [actionId]: combo },
        })),

      resetOverride: (actionId) =>
        set((state) => {
          const { [actionId]: _, ...rest } = state.overrides;
          return { overrides: rest };
        }),

      resetAll: () => set({ overrides: {} }),

      getCombo: (actionId) => {
        const state = get();
        return state.overrides[actionId] ?? HOTKEY_DEFINITIONS.find((d) => d.id === actionId)?.defaultCombo ?? { key: "", ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
      },

      getDisplayString: (actionId) => {
        const combo = get().getCombo(actionId);
        return keyComboToString(combo);
      },
    }),
    {
      name: "hotkey-storage",
      partialize: (state) => ({ overrides: state.overrides }),
    }
  )
);
