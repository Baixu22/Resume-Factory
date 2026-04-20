import { useMemo } from "react";
import { Layout } from "lucide-react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "@/i18n/compat/client";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet-no-overlay";
import { cn } from "@/lib/utils";
import { DEFAULT_TEMPLATES } from "@/config";
import { useResumeStore } from "@/store/useResumeStore";
import { ScrollArea } from "@/components/ui/scroll-area";
import ResumeTemplateComponent from "@/components/templates";
import {
  createTemplatePreviewData,
  isTemplatePreviewLocale,
} from "@/lib/templatePreview";
import { normalizeFontFamily } from "@/utils/fonts";

type TemplateItem = (typeof DEFAULT_TEMPLATES)[number];

const A4_WIDTH_PX = 793.7;

interface TemplatePreviewProps {
  template: TemplateItem;
  previewData: ReturnType<typeof createTemplatePreviewData>;
  isActive: boolean;
  onSelect: (templateId: string) => void;
}

const TemplatePreview = ({
  template,
  previewData,
  isActive,
  onSelect,
}: TemplatePreviewProps) => {
  // Scale the 210mm A4 paper to fit the card width
  const cardWidth = 160; // approx card width in the 4-col grid
  const scale = cardWidth / A4_WIDTH_PX;

  return (
    <button
      onClick={() => onSelect(template.id)}
      className={cn(
        "relative group rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-[1.02] text-left",
        isActive
          ? "border-primary dark:border-primary shadow-lg dark:shadow-primary/30"
          : "border-gray-100 hover:border-gray-200 dark:border-neutral-800 dark:hover:border-neutral-700"
      )}
    >
      <div
        className="relative aspect-[210/297] w-full overflow-hidden bg-white dark:bg-gray-900"
      >
        {/* Live-rendered template preview */}
        <div
          style={{
            width: `${A4_WIDTH_PX}px`,
            height: `${A4_WIDTH_PX * (297 / 210)}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            padding: `${template.spacing.contentPadding}px`,
            fontFamily: normalizeFontFamily(previewData.globalSettings?.fontFamily),
          }}
        >
          <ResumeTemplateComponent data={previewData} template={template} />
        </div>
      </div>
      {isActive && (
        <motion.div
          layoutId="template-selected"
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/10 dark:bg-black/40 pointer-events-none"
        >
          <Layout className="h-8 w-8 text-primary shadow-sm" />
        </motion.div>
      )}
    </button>
  );
};

interface TemplateSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TemplateSheet = ({ open, onOpenChange }: TemplateSheetProps) => {
  const locale = useLocale();
  const t = useTranslations("templates");
  const previewLocale = isTemplatePreviewLocale(locale)
    ? locale
    : ("zh" as const);
  const { activeResume, setTemplate } = useResumeStore();

  const currentTemplate =
    DEFAULT_TEMPLATES.find((template) => template.id === activeResume?.templateId) ||
    DEFAULT_TEMPLATES[0];

  // Create preview data for each template
  const previewDataMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof createTemplatePreviewData>> = {};
    for (const template of DEFAULT_TEMPLATES) {
      map[template.id] = createTemplatePreviewData(template, previewLocale, {
        mockId: `sheet-preview-${previewLocale}-${template.id}`,
      });
    }
    return map;
  }, [previewLocale]);

  const handleSelect = (templateId: string) => {
    setTemplate(templateId);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        forceMount
        className="w-1/2 sm:max-w-1/2"
      >
        <SheetHeader>
          <SheetTitle>{t("switchTemplate")}</SheetTitle>
        </SheetHeader>
        <SheetDescription />

        <div className="mt-4 h-[calc(100vh-8rem)]">
          <ScrollArea className="h-full w-full pr-4">
            <div className="grid grid-cols-4 gap-4 pb-8">
              {DEFAULT_TEMPLATES.map((template) => (
                <TemplatePreview
                  key={template.id}
                  template={template}
                  previewData={previewDataMap[template.id]}
                  isActive={template.id === currentTemplate.id}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TemplateSheet;
