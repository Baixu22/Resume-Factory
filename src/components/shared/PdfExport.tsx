import React, { useState } from "react";
import { useTranslations } from "@/i18n/compat/client";
import {
  Download,
  Loader2,
  FileJson,
  Printer,
  ChevronDown,
  FileText,
  Image,
  Code2
} from "lucide-react";
import { RiMarkdownLine, RiFileWordLine } from "@remixicon/react";
import { useResumeStore } from "@/store/useResumeStore";
import { Button } from "@/components/ui/button";
import {
  exportResumeAsJson,
  exportResumeAsMarkdown,
  exportToPdf,
  exportToDocx,
  exportToPng,
  exportToHtml
} from "@/utils/export";
import { exportResumeToBrowserPrint } from "@/utils/print";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const PdfExport = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [isExportingMarkdown, setIsExportingMarkdown] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const { activeResume } = useResumeStore();
  const { globalSettings = {}, title } = activeResume || {};
  const t = useTranslations("pdfExport");
  const tBasicField = useTranslations("workbench.basicPanel.basicFields");

  const handleExport = async () => {
    await exportToPdf({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExporting(true),
      onEnd: () => setIsExporting(false),
      successMessage: t("toast.success"),
      errorMessage: t("toast.error")
    });
  };

  const handleDocxExport = async () => {
    await exportToDocx({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingDocx(true),
      onEnd: () => setIsExportingDocx(false),
      successMessage: t("toast.docxSuccess"),
      errorMessage: t("toast.docxError")
    });
  };

  const handlePngExport = async () => {
    await exportToPng({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingPng(true),
      onEnd: () => setIsExportingPng(false),
      successMessage: t("toast.pngSuccess"),
      errorMessage: t("toast.pngError")
    });
  };

  const handleHtmlExport = async () => {
    await exportToHtml({
      elementId: "resume-preview",
      title: title || "resume",
      pagePadding: globalSettings?.pagePadding || 0,
      fontFamily: globalSettings?.fontFamily,
      onStart: () => setIsExportingHtml(true),
      onEnd: () => setIsExportingHtml(false),
      successMessage: t("toast.htmlSuccess"),
      errorMessage: t("toast.htmlError")
    });
  };

  const handleJsonExport = () => {
    exportResumeAsJson({
      resume: activeResume,
      title,
      onStart: () => setIsExportingJson(true),
      onEnd: () => setIsExportingJson(false),
      successMessage: t("toast.jsonSuccess"),
      errorMessage: t("toast.jsonError")
    });
  };

  const handleMarkdownExport = () => {
    exportResumeAsMarkdown({
      resume: activeResume,
      title,
      onStart: () => setIsExportingMarkdown(true),
      onEnd: () => setIsExportingMarkdown(false),
      successMessage: t("toast.markdownSuccess"),
      errorMessage: t("toast.markdownError"),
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

  const handlePrint = async () => {
    const resumeContent = document.getElementById("resume-preview");
    if (!resumeContent) {
      console.error("Resume content not found");
      return;
    }

    const pagePadding = globalSettings?.pagePadding || 0;
    await exportResumeToBrowserPrint(
      resumeContent,
      pagePadding,
      globalSettings?.fontFamily
    );
  };

  const isLoading = isExporting || isExportingJson || isExportingMarkdown || isExportingDocx || isExportingPng || isExportingHtml;
  const loadingText = isExporting
    ? t("button.exporting")
    : isExportingDocx
      ? t("button.exportingDocx")
      : isExportingPng
        ? t("button.exportingPng")
        : isExportingHtml
          ? t("button.exportingHtml")
          : isExportingJson
            ? t("button.exportingJson")
            : isExportingMarkdown
              ? t("button.exportingMarkdown")
              : "";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className={cn(
              "group/export h-9 px-4 rounded-lg text-sm font-medium gap-2 flex items-center",
              "bg-gradient-to-b from-foreground to-foreground/90 text-background",
              "border border-foreground/10",
              "shadow-[inset_0_1px_0_0_hsl(var(--background)/0.15),0_2px_6px_-1px_hsl(var(--foreground)/0.3)]",
              "hover:shadow-[inset_0_1px_0_0_hsl(var(--background)/0.2),0_4px_12px_-2px_hsl(var(--foreground)/0.4)]",
              "hover:-translate-y-[1px]",
              "active:translate-y-0 active:shadow-[inset_0_1px_0_0_hsl(var(--background)/0.1),0_1px_2px_-1px_hsl(var(--foreground)/0.3)]",
              "transition-all duration-200 ease-out",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            )}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{loadingText}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{t("button.export")}</span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 ml-1 opacity-70 transition-transform duration-300",
                    "group-data-[state=open]/export:rotate-180"
                  )}
                />
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[14rem] fancy-menu">
          <DropdownMenuLabel>Document</DropdownMenuLabel>
          <DropdownMenuItem onClick={handleExport} disabled={isLoading}>
            <Download className="w-4 h-4 mr-2" />
            {t("button.exportPdf")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDocxExport} disabled={isLoading}>
            <RiFileWordLine className="w-4 h-4 mr-2" />
            {t("button.exportDocx")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handlePrint} disabled={isLoading}>
            <Printer className="w-4 h-4 mr-2" />
            {t("button.print")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Image &amp; Code</DropdownMenuLabel>
          <DropdownMenuItem onClick={handlePngExport} disabled={isLoading}>
            <Image className="w-4 h-4 mr-2" />
            {t("button.exportPng")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleHtmlExport} disabled={isLoading}>
            <Code2 className="w-4 h-4 mr-2" />
            {t("button.exportHtml")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Data</DropdownMenuLabel>
          <DropdownMenuItem onClick={handleJsonExport} disabled={isLoading}>
            <FileJson className="w-4 h-4 mr-2" />
            {t("button.exportJson")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleMarkdownExport} disabled={isLoading}>
            <RiMarkdownLine className="w-4 h-4 mr-2" />
            {t("button.exportMarkdown")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default PdfExport;
