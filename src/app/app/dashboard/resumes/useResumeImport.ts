import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "@/i18n/compat/client";
import { useRouter } from "@/lib/navigation";
import { toast } from "sonner";
import { useResumeStore } from "@/store/useResumeStore";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { DEFAULT_TEMPLATES } from "@/config";
import { getConfig, getFileHandle, verifyPermission } from "@/utils/fileSystem";
import {
    extractJsonContent,
    createResumeFromAIResult,
} from "./utils";
import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

const MAX_PDF_IMPORT_PAGES = 3;
const PDF_IMAGE_QUALITY = 0.82;
const PDF_MAX_IMAGE_WIDTH = 1600;

export const useResumeImport = () => {
    const t = useTranslations();
    const locale = useLocale();
    const {
        resumes,
        setActiveResume,
        updateResumeFromFile,
        addResume,
        createResume,
    } = useResumeStore();
    const {
        geminiApiKey,
        geminiModelId,
    } = useAIConfigStore();
    const router = useRouter();

    const [isImporting, setIsImporting] = useState(false);
    const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [hasConfiguredFolder, setHasConfiguredFolder] = useState(false);
    const jsonFileInputRef = useRef<HTMLInputElement>(null);
    const pdfFileInputRef = useRef<HTMLInputElement>(null);

    // Sync resumes from configured folder
    useEffect(() => {
        const syncResumesFromFiles = async () => {
            try {
                const handle = await getFileHandle("syncDirectory");
                if (!handle) return;

                const hasPermission = await verifyPermission(handle);
                if (!hasPermission) return;

                const dirHandle = handle as FileSystemDirectoryHandle;

                for await (const entry of dirHandle.values()) {
                    if (entry.kind === "file" && entry.name.endsWith(".json")) {
                        try {
                            const file = await entry.getFile();
                            const content = await file.text();
                            const resumeData = JSON.parse(content);
                            updateResumeFromFile(resumeData);
                        } catch (error) {
                            console.error("Error reading resume file:", error);
                        }
                    }
                }
            } catch (error) {
                console.error("Error syncing resumes from files:", error);
            }
        };

        if (Object.keys(resumes).length === 0) {
            syncResumesFromFiles();
        }
    }, [resumes, updateResumeFromFile]);

    // Load saved sync folder config
    useEffect(() => {
        const loadSavedConfig = async () => {
            try {
                const handle = await getFileHandle("syncDirectory");
                const path = await getConfig("syncDirectoryPath");
                if (handle && path) {
                    setHasConfiguredFolder(true);
                }
            } catch (error) {
                console.error("Error loading saved config:", error);
            }
        };

        loadSavedConfig();
    }, []);

    // Extract images from PDF file
    const extractImagesFromPdf = async (file: File) => {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        const buffer = await file.arrayBuffer();
        const typedPdfjs = pdfjs as typeof import("pdfjs-dist");

        typedPdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

        const loadingTask = typedPdfjs.getDocument({
            data: new Uint8Array(buffer),
        });
        const pdf = await loadingTask.promise;
        const pageImages: string[] = [];
        const totalPages = Math.min(pdf.numPages, MAX_PDF_IMPORT_PAGES);

        for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
            const page = await pdf.getPage(pageNumber);
            const baseViewport = page.getViewport({ scale: 2 });
            const widthScale = Math.min(1, PDF_MAX_IMAGE_WIDTH / baseViewport.width);
            const viewport = page.getViewport({ scale: 2 * widthScale });
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d", { alpha: false });

            if (!context) {
                throw new Error("Unable to create canvas context");
            }

            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));

            await page.render({
                canvasContext: context,
                viewport,
            }).promise;

            const imageDataUrl = canvas.toDataURL("image/jpeg", PDF_IMAGE_QUALITY);
            pageImages.push(imageDataUrl);

            canvas.width = 0;
            canvas.height = 0;
        }

        return pageImages;
    };

    // Import resume from JSON file
    const importResumeFromJson = async (file: File) => {
        const content = await file.text();
        const config = JSON.parse(content);
        const now = new Date().toISOString();
        const { generateUUID } = await import("@/utils/uuid");
        const { initialResumeState } = await import("@/config/initialResumeData");

        const newResume = {
            ...initialResumeState,
            ...config,
            id: generateUUID(),
            createdAt: now,
            updatedAt: now,
        };
        const resumeId = addResume(newResume);
        setActiveResume(resumeId);
        setIsImportDialogOpen(false);
        toast.success(t("dashboard.resumes.importSuccess"));
        router.push(`/app/workbench/${resumeId}`);
    };

    // Import resume from PDF file using AI
    const importResumeFromPdf = async (file: File) => {
        if (!geminiApiKey || !geminiModelId) {
            toast.error(t("dashboard.resumes.importDialog.geminiConfigRequired"));
            router.push("/app/dashboard/ai");
            return;
        }

        const pdfImages = await extractImagesFromPdf(file);
        if (pdfImages.length === 0) {
            throw new Error("No extractable PDF pages");
        }

        const response = await fetch("/api/resume-import", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                images: pdfImages,
                apiKey: geminiApiKey,
                model: geminiModelId,
                locale,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            const message = data?.details
                ? `${data?.error || "Resume import failed"}\n${data.details}`
                : data?.error || "Resume import failed";
            throw new Error(message);
        }

        const aiResume = data?.resume
            ? data.resume
            : data?.choices?.[0]?.message?.content
                ? extractJsonContent(data.choices[0].message.content)
                : null;

        if (!aiResume) {
            throw new Error("Invalid AI response");
        }

        const nameWithoutExt = file.name.replace(/\.[^.]+$/, "").trim();
        const resume = createResumeFromAIResult(aiResume, nameWithoutExt);
        const resumeId = addResume(resume);
        setActiveResume(resumeId);
        setIsImportDialogOpen(false);
        toast.success(t("dashboard.resumes.importDialog.pdfSuccess"));
        router.push(`/app/workbench/${resumeId}`);
    };

    // Create resume from modal template selection
    const handleCreateFromModal = (templateId: string | null) => {
        const isBlank = !templateId;
        const newId = createResume(templateId, isBlank);

        if (templateId) {
            const template = DEFAULT_TEMPLATES.find((t) => t.id === templateId);
            if (template) {
                const { resumes, updateResume } = useResumeStore.getState();
                const resume = resumes[newId];
                if (resume) {
                    updateResume(newId, {
                        globalSettings: {
                            ...resume.globalSettings,
                            themeColor: template.colorScheme.primary,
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
            }
        }

        toast.success(t("useTemplateSuccess") || "简历创建成功");
        setIsCreateModalOpen(false);
        setActiveResume(newId);
        router.push(`/app/workbench/${newId}`);
    };

    const handleJsonFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file || isImporting) return;

        try {
            setIsImporting(true);
            await importResumeFromJson(file);
        } catch (error) {
            console.error("Import JSON error:", error);
            toast.error(t("dashboard.resumes.importError"));
        } finally {
            setIsImporting(false);
        }
    };

    const handlePdfFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file || isImporting) return;

        try {
            setIsImporting(true);
            await importResumeFromPdf(file);
        } catch (error) {
            console.error("Import PDF error:", error);
            const message =
                error instanceof Error && error.message
                    ? error.message
                    : t("dashboard.resumes.importDialog.pdfError");
            toast.error(message);
        } finally {
            setIsImporting(false);
        }
    };

    return {
        // State
        isImporting,
        isImportDialogOpen,
        setIsImportDialogOpen,
        isCreateModalOpen,
        setIsCreateModalOpen,
        hasConfiguredFolder,
        jsonFileInputRef,
        pdfFileInputRef,

        // Handlers
        handleCreateFromModal,
        handleJsonFileChange,
        handlePdfFileChange,
    };
};
