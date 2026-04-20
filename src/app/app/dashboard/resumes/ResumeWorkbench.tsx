import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "@/i18n/compat/client";
import { useRouter } from "@/lib/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useResumeStore } from "@/store/useResumeStore";
import { CreateResumeModal } from "./CreateResumeModal";
import { ImportResumeDialog } from "./ImportResumeDialog";
import { ResumeCardItem } from "./ResumeCardItem";
import { SyncFolderAlert } from "./SyncFolderAlert";
import { NewResumeCard } from "./NewResumeCard";
import { useResumeImport } from "./useResumeImport";

export const ResumeWorkbench = () => {
    const t = useTranslations();
    const locale = useLocale();
    const {
        resumes,
        setActiveResume,
        deleteResume,
    } = useResumeStore();
    const router = useRouter();

    const {
        isImporting,
        isImportDialogOpen,
        setIsImportDialogOpen,
        isCreateModalOpen,
        setIsCreateModalOpen,
        hasConfiguredFolder,
        jsonFileInputRef,
        pdfFileInputRef,
        handleCreateFromModal,
        handleJsonFileChange,
        handlePdfFileChange,
    } = useResumeImport();

    return (
        <ScrollArea className="h-[calc(100vh-2rem)] w-full">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex-1 space-y-6 py-8"
            >
                <SyncFolderAlert
                    hasConfiguredFolder={hasConfiguredFolder}
                    resumeCount={Object.keys(resumes).length}
                    onCreate={() => setIsCreateModalOpen(true)}
                    onImport={() => setIsImportDialogOpen(true)}
                    t={t}
                />

                <motion.div
                    className="flex-1 w-full p-3 sm:p-6"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                >
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
                        <NewResumeCard onClick={() => setIsCreateModalOpen(true)} t={t} />

                        <AnimatePresence>
                            {Object.entries(resumes)
                                .sort(([, a], [, b]) => {
                                    const dateA = new Date(a.createdAt || 0).getTime();
                                    const dateB = new Date(b.createdAt || 0).getTime();
                                    return dateB - dateA;
                                })
                                .map(([id, resume], index) => (
                                    <ResumeCardItem
                                        key={id}
                                        id={id}
                                        resume={resume}
                                        t={t}
                                        locale={locale}
                                        setActiveResume={setActiveResume}
                                        router={router}
                                        deleteResume={deleteResume}
                                        index={index}
                                    />
                                ))}
                        </AnimatePresence>
                    </div>
                </motion.div>

                <CreateResumeModal
                    open={isCreateModalOpen}
                    onOpenChange={setIsCreateModalOpen}
                    onCreate={handleCreateFromModal}
                />

                <ImportResumeDialog
                    open={isImportDialogOpen}
                    isImporting={isImporting}
                    onOpenChange={setIsImportDialogOpen}
                    jsonFileInputRef={jsonFileInputRef}
                    pdfFileInputRef={pdfFileInputRef}
                    onJsonFileChange={handleJsonFileChange}
                    onPdfFileChange={handlePdfFileChange}
                />
            </motion.div>
        </ScrollArea>
    );
};
