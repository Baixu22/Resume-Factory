import { useEffect, useRef, useState, useCallback, memo, useDeferredValue, startTransition, useMemo } from "react";
import { useTranslations } from "@/i18n/compat/client";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { DEFAULT_TEMPLATES } from "@/config";
import { useResumeStore } from "@/store/useResumeStore";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import ResumeTemplateComponent from "@/components/templates";
import { createTemplatePreviewData, isTemplatePreviewLocale } from "@/lib/templatePreview";
import type { ResumeTemplate } from "@/types/template";
import { normalizeFontFamily } from "@/utils/fonts";
import { toast } from "sonner";
import { useCloseCursor } from "@/hooks/useCloseCursor";
import { Sparkles, LayoutTemplate, Palette, Eye, Plus } from "lucide-react";
import "./template-card-hover.css";

const A4_WIDTH_PX = 793.700787;
const PREVIEW_MODAL_SCALE = 0.529166667;

// Generate a random HSL color that looks good as a resume theme color
const generateRandomColor = (seed?: number): string => {
  const hue = seed !== undefined ? seed % 360 : Math.floor(Math.random() * 360);
  const saturation = 55 + Math.floor(Math.random() * 30); // 55-85%
  const lightness = 40 + Math.floor(Math.random() * 20);  // 40-60%
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

// Generate a set of 7 random colors with good hue distribution
const generateRandomColorSet = (): { name: string; value: string }[] => {
  const baseHue = Math.floor(Math.random() * 360);
  const colors: { name: string; value: string }[] = [
    { name: "default", value: "" },
  ];
  for (let i = 0; i < 7; i++) {
    // Spread hues evenly with a bit of randomness
    const hue = (baseHue + i * (360 / 7) + Math.floor(Math.random() * 30 - 15) + 360) % 360;
    colors.push({ name: `color-${i}`, value: generateRandomColor(hue) });
  }
  return colors;
};

// Convert HSL string to hex for display (needed for backgroundColor compatibility)
const hslToHex = (hsl: string): string => {
  if (!hsl.startsWith("hsl")) return hsl;
  const match = hsl.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (!match) return hsl;
  const [, h, s, l] = match.map(Number);
  const a = s / 100 * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

// Template categories for filtering
type TemplateCategory = "all" | "single" | "double" | "creative";

const TEMPLATE_CATEGORIES: { key: TemplateCategory; labelKey: string }[] = [
  { key: "all", labelKey: "categoryAll" },
  { key: "single", labelKey: "categorySingle" },
  { key: "double", labelKey: "categoryDouble" },
  { key: "creative", labelKey: "categoryCreative" },
];

const TEMPLATE_CATEGORY_MAP: Record<string, TemplateCategory> = {
  classic: "single",
  modern: "double",
  "left-right": "single",
  timeline: "single",
  minimalist: "single",
  elegant: "single",
  creative: "creative",
  editorial: "single",
  cambridge: "creative",
  infographic: "creative",
  "sidebar-pro": "double",
};

const getTemplateKey = (templateId: string) =>
  templateId === "left-right" ? "leftRight" : templateId;

interface TemplateCardItemProps {
  index: number;
  columns: number;
  template: ResumeTemplate;
  templateName: string;
  templateDescription: string;
  selectedColor: string;
  onPreview: (cardEl?: HTMLDivElement) => void;
  onUseTemplate: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  previewLabel: string;
  useTemplateLabel: string;
}

const TemplateCardItem = memo(({
  index,
  columns,
  template,
  templateName,
  templateDescription,
  selectedColor,
  onPreview,
  onUseTemplate,
  previewLabel,
  useTemplateLabel,
}: TemplateCardItemProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.24);
  const [inView, setInView] = useState(false);

  // Stagger by row: same-row cards appear together, rows cascade
  const row = Math.floor(index / columns);
  const col = index % columns;
  const staggerDelay = row * 0.12 + col * 0.03;

  // Resolve locale for preview data
  const previewLocale = isTemplatePreviewLocale(typeof window !== 'undefined' ? (document.documentElement.lang || 'zh') : 'zh') ? (document.documentElement.lang as "zh" | "en") : "zh";

  // Observe container size
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width } = entries[0].contentRect;
      if (width > 0) {
        setScale(width / A4_WIDTH_PX);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Lazy load: only render template when in viewport
  useEffect(() => {
    const el = containerRef.current?.parentElement?.parentElement; // the motion.div
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Stagger mount: delay based on index to avoid all mounting at once
          const delay = col * 80 + row * 120; // ~80ms between same-row cards, ~120ms between rows
          setTimeout(() => setInView(true), delay);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [col, row]);

  const previewData = useMemo(
    () => createTemplatePreviewData(template, previewLocale, {
      themeColor: selectedColor || undefined,
      mockId: `template-preview-${template.id}`,
    }),
    [template, previewLocale, selectedColor]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: staggerDelay }}
    >
      <div
        className="tpl-card"
        onClick={(e) => onPreview(e.currentTarget)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--tpl-mouse-x', `${e.clientX - rect.left}px`);
          e.currentTarget.style.setProperty('--tpl-mouse-y', `${e.clientY - rect.top}px`);
        }}
      >
        {/* Skeleton shimmer placeholder */}
        <div className={`tpl-skeleton${inView ? ' tpl-skeleton-hidden' : ''}`} />

        {/* Preview thumbnail */}
        <div className="tpl-preview" ref={containerRef}>
          {inView ? (
            <div
              className="w-full h-full relative origin-top bg-white"
              style={{ transition: 'opacity 0.4s ease' }}
            >
              <div
                className="absolute top-0 left-0 bg-white"
                style={{
                  width: "210mm",
                  height: "297mm",
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                  padding: `${template.spacing.contentPadding}px`,
                  fontFamily: normalizeFontFamily(previewData.globalSettings?.fontFamily),
                }}
              >
                <ResumeTemplateComponent data={previewData} template={template} />
              </div>
            </div>
          ) : (
            /* Not in viewport — lightweight placeholder */
            <div className="w-full h-full" />
          )}
        </div>

        {/* Bottom expandable panel — Dock-style transparent gray */}
        <div className="tpl-bottom">
          <div className="tpl-content">
            <div className="tpl-name-row">
              <span className="tpl-name">{templateName}</span>
              <span className="tpl-expand-hint">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </div>
            <span className="tpl-desc">{templateDescription}</span>
          </div>
          <div className="tpl-actions">
            <button
              className="tpl-btn tpl-btn-preview"
              onClick={(e) => { e.stopPropagation(); onPreview(); }}
            >
              {previewLabel}
            </button>
            <button
              className="tpl-btn tpl-btn-use"
              onClick={(e) => { e.stopPropagation(); onUseTemplate(e); }}
            >
              {useTemplateLabel}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

const TemplatesPage = () => {
  const t = useTranslations("dashboard.templates");
  const router = useRouter();
  const createResume = useResumeStore((state) => state.createResume);
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const colorCycleRef = useRef<{ colors: { name: string; value: string }[]; index: number }>({
    colors: generateRandomColorSet(),
    index: 0,
  });
  const [presetColors, setPresetColors] = useState<{ name: string; value: string }[]>(() => colorCycleRef.current.colors);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const deferredColor = useDeferredValue(selectedColor);
  const [cardRect, setCardRect] = useState<DOMRect | null>(null);
  const [showColorHint, setShowColorHint] = useState(true);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);
  const sparkleIdRef = useRef(0);
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>("all");
  const { cursorElement } = useCloseCursor(!!previewTemplate);

  // Detect responsive column count from the grid
  const gridRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(2);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const updateColumns = () => {
      const items = grid.children;
      if (items.length < 2) return;
      const firstRect = items[0].getBoundingClientRect();
      const secondRect = items[1].getBoundingClientRect();
      setColumns(secondRect.left > firstRect.left ? Math.round(grid.offsetWidth / (secondRect.left - firstRect.left)) : 1);
    };
    const ro = new ResizeObserver(updateColumns);
    ro.observe(grid);
    updateColumns();
    return () => ro.disconnect();
  }, []);

  // Close preview: clear both template and cardRect to ensure clean state
  const closePreview = useCallback(() => {
    setPreviewTemplate(null);
    setCardRect(null);
  }, []);

  // Keyboard shortcuts: Esc to close, ← → to navigate templates
  useEffect(() => {
    if (!previewTemplate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePreview();
        return;
      }
      const filtered = activeCategory === "all"
        ? DEFAULT_TEMPLATES
        : DEFAULT_TEMPLATES.filter((t) => TEMPLATE_CATEGORY_MAP[t.id] === activeCategory);
      const currentIndex = filtered.findIndex((t) => t.id === previewTemplate);
      if (e.key === "ArrowLeft" && currentIndex > 0) {
        setPreviewTemplate(filtered[currentIndex - 1].id);
        setCardRect(null); // navigated away from original card
      } else if (e.key === "ArrowRight" && currentIndex < filtered.length - 1) {
        setPreviewTemplate(filtered[currentIndex + 1].id);
        setCardRect(null); // navigated away from original card
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewTemplate, activeCategory, closePreview]);

  useEffect(() => {
    colorCycleRef.current.index = 0;
    autoPlayRef.current = setInterval(() => {
      const cycle = colorCycleRef.current;
      cycle.index += 1;
      // When we've cycled through all colors, generate a new random set
      if (cycle.index >= cycle.colors.length) {
        cycle.index = 0;
        cycle.colors = generateRandomColorSet();
        setPresetColors(cycle.colors);
        startTransition(() => {
          setSelectedColor(cycle.colors[0].value);
        });
        return;
      }
      startTransition(() => {
        setSelectedColor(cycle.colors[cycle.index].value);
      });
    }, 3000);

    // Auto-hide color hint after 5s
    const hintTimer = setTimeout(() => setShowColorHint(false), 5000);

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
        autoPlayRef.current = null;
      }
      clearTimeout(hintTimer);
    };
  }, []);

  const handleColorSelect = (value: string) => {
    setSelectedColor(value);
    setShowColorHint(false);
    // Update ref index to match selected color for seamless resume
    const idx = colorCycleRef.current.colors.findIndex((c) => c.value === value);
    if (idx >= 0) colorCycleRef.current.index = idx;
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
  };

  // Sparkle burst on "Use Template" button
  const triggerSparkles = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const newSparkles = Array.from({ length: 7 }, () => ({
      id: sparkleIdRef.current++,
      x: cx + (Math.random() - 0.5) * 60,
      y: cy + (Math.random() - 0.5) * 40 - 10,
    }));
    setSparkles((prev) => [...prev, ...newSparkles]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => !newSparkles.find((ns) => ns.id === s.id)));
    }, 600);
  }, []);

  const docLocale = typeof document !== "undefined" ? document.documentElement.lang : "zh";
  const previewLocale = isTemplatePreviewLocale(docLocale) ? docLocale : "zh";

  const activePreviewTemplate =
    DEFAULT_TEMPLATES.find((template) => template.id === previewTemplate) ??
    null;
  const filteredTemplates = useMemo(
    () => DEFAULT_TEMPLATES.filter((template) => activeCategory === "all" || TEMPLATE_CATEGORY_MAP[template.id] === activeCategory),
    [activeCategory]
  );
  const activeCategoryMeta = TEMPLATE_CATEGORIES.find((cat) => cat.key === activeCategory) ?? TEMPLATE_CATEGORIES[0];

  // Memoize modal preview data to avoid rebuilding on every render
  const modalPreviewData = useMemo(
    () => activePreviewTemplate
      ? createTemplatePreviewData(activePreviewTemplate, previewLocale, {
        themeColor: selectedColor || undefined,
        mockId: "preview-mock-id-large",
      })
      : null,
    [activePreviewTemplate, previewLocale, selectedColor]
  );
  const modalPreviewFontFamily = useMemo(
    () => activePreviewTemplate
      ? normalizeFontFamily(modalPreviewData?.globalSettings?.fontFamily)
      : undefined,
    [activePreviewTemplate, modalPreviewData]
  );

  const handleCreateResume = (templateId: string) => {
    const template = DEFAULT_TEMPLATES.find((entry) => entry.id === templateId);
    if (!template) return;

    const resumeId = createResume(templateId);
    const { resumes, updateResume } = useResumeStore.getState();
    const resume = resumes[resumeId];

    if (resume) {
      updateResume(resumeId, {
        globalSettings: {
          ...resume.globalSettings,
          themeColor: selectedColor || template.colorScheme.primary,
          sectionSpacing: template.spacing.sectionGap,
          paragraphSpacing: template.spacing.itemGap,
          pagePadding: template.spacing.contentPadding,
        },
        basic: {
          ...resume.basic,
          layout: template.basic.layout,
        },
      });
    }

    toast.success(t("useTemplateSuccess") || "简历创建成功");
    router.push(`/app/workbench/${resumeId}`);
  };

  return (
    <>
      <ScrollArea className="h-[calc(100vh-2rem)] w-full">
        <div className="w-full mx-auto py-6 px-4 sm:px-6 relative">
          {/* Ambient color gradient — subtle tint matching selected color */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{
              background: selectedColor
                ? `radial-gradient(ellipse 80% 40% at 50% 0%, ${selectedColor}08, transparent 70%)`
                : 'none',
              opacity: selectedColor ? 1 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />
          <div className="flex flex-col space-y-5 relative">
            <div className="overflow-hidden rounded-[28px] border border-fuchsia-200/70 bg-gradient-to-br from-fuchsia-50/90 via-background to-background px-5 py-5 sm:px-6 sm:py-6 dark:border-fuchsia-900/70 dark:from-fuchsia-950/25 dark:via-background dark:to-background">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t("heroEyebrow")}</span>
                  </div>
                  <div className="max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    {t("title")}
                  </div>
                  <div className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
                    {t("heroDescription")}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Button type="button" className="h-10 rounded-xl px-4" onClick={() => router.push("/app/dashboard/resumes")}>
                      <Plus className="mr-2 h-4 w-4" />
                      {t("backToResumes")}
                    </Button>
                    <Button type="button" variant="outline" className="h-10 rounded-xl px-4" onClick={() => setActiveCategory("all")}>
                      <LayoutTemplate className="mr-2 h-4 w-4" />
                      {t("allTemplates")}
                    </Button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                  <div className="inline-flex items-center gap-2 rounded-full bg-fuchsia-100 px-3 py-1.5 text-sm font-medium text-fuchsia-700 dark:bg-fuchsia-950/50 dark:text-fuchsia-300">
                    <LayoutTemplate className="h-4 w-4" />
                    <span>{t("libraryBadge")}</span>
                  </div>

                  <div className="grid w-full min-w-[280px] grid-cols-2 gap-3 sm:w-[340px]">
                    {[
                      { label: t("visible"), value: String(filteredTemplates.length), icon: Eye },
                      { label: t("category"), value: t(activeCategoryMeta.labelKey), icon: LayoutTemplate },
                      { label: t("colors"), value: String(presetColors.length), icon: Palette },
                      { label: t("library"), value: String(DEFAULT_TEMPLATES.length), icon: Sparkles },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-sm shadow-black/[0.02]">
                          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                            <Icon className="h-3.5 w-3.5" />
                            <span>{item.label}</span>
                          </div>
                          <div className="mt-2 text-xl font-semibold tracking-tight text-foreground truncate">
                            {item.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-border/60 bg-background/70 px-4 py-4 sm:px-5 backdrop-blur-sm shadow-sm shadow-black/[0.02]">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-2">
                  <div className="text-sm font-medium text-foreground">
                    {t("browseByLayout")}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {TEMPLATE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setActiveCategory(cat.key)}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 border",
                          activeCategory === cat.key
                            ? "bg-foreground text-background border-foreground shadow-sm"
                            : "bg-background/80 border-border/60 text-muted-foreground hover:text-foreground hover:border-border"
                        )}
                      >
                        {t(cat.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-sm font-medium text-foreground">
                    {t("themeColor")}
                  </div>
                  <div className="tpl-color-bar flex items-center space-x-2 bg-muted/30 p-2 rounded-full border border-border/60 overflow-x-auto relative">
                    <AnimatePresence mode="popLayout">
                      {presetColors.map((color, idx) => (
                        <motion.button
                          key={`${color.name}-${idx}`}
                          layout
                          type="button"
                          onClick={() => handleColorSelect(color.value)}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.03 }}
                          className={cn(
                            "relative w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 hover:scale-110",
                            selectedColor === color.value
                              ? "ring-2 ring-primary ring-offset-2 dark:ring-offset-gray-950 scale-110 tpl-color-active"
                              : ""
                          )}
                          title={color.name === "default" ? "Default" : color.name}
                        >
                          {color.value ? (
                            <div
                              className="w-full h-full rounded-full border border-black/10 dark:border-white/10 shadow-sm transition-colors duration-500"
                              style={{ backgroundColor: hslToHex(color.value) }}
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 border border-gray-300 dark:border-gray-700 shadow-sm flex items-center justify-center">
                              <svg className="w-3 h-3 text-gray-400 dark:text-gray-500" viewBox="0 0 12 12" fill="none">
                                <rect x="0" y="0" width="6" height="6" fill="currentColor" opacity="0.3" />
                                <rect x="6" y="6" width="6" height="6" fill="currentColor" opacity="0.3" />
                                <rect x="6" y="0" width="6" height="6" fill="currentColor" opacity="0.15" />
                                <rect x="0" y="6" width="6" height="6" fill="currentColor" opacity="0.15" />
                              </svg>
                            </div>
                          )}
                        </motion.button>
                      ))}
                    </AnimatePresence>
                    <AnimatePresence>
                      {showColorHint && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.25 }}
                          className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-2.5 py-1 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 pointer-events-none"
                        >
                          {t("pickColorHint")}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            <div ref={gridRef} className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-3 sm:gap-4">
              {filteredTemplates.map((template, index) => {
                const templateKey = getTemplateKey(template.id);
                return (
                  <TemplateCardItem
                    key={template.id}
                    index={index}
                    columns={columns}
                    template={template}
                    templateName={t(`${templateKey}.name`)}
                    templateDescription={t(`${templateKey}.description`)}
                    selectedColor={deferredColor}
                    onPreview={(cardEl) => {
                      if (cardEl) setCardRect(cardEl.getBoundingClientRect());
                      setPreviewTemplate(template.id);
                    }}
                    onUseTemplate={(e) => {
                      if (e) triggerSparkles(e);
                      handleCreateResume(template.id);
                    }}
                    previewLabel={t("preview")}
                    useTemplateLabel={t("useTemplate")}
                  />
                );
              })}
            </div>

            {/* Morphing Modal — expand from card position */}
            <AnimatePresence
              onExitComplete={() => {
                // Ensure cardRect is always cleaned up after exit animation
                setCardRect(null);
              }}
            >
              {activePreviewTemplate && (
                <>
                  {/* Overlay */}
                  <motion.div
                    key="tpl-overlay"
                    data-dialog-overlay
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] cursor-none"
                    onClick={() => closePreview()}
                  />
                  {/* Modal content */}
                  <motion.div
                    key={`tpl-modal-${activePreviewTemplate.id}`}
                    initial={cardRect ? {
                      position: 'fixed',
                      left: cardRect.left + cardRect.width / 2,
                      top: cardRect.top + cardRect.height / 2,
                      width: 680,
                      maxWidth: 'calc(100vw - 2rem)',
                      maxHeight: 'calc(100vh - 4rem)',
                      x: '-50%',
                      y: '-50%',
                      scale: cardRect.width / 680,
                      borderRadius: 20,
                      overflow: 'hidden',
                      zIndex: 51,
                      opacity: 0.6,
                    } : {
                      position: 'fixed',
                      left: '50%',
                      top: '50%',
                      width: 680,
                      maxWidth: 'calc(100vw - 2rem)',
                      maxHeight: 'calc(100vh - 4rem)',
                      x: '-50%',
                      y: '-50%',
                      scale: 0.85,
                      borderRadius: 16,
                      overflow: 'hidden',
                      zIndex: 51,
                      opacity: 0,
                    }}
                    animate={{
                      position: 'fixed',
                      left: '50%',
                      top: '50%',
                      width: 680,
                      maxWidth: 'calc(100vw - 2rem)',
                      maxHeight: 'calc(100vh - 4rem)',
                      x: '-50%',
                      y: '-50%',
                      scale: 1,
                      borderRadius: 16,
                      overflow: 'hidden',
                      zIndex: 51,
                      opacity: 1,
                    }}
                    exit={cardRect ? {
                      position: 'fixed',
                      left: cardRect.left + cardRect.width / 2,
                      top: cardRect.top + cardRect.height / 2,
                      width: 680,
                      maxWidth: 'calc(100vw - 2rem)',
                      maxHeight: 'calc(100vh - 4rem)',
                      x: '-50%',
                      y: '-50%',
                      scale: cardRect.width / 680,
                      borderRadius: 20,
                      overflow: 'hidden',
                      zIndex: 51,
                      opacity: 0,
                    } : {
                      position: 'fixed',
                      left: '50%',
                      top: '50%',
                      width: 680,
                      maxWidth: 'calc(100vw - 2rem)',
                      maxHeight: 'calc(100vh - 4rem)',
                      x: '-50%',
                      y: '-50%',
                      scale: 0.85,
                      borderRadius: 16,
                      overflow: 'hidden',
                      zIndex: 51,
                      opacity: 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 350,
                      damping: 30,
                      mass: 0.8,
                    }}
                    className="bg-white dark:bg-gray-900 shadow-2xl flex flex-col"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tpl-preview-title"
                  >
                    <div className="border-b border-gray-100 dark:border-gray-800 px-4 py-4">
                      <h2 id="tpl-preview-title" className="text-lg font-medium leading-none tracking-tight">
                        {t(`${getTemplateKey(activePreviewTemplate.id)}.name`)}
                      </h2>
                    </div>
                    <div
                      className="overflow-hidden flex items-center justify-center bg-gray-50 dark:bg-gray-950 py-8 pointer-events-none flex-1 min-h-0"
                      style={{
                        backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.06) 1px, transparent 1px)',
                        backgroundSize: '16px 16px',
                      }}
                    >
                      <div
                        className="relative bg-white shadow-md ring-1 ring-gray-200/50 overflow-hidden"
                        style={{ width: "420px", height: "594px" }}
                      >
                        <div
                          className="absolute top-0 left-0 bg-white"
                          style={{
                            width: "210mm",
                            height: "297mm",
                            transform: `scale(${PREVIEW_MODAL_SCALE})`,
                            transformOrigin: "top left",
                            padding: `${activePreviewTemplate.spacing.contentPadding}px`,
                            fontFamily: modalPreviewFontFamily,
                          }}
                        >
                          <ResumeTemplateComponent
                            data={modalPreviewData!}
                            template={activePreviewTemplate}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-3">
                      <div className="flex items-center justify-center gap-2">
                        <AnimatePresence mode="popLayout">
                          {presetColors.map((color, idx) => (
                            <motion.button
                              key={`${color.name}-${idx}`}
                              layout
                              type="button"
                              onClick={() => handleColorSelect(color.value)}
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ duration: 0.3, delay: idx * 0.03 }}
                              className={cn(
                                "relative w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 hover:scale-110",
                                selectedColor === color.value
                                  ? "ring-2 ring-primary ring-offset-2 dark:ring-offset-gray-900 scale-110"
                                  : ""
                              )}
                              title={color.name === "default" ? "Default" : color.name}
                            >
                              {color.value ? (
                                <div
                                  className="w-full h-full rounded-full border border-black/10 dark:border-white/10 shadow-sm transition-colors duration-500"
                                  style={{ backgroundColor: hslToHex(color.value) }}
                                />
                              ) : (
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 border border-gray-300 dark:border-gray-700 shadow-sm flex items-center justify-center">
                                  <svg className="w-2.5 h-2.5 text-gray-400 dark:text-gray-500" viewBox="0 0 12 12" fill="none">
                                    <rect x="0" y="0" width="6" height="6" fill="currentColor" opacity="0.3" />
                                    <rect x="6" y="6" width="6" height="6" fill="currentColor" opacity="0.3" />
                                    <rect x="6" y="0" width="6" height="6" fill="currentColor" opacity="0.15" />
                                    <rect x="0" y="6" width="6" height="6" fill="currentColor" opacity="0.15" />
                                  </svg>
                                </div>
                              )}
                            </motion.button>
                          ))}
                        </AnimatePresence>
                      </div>
                      <Button
                        className="w-full relative overflow-visible"
                        onClick={(e) => {
                          triggerSparkles(e);
                          const templateId = activePreviewTemplate.id;
                          closePreview();
                          handleCreateResume(templateId);
                        }}
                      >
                        {t("useTemplate")}
                      </Button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </ScrollArea>
      {/* Sparkle particles — portal to body */}
      <AnimatePresence>
        {sparkles.map((s) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 1, scale: 0.5, y: 0 }}
            animate={{ opacity: 0, scale: 1.2, y: -20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              position: "fixed",
              left: s.x,
              top: s.y,
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--primary, #3b82f6)",
              pointerEvents: "none",
              zIndex: 9999,
              boxShadow: "0 0 6px var(--primary, #3b82f6)",
            }}
          />
        ))}
      </AnimatePresence>
      {cursorElement}
    </>
  );
};

export const runtime = "edge";

export default TemplatesPage;
