import React from "react";
import { motion } from "framer-motion";
import { Settings, CheckCircle2, Sparkles, FolderSync, LayoutTemplate, BarChart2, Bot, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/lib/navigation";
import { DEFAULT_TEMPLATES } from "@/config";
import { AI_MODEL_CONFIGS } from "@/config/ai";

interface SyncFolderAlertProps {
    hasConfiguredFolder: boolean;
    resumeCount: number;
    onCreate: () => void;
    onImport: () => void;
    t: (key: string) => string;
}

export const SyncFolderAlert = ({ hasConfiguredFolder, resumeCount, onCreate, onImport, t }: SyncFolderAlertProps) => {
    const router = useRouter();
    const statusLabel = hasConfiguredFolder ? t("common.configured") : t("common.notConfigured");
    const heroStats = [
        {
            label: t("dashboard.resumes.myResume"),
            value: String(resumeCount),
            icon: FolderSync,
        },
        {
            label: t("dashboard.sidebar.templates"),
            value: String(DEFAULT_TEMPLATES.length),
            icon: LayoutTemplate,
        },
        {
            label: t("dashboard.sidebar.ai"),
            value: String(Object.keys(AI_MODEL_CONFIGS).length),
            icon: Bot,
        },
        {
            label: t("dashboard.settings.sync.title"),
            value: statusLabel,
            icon: CheckCircle2,
        },
    ];

    return (
        <motion.div
            className="flex w-full items-center justify-center px-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
        >
            <div
                className={[
                    "mb-2 w-full max-w-7xl overflow-hidden rounded-[28px] border px-5 py-5 sm:px-6 sm:py-6",
                    "backdrop-blur supports-[backdrop-filter]:bg-background/75",
                    "flex flex-col gap-5 sm:gap-6",
                    hasConfiguredFolder
                        ? "border-emerald-200/70 bg-gradient-to-br from-emerald-50/90 via-background to-background dark:border-emerald-900/70 dark:from-emerald-950/30 dark:via-background dark:to-background"
                        : "border-amber-200/70 bg-gradient-to-br from-amber-50/90 via-background to-background dark:border-amber-900/70 dark:from-amber-950/25 dark:via-background dark:to-background",
                ].join(" ")}
            >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{t("common.subtitle")}</span>
                        </div>
                        <div className="max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            {t("dashboard.resumes.heroTitle")}
                        </div>
                        <div className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
                            {t("dashboard.resumes.heroDescription")}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Button type="button" className="h-10 rounded-xl px-4" onClick={onCreate}>
                                <Plus className="mr-2 h-4 w-4" />
                                {t("dashboard.resumes.create")}
                            </Button>
                            <Button type="button" variant="outline" className="h-10 rounded-xl px-4" onClick={onImport}>
                                <Upload className="mr-2 h-4 w-4" />
                                {t("dashboard.resumes.import")}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                className="h-10 rounded-xl px-4 text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                    router.push("/app/dashboard/templates");
                                }}
                            >
                                <LayoutTemplate className="mr-2 h-4 w-4" />
                                {t("dashboard.resumes.goTemplates")}
                            </Button>
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                        <div
                            className={[
                                "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium",
                                hasConfiguredFolder
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
                            ].join(" ")}
                        >
                            <FolderSync className="h-4 w-4" />
                            <span>{t("dashboard.resumes.backupStatus").replace("{status}", statusLabel)}</span>
                        </div>

                        <div className="grid w-full min-w-[280px] grid-cols-2 gap-3 sm:w-[320px]">
                            {heroStats.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.label}
                                        className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-sm shadow-black/[0.02]"
                                    >
                                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                                            <Icon className="h-3.5 w-3.5" />
                                            <span>{item.label}</span>
                                        </div>
                                        <div className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                                            {item.value}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-xl"
                                onClick={() => {
                                    router.push("/app/dashboard/analytics");
                                }}
                            >
                                <BarChart2 className="mr-2 h-4 w-4" />
                                {t("dashboard.resumes.goInsights")}
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-xl"
                                onClick={() => {
                                    router.push("/app/dashboard/settings");
                                }}
                            >
                                <Settings className="mr-2 h-4 w-4" />
                                {t("dashboard.sidebar.settings")}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
