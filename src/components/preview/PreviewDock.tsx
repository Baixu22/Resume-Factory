import React, { useCallback, useState, useEffect } from "react";
import {
  Edit2,
  Download,
  Printer,
  FileJson,
  Loader2,
  Eye,
  Image,
  Code2,
  Settings,
  PanelRightClose,
  ExternalLink,
  EyeOff,
} from "lucide-react";
import { RiMarkdownLine, RiFileWordLine } from "@remixicon/react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ClientToaster } from "@/components/ui/client-sonner";
import { useTranslations } from "@/i18n/compat/client";
import { exportResumeToBrowserPrint } from "@/utils/print";
import { exportResumeAsJson, exportResumeAsMarkdown, exportToPdf, exportToDocx, exportToPng, exportToHtml } from "@/utils/export";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useResumeStore } from "@/store/useResumeStore";
import { FAQDialog } from "./FAQDialog";
import {
  type PanelId,
  type PanelState,
  PANEL_TITLES,
  getPanelState as getPanelStateFn,
} from "@/components/dockview/usePanelManager";
import type { DockviewApi } from "dockview-react";

export type IconProps = React.HTMLAttributes<SVGElement>;

interface PreviewDockProps {
  dockApi: React.RefObject<DockviewApi | null>;
  resumeContentRef: React.RefObject<HTMLDivElement>;
}

// ── Auto-hide trigger zone ────────────────────────────────────────────────
// A thin invisible strip on the right edge. When the mouse enters,
// the dock slides in; when the mouse leaves the dock, it slides out.

const DockContainer = ({ children }: { children: React.ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [pinned, setPinned] = useState(false);

  return (
    <>
      {/* Invisible trigger strip on right edge */}
      <div
        className="hidden md:block fixed top-0 right-0 w-3 h-full z-[49]"
        onMouseEnter={() => setVisible(true)}
      />

      {/* The dock itself */}
      <AnimatePresence>
        {(visible || pinned) && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="hidden md:flex flex-col items-center fixed top-16 right-3 z-[50] max-h-[calc(100vh-4rem)]"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => {
              if (!pinned) setVisible(false);
            }}
          >
            {children}

            {/* Pin/unpin button at bottom */}
            <button
              onClick={() => setPinned(!pinned)}
              className={cn(
                "mt-2 flex items-center justify-center w-5 h-5 rounded-full transition-all",
                "text-muted-foreground/40 hover:text-foreground",
                pinned && "text-primary/70 bg-primary/10 hover:bg-primary/15"
              )}
            >
              <span className="text-[8px]">{pinned ? "📌" : "📍"}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const MagicThread = ({ height = 40 }: { height?: number }) => (
  <div className="relative flex flex-col items-center" style={{ height }}>
    <div className="absolute inset-y-0 w-[1px] border-l border-dashed border-primary/30" />
    <motion.div
      className="absolute top-0 w-[1px] h-4 bg-gradient-to-b from-transparent via-primary to-transparent"
      animate={{
        top: ["0%", "100%"],
        opacity: [0, 1, 0],
      }}
      transition={{
        duration: 2.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  </div>
);

// ── Panel state indicator icon ────────────────────────────────────────────
// Three states: docked (filled), floating (external link), hidden (eye-off)
const PanelStateIcon = ({ state }: { state: PanelState }) => {
  switch (state) {
    case "docked":
      return <PanelRightClose className="w-4 h-4" />;
    case "floating":
      return <ExternalLink className="w-4 h-4" />;
    case "hidden":
      return <EyeOff className="w-4 h-4" />;
  }
};

const PreviewDock = ({
  dockApi,
  resumeContentRef
}: PreviewDockProps) => {
  const t = useTranslations("previewDock");
  const tPdf = useTranslations("pdfExport");
  const tBasicField = useTranslations("workbench.basicPanel.basicFields");
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [isExportingMarkdown, setIsExportingMarkdown] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);

  // ── Panel states ──────────────────────────────────────────────────────
  const [panelStates, setPanelStates] = useState<Record<PanelId, PanelState>>({
    sidebar: "docked",
    editor: "docked",
    preview: "docked",
  });

  // Poll panel states from dockview API
  useEffect(() => {
    const api = dockApi.current;
    if (!api) return;

    const update = () => {
      setPanelStates({
        sidebar: getPanelStateFn(api, "sidebar"),
        editor: getPanelStateFn(api, "editor"),
        preview: getPanelStateFn(api, "preview"),
      });
    };

    update();
    const interval = setInterval(update, 300);
    return () => clearInterval(interval);
  }, [dockApi]);

  const { activeResume } = useResumeStore();
  const { globalSettings = {}, title } = activeResume || {};

  const handleExportPdf = async () => {
    await exportToPdf({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExporting(true),
      onEnd: () => setIsExporting(false),
      successMessage: tPdf("toast.success"),
      errorMessage: tPdf("toast.error")
    });
  };

  const handleExportDocx = async () => {
    await exportToDocx({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingDocx(true),
      onEnd: () => setIsExportingDocx(false),
      successMessage: tPdf("toast.docxSuccess"),
      errorMessage: tPdf("toast.docxError")
    });
  };

  const handleExportPng = async () => {
    await exportToPng({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingPng(true),
      onEnd: () => setIsExportingPng(false),
      successMessage: tPdf("toast.pngSuccess"),
      errorMessage: tPdf("toast.pngError")
    });
  };

  const handleExportHtml = async () => {
    await exportToHtml({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingHtml(true),
      onEnd: () => setIsExportingHtml(false),
      successMessage: tPdf("toast.htmlSuccess"),
      errorMessage: tPdf("toast.htmlError")
    });
  };

  const handleExportJson = () => {
    exportResumeAsJson({
      resume: activeResume,
      title,
      onStart: () => setIsExportingJson(true),
      onEnd: () => setIsExportingJson(false),
      successMessage: tPdf("toast.jsonSuccess"),
      errorMessage: tPdf("toast.jsonError")
    });
  };

  const handleExportMarkdown = () => {
    exportResumeAsMarkdown({
      resume: activeResume,
      title,
      onStart: () => setIsExportingMarkdown(true),
      onEnd: () => setIsExportingMarkdown(false),
      successMessage: tPdf("toast.markdownSuccess"),
      errorMessage: tPdf("toast.markdownError"),
      markdownOptions: {
        basicFieldLabels: {
          name: tBasicField("name"),
          title: tBasicField("title"),
          employementStatus: tBasicField("employementStatus"),
          birthDate: tBasicField("birthDate"),
          email: tBasicField("email"),
          phone: tBasicField("phone"),
          location: tBasicField("location")
        }
      }
    });
  };

  const handlePrint = () => {
    const resumeContent = document.getElementById("resume-preview");
    if (!resumeContent) return;
    const pagePadding = globalSettings?.pagePadding || 0;
    exportResumeToBrowserPrint(resumeContent, pagePadding, globalSettings?.fontFamily);
  };

  const isLoading = isExporting || isExportingJson || isExportingMarkdown || isExportingDocx || isExportingPng || isExportingHtml;

  // ── Cycle panel state: docked → floating → hidden → docked ────────────
  const handleCyclePanel = useCallback((panelId: PanelId) => {
    const api = dockApi.current;
    if (!api) return;
    const state = getPanelStateFn(api, panelId);

    // Import dynamically to avoid circular deps
    import("@/components/dockview/usePanelManager").then(({ cyclePanelState }) => {
      cyclePanelState(api, panelId);
    });
  }, [dockApi]);

  // ── Panel button config ───────────────────────────────────────────────
  const panelButtons: { id: PanelId; icon: React.ReactNode; label: string }[] = [
    { id: "sidebar", icon: <Settings className="w-4 h-4" />, label: PANEL_TITLES.sidebar },
    { id: "editor", icon: <Edit2 className="w-4 h-4" />, label: PANEL_TITLES.editor },
    { id: "preview", icon: <Eye className="w-4 h-4" />, label: PANEL_TITLES.preview },
  ];

  return (
    <>
      <DockContainer>
        <div
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-2xl p-2",
            "bg-background/80 backdrop-blur-xl border border-border/40",
            "shadow-xl shadow-black/5"
          )}
        >
          <TooltipProvider delayDuration={0}>
            {/* ── Tool section ────────────────────────────────────────────────────── */}
            <div className="flex flex-col items-center gap-1.5">
              {/* Export dropdown */}
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                          "hover:bg-gray-100/50 dark:hover:bg-neutral-800/50",
                          isLoading && "animate-pulse"
                        )}
                      >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      </button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="left" sideOffset={10}>
                    <p>{t("export.tooltip")}</p>
                  </TooltipContent>
                </Tooltip>
                <DropdownMenuContent align="end" side="left" className="fancy-menu">
                  <DropdownMenuItem onClick={handleExportPdf} disabled={isLoading}>
                    <Download className="w-4 h-4 mr-2" />{t("export.pdf")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportDocx} disabled={isLoading}>
                    <RiFileWordLine className="w-4 h-4 mr-2" />{tPdf("button.exportDocx")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handlePrint} disabled={isLoading}>
                    <Printer className="w-4 h-4 mr-2" />{t("export.print")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportPng} disabled={isLoading}>
                    <Image className="w-4 h-4 mr-2" />{tPdf("button.exportPng")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportHtml} disabled={isLoading}>
                    <Code2 className="w-4 h-4 mr-2" />{tPdf("button.exportHtml")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportJson} disabled={isLoading}>
                    <FileJson className="w-4 h-4 mr-2" />{t("export.json")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportMarkdown} disabled={isLoading}>
                    <RiMarkdownLine className="w-4 h-4 mr-2" />{t("export.markdown")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

            </div>

            {/* ── Divider ─────────────────────────────────────────────── */}
            <div className="w-8 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            {/* ── Panel state section ─────────────────────────────────── */}
            <div className="flex flex-col items-center gap-1">
              {panelButtons.map((panel) => {
                const state = panelStates[panel.id];
                const isHidden = state === "hidden";

                return (
                  <Tooltip key={panel.id}>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleCyclePanel(panel.id)}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200",
                          "hover:bg-gray-100/50 dark:hover:bg-neutral-800/50",
                          "active:scale-90",
                          state === "docked" && "bg-primary/10 text-primary ring-1 ring-primary/20",
                          state === "floating" && "bg-sky-500/10 text-sky-500 ring-1 ring-sky-500/20",
                          state === "hidden" && "text-muted-foreground/40"
                        )}
                      >
                        {isHidden ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          panel.icon
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="left" sideOffset={10}>
                      <p className="flex items-center gap-1.5">
                        <span>{panel.label}</span>
                        <span className="text-muted-foreground">
                          {state === "docked" ? "●" : state === "floating" ? "◉" : "○"}
                        </span>
                        <span className="text-muted-foreground text-[10px]">
                          {state === "docked" ? "主区域" : state === "floating" ? "浮出" : "隐藏"}
                        </span>
                      </p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>

          </TooltipProvider>
        </div>

        <MagicThread height={60} />

        <div className="w-[56px] flex justify-center">
          <FAQDialog />
        </div>
      </DockContainer>

      {/* Toaster — ensure toast notifications work even if root Toaster fails to mount */}
      <ClientToaster position="top-center" richColors />
    </>
  );
};

export default PreviewDock;
