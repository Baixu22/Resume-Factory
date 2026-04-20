'use client';

import { useEffect, useCallback } from "react";
import { useRouter } from "@/lib/navigation";
import { toast } from "sonner";
import { useTranslations } from "@/i18n/compat/client";
import {
  useHotkeyStore,
  HOTKEY_DEFINITIONS,
  eventToKeyCombo,
  keyComboToId,
  type HotkeyAction,
} from "@/store/useHotkeyStore";
import { useGrammarCheck } from "@/hooks/useGrammarCheck";
import { useAIConfiguration } from "@/hooks/useAIConfiguration";
import { useResumeStore } from "@/store/useResumeStore";
import { exportToPdf } from "@/utils/export";
import { useDockviewApi } from "@/components/dockview/DockviewApiContext";
import { toggleFloatOrDock, type PanelId } from "@/components/dockview/usePanelManager";

/**
 * Registers all workbench keyboard shortcuts.
 * Uses capture phase to intercept keys before Tiptap editor swallows them.
 * Only activates when NOT focused on an input/textarea/select element
 * (except for specific combos like Ctrl+S which work everywhere).
 *
 * Panel toggles now use Dockview API via context.
 */
export function useWorkbenchHotkeys() {
  const router = useRouter();
  const t = useTranslations("dashboard.settings.shortcuts");
  const getCombo = useHotkeyStore((s) => s.getCombo);
  const { checkGrammar, isChecking } = useGrammarCheck();
  const { checkConfiguration } = useAIConfiguration();
  const { activeResume, updateResumeTitle } = useResumeStore();
  const dockviewApi = useDockviewApi();

  const handleAction = useCallback(
    (action: HotkeyAction): boolean => {
      switch (action) {
        case "save": {
          toast.success(t("saveSuccess"));
          return true;
        }
        case "undo": {
          return false;
        }
        case "preview": {
          const preview = document.querySelector('[data-preview-scroll-container="true"]');
          if (preview) {
            preview.scrollIntoView({ behavior: "smooth" });
          }
          toast.info(t("previewFocus"));
          return true;
        }
        case "exportPdf": {
          if (!activeResume) return false;
          const title = activeResume.title || "resume";
          const globalSettings = activeResume.globalSettings || {};
          exportToPdf({
            elementId: "resume-preview",
            title,
            pagePadding: globalSettings.pagePadding || 0,
            fontFamily: globalSettings.fontFamily,
            onStart: () => {},
            onEnd: () => {},
            successMessage: t("exportSuccess"),
            errorMessage: t("exportError"),
          });
          return true;
        }
        case "aiPolish": {
          if (!checkConfiguration()) return true;
          document.dispatchEvent(new CustomEvent("hotkey-ai-polish"));
          return true;
        }
        case "aiCopilot": {
          if (!checkConfiguration()) return true;
          document.dispatchEvent(new CustomEvent("hotkey-ai-copilot"));
          return true;
        }
        case "versionHistory": {
          document.dispatchEvent(new CustomEvent("open-version-history"));
          return true;
        }
        case "aiSnapshot": {
          document.dispatchEvent(new CustomEvent("open-ai-snapshot"));
          return true;
        }
        case "shareResume": {
          document.dispatchEvent(new CustomEvent("open-share-modal"));
          return true;
        }
        case "grammarCheck": {
          if (isChecking) return true;
          if (!checkConfiguration()) return true;
          const previewContent = document.getElementById("resume-preview");
          if (previewContent) {
            const text = previewContent.innerText?.trim();
            if (text) {
              checkGrammar(text);
            }
          }
          return true;
        }
        case "goDashboard": {
          router.push("/app/dashboard");
          return true;
        }
        case "toggleSidePanel": {
          if (dockviewApi) toggleFloatOrDock(dockviewApi, "sidebar" as PanelId);
          return true;
        }
        case "toggleEditPanel": {
          if (dockviewApi) toggleFloatOrDock(dockviewApi, "editor" as PanelId);
          return true;
        }
        case "togglePreviewPanel": {
          if (dockviewApi) toggleFloatOrDock(dockviewApi, "preview" as PanelId);
          return true;
        }
        default:
          return false;
      }
    },
    [
      router,
      t,
      checkGrammar,
      isChecking,
      checkConfiguration,
      activeResume,
      dockviewApi,
    ]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const combo = eventToKeyCombo(e);
      const comboId = keyComboToId(combo);

      const target = e.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      const isInputLike =
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        target.isContentEditable;

      const isGlobalCombo = combo.ctrlKey || combo.metaKey;

      for (const def of HOTKEY_DEFINITIONS) {
        if (!def.workbenchOnly) continue;
        const effective = getCombo(def.id);
        if (keyComboToId(effective) === comboId) {
          if (isInputLike && !isGlobalCombo && def.id !== "goDashboard") {
            continue;
          }
          e.preventDefault();
          e.stopPropagation();
          handleAction(def.id);
          return;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [getCombo, handleAction]);
}
