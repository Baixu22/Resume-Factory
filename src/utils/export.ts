import { toast } from "sonner";
import html2canvas from "html2canvas";
import { PDF_EXPORT_CONFIG } from "@/config";
import { normalizeFontFamily, getFontFaceCss } from "@/utils/fonts";
import { ResumeData } from "@/types/resume";
import { generateResumeMarkdown, ResumeMarkdownOptions } from "@/utils/markdown";

const INVALID_FILE_NAME_CHAR_REGEX = /[\\/:*?"<>|]/g;

const getSafeFileName = (title?: string) => {
  const normalized = (title || "resume")
    .trim()
    .replace(INVALID_FILE_NAME_CHAR_REGEX, "_")
    .replace(/\s+/g, " ");

  return normalized || "resume";
};

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
};

const downloadTextFile = (content: string, fileName: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, fileName);
};

export const getOptimizedStyles = () => {
  const styleCache = new Map();
  const startTime = performance.now();

  const styles = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules)
          .filter((rule) => {
            const ruleText = rule.cssText;
            const normalizedRuleText = ruleText.toLowerCase();
            if (styleCache.has(ruleText)) return false;
            styleCache.set(ruleText, true);

            if (rule instanceof CSSFontFaceRule) return false;
            if (rule instanceof CSSImportRule) return false;
            if (normalizedRuleText.includes("fonts.googleapis.com")) return false;
            if (normalizedRuleText.includes("fonts.gstatic.com")) return false;
            if (ruleText.includes("font-family")) return false;
            if (ruleText.includes("@keyframes")) return false;
            if (ruleText.includes("animation")) return false;
            if (ruleText.includes("transition")) return false;
            if (ruleText.includes("hover")) return false;
            return true;
          })
          .map((rule) => rule.cssText)
          .join("\n");
      } catch (e) {
        console.warn("Style processing error:", e);
        return "";
      }
    })
    .join("\n");

  console.log(`Style processing took ${performance.now() - startTime}ms`);
  return styles;
};

export const optimizeImages = async (element: HTMLElement) => {
  const startTime = performance.now();
  const images = element.getElementsByTagName("img");

  const imagePromises = Array.from(images)
    .filter((img) => !img.src.startsWith("data:"))
    .map(async (img) => {
      try {
        const response = await fetch(img.src);
        const blob = await response.blob();
        return new Promise<void>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            img.src = reader.result as string;
            resolve();
          };
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        console.error("Image conversion error:", error);
        return Promise.resolve();
      }
    });

  await Promise.all(imagePromises);
  console.log(`Image processing took ${performance.now() - startTime}ms`);
};

export interface ExportToPdfOptions {
  elementId: string;
  title: string;
  pagePadding: number;
  fontFamily?: string;
  onStart?: () => void;
  onEnd?: () => void;
  successMessage?: string;
  errorMessage?: string;
}

interface ExportResumeFileOptions {
  resume?: ResumeData | null;
  title?: string;
  onStart?: () => void;
  onEnd?: () => void;
  successMessage?: string;
  errorMessage?: string;
}

interface ExportResumeMarkdownOptions extends ExportResumeFileOptions {
  markdownOptions?: ResumeMarkdownOptions;
}

export const exportResumeAsJson = ({
  resume,
  title,
  onStart,
  onEnd,
  successMessage,
  errorMessage
}: ExportResumeFileOptions) => {
  onStart?.();

  try {
    if (!resume) {
      throw new Error("No active resume");
    }

    const json = JSON.stringify(resume, null, 2);
    const fileName = `${getSafeFileName(title || resume.title)}.json`;
    downloadTextFile(json, fileName, "application/json;charset=utf-8");
    if (successMessage) toast.success(successMessage);
  } catch (error) {
    console.error("JSON export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};

export const exportResumeAsMarkdown = ({
  resume,
  title,
  onStart,
  onEnd,
  successMessage,
  errorMessage,
  markdownOptions
}: ExportResumeMarkdownOptions) => {
  onStart?.();

  try {
    if (!resume) {
      throw new Error("No active resume");
    }

    const markdown = generateResumeMarkdown(resume, markdownOptions);
    const fileName = `${getSafeFileName(title || resume.title)}.md`;
    downloadTextFile(markdown, fileName, "text/markdown;charset=utf-8");
    if (successMessage) toast.success(successMessage);
  } catch (error) {
    console.error("Markdown export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};

// ============================================================
//  New export formats: DOCX, PNG, HTML
// ============================================================

interface ExportElementOptions {
  elementId: string;
  title: string;
  pagePadding: number;
  fontFamily?: string;
  onStart?: () => void;
  onEnd?: () => void;
  successMessage?: string;
  errorMessage?: string;
}

/**
 * Clone and prepare the resume preview element for export.
 * Handles scale→zoom conversion, style cleanup, image inlining.
 */
const prepareClonedElement = async (elementId: string, fontFamily?: string) => {
  const pdfElement = document.querySelector<HTMLElement>(`#${elementId}`);
  if (!pdfElement) {
    throw new Error(`Element #${elementId} not found`);
  }

  const clonedElement = pdfElement.cloneNode(true) as HTMLElement;
  const selectedFontFamily = normalizeFontFamily(fontFamily);
  const transformValue = clonedElement.style.transform || "";
  const scaleMatch = transformValue.match(/scale\(([\d.]+)\)/);

  if (scaleMatch) {
    const scale = Number(scaleMatch[1]);
    if (Number.isFinite(scale) && scale > 0 && scale < 1) {
      clonedElement.style.removeProperty("transform");
      clonedElement.style.removeProperty("transform-origin");
      clonedElement.style.setProperty("width", "100%", "important");
      clonedElement.style.setProperty("zoom", String(scale));
    }
  }

  clonedElement.style.setProperty("width", "100%", "important");
  clonedElement.style.setProperty("box-sizing", "border-box");
  clonedElement.style.setProperty("font-family", selectedFontFamily, "important");

  // Hide page break lines
  const pageBreakLines = clonedElement.querySelectorAll<HTMLElement>(".page-break-line");
  pageBreakLines.forEach((line) => {
    line.style.display = "none";
  });

  // Inline remote images to base64
  await optimizeImages(clonedElement);

  return { clonedElement, selectedFontFamily };
};

/**
 * Export resume as Word (.doc) file.
 * Uses pure HTML saved as .doc - Word natively opens HTML files.
 * Inline computed styles for each element to avoid bundling Tailwind CSS.
 * Uses absolute URL font references (not base64) to keep file size small.
 */
export const exportToDocx = async ({
  elementId,
  title,
  pagePadding,
  fontFamily,
  onStart,
  onEnd,
  successMessage,
  errorMessage
}: ExportElementOptions) => {
  onStart?.();

  try {
    const pdfElement = document.querySelector<HTMLElement>(`#${elementId}`);
    if (!pdfElement) {
      throw new Error(`Element #${elementId} not found`);
    }

    const selectedFontFamily = normalizeFontFamily(fontFamily);
    // Use URL references instead of base64 to keep file small
    const fontFaceStyles = await getFontFaceCss(selectedFontFamily, false);
    // Convert relative font URLs to absolute
    const absoluteFontStyles = fontFaceStyles.replace(
      /url\("\/fonts\//g,
      `url("${window.location.origin}/fonts/`
    );

    // Inline all computed styles into the cloned element
    const inlinedHtml = inlineElementStyles(pdfElement, [".page-break-line", ".grammar-error"]);

    const htmlContent = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    ${absoluteFontStyles}
    @page {
      size: A4;
      margin: ${pagePadding}mm;
    }
    body {
      font-family: ${selectedFontFamily};
    }
  </style>
</head>
<body>
  ${inlinedHtml}
</body>
</html>`.trim();

    const blob = new Blob([htmlContent], { type: "application/msword" });
    const fileName = `${getSafeFileName(title)}.doc`;
    downloadBlob(blob, fileName);

    if (successMessage) toast.success(successMessage);
  } catch (error) {
    console.error("DOC export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};

/**
 * Export resume as PNG image.
 * Uses html2canvas to capture the resume preview at high DPI.
 */
export const exportToPng = async ({
  elementId,
  title,
  pagePadding,
  fontFamily,
  onStart,
  onEnd,
  successMessage,
  errorMessage
}: ExportElementOptions) => {
  onStart?.();

  try {
    const element = document.querySelector<HTMLElement>(`#${elementId}`);
    if (!element) {
      throw new Error(`Element #${elementId} not found`);
    }

    const canvas = await html2canvas(element, {
      scale: 2, // 2x for retina quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      onclone: (clonedDoc) => {
        const clonedEl = clonedDoc.getElementById(elementId);
        if (clonedEl) {
          // Ensure consistent rendering
          clonedEl.style.transform = "none";
          clonedEl.style.transformOrigin = "top left";

          // Hide page break lines and grammar error highlights
          clonedEl.querySelectorAll<HTMLElement>(".page-break-line").forEach((el) => {
            el.style.display = "none";
          });
          clonedEl.querySelectorAll<HTMLElement>(".grammar-error").forEach((el) => {
            el.style.borderBottom = "none";
            el.style.backgroundColor = "transparent";
          });
        }
      }
    });

    canvas.toBlob((blob) => {
      if (!blob) {
        throw new Error("Failed to generate PNG blob");
      }
      const fileName = `${getSafeFileName(title)}.png`;
      downloadBlob(blob, fileName);
      if (successMessage) toast.success(successMessage);
    }, "image/png");
  } catch (error) {
    console.error("PNG export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};

/**
 * Inline computed styles from the original element into the cloned element.
 * Removes excluded selectors, skips default/inherited values to keep output small.
 * Returns the outerHTML string of the styled clone.
 */
const inlineElementStyles = (
  originalElement: HTMLElement,
  excludeSelectors: string[] = []
): string => {
  const clone = originalElement.cloneNode(true) as HTMLElement;

  // Remove excluded elements (page-break-lines, grammar-error markers, etc.)
  excludeSelectors.forEach((selector) => {
    clone.querySelectorAll(selector).forEach((el) => el.remove());
  });

  // Remove grammar error visual styling from remaining elements
  clone.querySelectorAll<HTMLElement>(".grammar-error").forEach((el) => {
    el.classList.remove("grammar-error");
    el.style.removeProperty("border-bottom");
    el.style.removeProperty("background-color");
  });

  // List of CSS properties we care about for visual fidelity
  const RELEVANT_PROPERTIES = [
    "display", "position", "top", "left", "right", "bottom",
    "width", "height", "max-width", "max-height", "min-width", "min-height",
    "margin", "margin-top", "margin-right", "margin-bottom", "margin-left",
    "padding", "padding-top", "padding-right", "padding-bottom", "padding-left",
    "font-family", "font-size", "font-weight", "font-style", "line-height",
    "letter-spacing", "text-align", "text-decoration", "text-transform",
    "color", "background", "background-color", "background-image",
    "border", "border-top", "border-right", "border-bottom", "border-left",
    "border-radius", "border-collapse",
    "flex", "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis",
    "align-items", "align-self", "justify-content", "gap",
    "grid-template-columns", "grid-template-rows", "grid-column", "grid-row",
    "float", "clear", "overflow", "white-space", "word-break", "word-spacing",
    "list-style", "list-style-type", "vertical-align",
    "opacity", "visibility", "z-index",
    "box-sizing", "box-shadow", "outline",
    "transform", "transform-origin"
  ];

  // Default browser values to skip (to reduce output size)
  const DEFAULT_VALUES: Record<string, string[]> = {
    "display": ["inline"],
    "position": ["static"],
    "float": ["none"],
    "clear": ["none"],
    "visibility": ["visible"],
    "opacity": ["1"],
    "z-index": ["auto"],
    "overflow": ["visible"],
    "box-sizing": ["content-box"],
    "white-space": ["normal"],
    "word-break": ["normal"],
    "text-decoration": ["none solid rgb(0, 0, 0)", "none"],
    "text-transform": ["none"],
    "font-style": ["normal"],
    "font-weight": ["400", "normal"],
    "letter-spacing": ["normal"],
    "word-spacing": ["normal"],
    "line-height": ["normal"],
    "list-style": ["disc outside none"],
    "list-style-type": ["disc"],
    "vertical-align": ["baseline"],
    "border-collapse": ["separate"],
    "outline": ["none"],
    "box-shadow": ["none"],
    "transform": ["none"],
    "flex-grow": ["0"],
    "flex-shrink": ["1"],
    "flex-basis": ["auto"],
    "align-self": ["auto"],
  };

  const walk = (orig: Element, cloned: Element) => {
    if (!(orig instanceof HTMLElement) || !(cloned instanceof HTMLElement)) return;

    const computed = window.getComputedStyle(orig);
    const stylesToInline: string[] = [];

    for (const prop of RELEVANT_PROPERTIES) {
      const value = computed.getPropertyValue(prop);
      if (!value) continue;

      // Skip default values to reduce output size
      const defaults = DEFAULT_VALUES[prop];
      if (defaults && defaults.some((d) => value === d)) continue;

      // Skip if already set as inline style on the clone
      if (cloned.style.getPropertyValue(prop)) continue;

      stylesToInline.push(`${prop}: ${value}`);
    }

    if (stylesToInline.length > 0) {
      cloned.setAttribute("style", stylesToInline.join("; ") + ";" + (cloned.getAttribute("style") || ""));
    }

    // Recurse into children
    const origChildren = orig.children;
    const clonedChildren = cloned.children;
    for (let i = 0; i < Math.min(origChildren.length, clonedChildren.length); i++) {
      walk(origChildren[i], clonedChildren[i]);
    }
  };

  walk(originalElement, clone);

  return clone.outerHTML;
};

/**
 * Export resume as a self-contained HTML file.
 * Uses inline computed styles instead of bundled CSS for minimal file size.
 * Uses URL-based font references to keep file small (not base64 inline).
 */
export const exportToHtml = async ({
  elementId,
  title,
  pagePadding,
  fontFamily,
  onStart,
  onEnd,
  successMessage,
  errorMessage
}: ExportElementOptions) => {
  onStart?.();

  try {
    const pdfElement = document.querySelector<HTMLElement>(`#${elementId}`);
    if (!pdfElement) {
      throw new Error(`Element #${elementId} not found`);
    }

    const selectedFontFamily = normalizeFontFamily(fontFamily);
    // Use URL references instead of base64 to keep file small
    const fontFaceStyles = await getFontFaceCss(selectedFontFamily, false);
    // Convert relative font URLs to absolute
    const absoluteFontStyles = fontFaceStyles.replace(
      /url\("\/fonts\//g,
      `url("${window.location.origin}/fonts/`
    );

    // Inline all computed styles into the cloned element (no full CSS bundle)
    const inlinedHtml = inlineElementStyles(pdfElement, [".page-break-line"]);

    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${getSafeFileName(title)}</title>
  <style>
    ${absoluteFontStyles}
    @page {
      size: A4;
      margin: 0;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: white !important;
      font-family: ${selectedFontFamily} !important;
    }
  </style>
</head>
<body>
  ${inlinedHtml}
</body>
</html>`.trim();

    const fileName = `${getSafeFileName(title)}.html`;
    downloadTextFile(htmlContent, fileName, "text/html;charset=utf-8");

    if (successMessage) toast.success(successMessage);
  } catch (error) {
    console.error("HTML export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};

export const exportToPdf = async ({
  elementId,
  title,
  pagePadding,
  fontFamily,
  onStart,
  onEnd,
  successMessage,
  errorMessage
}: ExportToPdfOptions) => {
  const exportStartTime = performance.now();
  onStart?.();

  try {
    const pdfElement = document.querySelector<HTMLElement>(`#${elementId}`);
    if (!pdfElement) {
      throw new Error(`PDF element #${elementId} not found`);
    }

    const clonedElement = pdfElement.cloneNode(true) as HTMLElement;
    const selectedFontFamily = normalizeFontFamily(fontFamily);
    const transformValue = clonedElement.style.transform || "";
    const scaleMatch = transformValue.match(/scale\(([\d.]+)\)/);
    
    if (scaleMatch) {
      const scale = Number(scaleMatch[1]);
      if (Number.isFinite(scale) && scale > 0 && scale < 1) {
        // 服务端导出前将 transform 缩放转为 zoom，避免分页计算偏差
        clonedElement.style.removeProperty("transform");
        clonedElement.style.removeProperty("transform-origin");
        clonedElement.style.setProperty("width", "100%", "important");
        clonedElement.style.setProperty("zoom", String(scale));
      }
    }

    // 采用 PdfExport.tsx 中的逻辑，统一宽度和 padding 处理
    clonedElement.style.setProperty("width", "100%", "important");
    clonedElement.style.setProperty("padding", "0", "important");
    clonedElement.style.setProperty("box-sizing", "border-box");
    clonedElement.style.setProperty("font-family", selectedFontFamily, "important");

    const pageBreakLines = clonedElement.querySelectorAll<HTMLElement>(".page-break-line");
    pageBreakLines.forEach((line) => {
      line.style.display = "none";
    });

    const [capturedStyles] = await Promise.all([
      getOptimizedStyles(),
      optimizeImages(clonedElement)
    ]);

    // 注入 PdfExport.tsx 中的样式增强
    const styles = `
      ${capturedStyles}
      html, body { background: white !important; background-color: white !important; }
      html, body, #${elementId} {
        background: white !important;
        background-color: white !important;
        font-family: ${selectedFontFamily} !important;
      }
    `;

    const response = await fetch(PDF_EXPORT_CONFIG.SERVER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content: clonedElement.outerHTML,
        styles,
        margin: pagePadding
      }),
      mode: "cors",
      signal: AbortSignal.timeout(PDF_EXPORT_CONFIG.TIMEOUT)
    });

    if (!response.ok) {
      throw new Error(`PDF generation failed: ${response.status}`);
    }

    const blob = await response.blob();
    const fileName = `${getSafeFileName(title)}.pdf`;
    downloadBlob(blob, fileName);

    if (successMessage) toast.success(successMessage);
    console.log(`Total export took ${performance.now() - exportStartTime}ms`);
  } catch (error) {
    console.error("Export error:", error);
    if (errorMessage) toast.error(errorMessage);
  } finally {
    onEnd?.();
  }
};
