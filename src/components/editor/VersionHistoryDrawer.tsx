"use client";

import { useState, useCallback, useEffect } from "react";
import { useTranslations } from "@/i18n/compat/client";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet-no-overlay";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  History,
  Clock,
  RotateCcw,
  ChevronRight,
  FileText,
  GitCompare,
  Plus,
  Minus,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDatabase } from "@/components/DatabaseProvider";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import type { ResumeVersion } from "@/lib/database/shared/types";

interface VersionHistoryDrawerProps {
  resumeId: string;
  onRestore?: (content: string, version: number) => void;
  /** Headless 模式：仅渲染 Sheet + 事件监听，不渲染自带触发按钮（由父组件通过菜单打开） */
  headless?: boolean;
}

export function VersionHistoryDrawer({
  resumeId,
  onRestore,
  headless = false,
}: VersionHistoryDrawerProps) {
  const t = useTranslations("versionHistory");
  const { dbReady } = useDatabase();

  const { activeResume } = useResumeStore();
  const currentContent = activeResume ? JSON.stringify(activeResume) : "";

  const [isOpen, setIsOpen] = useState(false);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<ResumeVersion | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<ResumeVersion | null>(null);

  const loadVersions = useCallback(() => {
    if (!dbReady || !resumeId) return;
    try {
      setLoading(true);
      const history = ResumeVersionService.getVersionHistory(resumeId, 50);
      setVersions(history);
    } catch (err) {
      console.error("[VersionHistory] Failed to load:", err);
    } finally {
      setLoading(false);
    }
  }, [dbReady, resumeId]);

  useEffect(() => {
    if (isOpen) {
      loadVersions();
    }
  }, [isOpen, loadVersions]);

  // Task 22: 响应键盘快捷键 Ctrl+H 打开版本历史
  useEffect(() => {
    const handler = () => setIsOpen(true);
    document.addEventListener("open-version-history", handler);
    return () => document.removeEventListener("open-version-history", handler);
  }, []);

  const handleRestoreConfirm = useCallback(
    (version: ResumeVersion) => {
      if (onRestore) {
        onRestore(version.content, version.version);
      }
      setIsOpen(false);
      setSelectedVersion(null);
      setRestoreTarget(null);
      setShowDiff(false);
    },
    [onRestore],
  );

  const handleRestoreClick = useCallback(
    (version: ResumeVersion) => {
      if (!currentContent) {
        handleRestoreConfirm(version);
        return;
      }
      const diff = computeContentDiff(currentContent, version.content, t);
      if (diff.changedFields.length > 3) {
        setRestoreTarget(version);
      } else {
        handleRestoreConfirm(version);
      }
    },
    [currentContent, handleRestoreConfirm],
  );

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return t("justNow");
      if (diffMins < 60) return t("minutesAgo", { count: diffMins });
      if (diffHours < 24) return t("hoursAgo", { count: diffHours });
      if (diffDays < 7) return t("daysAgo", { count: diffDays });
      return date.toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  const parseChangeSummary = (summary: string | null) => {
    if (!summary) return null;
    try {
      const parsed = JSON.parse(summary);
      if (parsed.summary) return parsed;
    } catch {
      // 不是 JSON，直接作为文本
    }
    return { summary };
  };

  return (
    <>
      {!headless && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsOpen(true)}
              >
                <History className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("title")}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="w-[400px] sm:w-[480px] p-0" side="right">
          <SheetHeader className="px-6 pt-6 pb-4">
            <SheetTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              {t("title")}
            </SheetTitle>
            <SheetDescription>{t("description")}</SheetDescription>
          </SheetHeader>

          <Separator />

          <ScrollArea className="h-[calc(100vh-140px)]">
            <div className="p-4 space-y-3">
              {loading && (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  <Clock className="h-4 w-4 animate-spin mr-2" />
                  {t("loading")}
                </div>
              )}

              {!loading && versions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm">{t("noVersions")}</p>
                </div>
              )}

              {!loading &&
                versions.map((version, index) => {
                  const summary = parseChangeSummary(version.change_summary);
                  const isSelected = selectedVersion?.id === version.id;
                  const isLatest = index === 0;

                  return (
                    <div
                      key={version.id}
                      className={cn(
                        "group relative rounded-xl border p-4 transition-all cursor-pointer",
                        "hover:border-primary/30 hover:shadow-sm",
                        isSelected
                          ? "border-primary/50 bg-primary/5 shadow-sm"
                          : "border-border/60 bg-gradient-to-br from-card to-muted/20",
                      )}
                      onClick={() => setSelectedVersion(version)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge
                              variant={isLatest ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {t("versionLabel", { number: version.version })}
                            </Badge>
                            {isLatest && (
                              <Badge variant="outline" className="text-xs text-primary border-primary/30">
                                {t("latest")}
                              </Badge>
                            )}
                            {version.synced ? (
                              <Badge variant="outline" className="text-xs text-green-600 border-green-300">
                                {t("synced")}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                                {t("local")}
                              </Badge>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTime(version.created_at)}
                            {version.created_by && ` · ${version.created_by}`}
                          </p>

                          {summary && (
                            <p className="text-sm mt-2 text-foreground/80 line-clamp-2">
                              {summary.summary || version.change_summary}
                            </p>
                          )}

                          {summary?.changes && Array.isArray(summary.changes) && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {summary.changes.slice(0, 3).map(
                                (change: { type: string; module: string }, i: number) => (
                                  <Badge
                                    key={i}
                                    variant="outline"
                                    className={cn(
                                      "text-[10px] px-1.5 py-0",
                                      change.type === "added" && "text-green-600 border-green-300",
                                      change.type === "modified" && "text-blue-600 border-blue-300",
                                      change.type === "deleted" && "text-red-600 border-red-300",
                                      change.type === "format" && "text-purple-600 border-purple-300",
                                    )}
                                  >
                                    {change.module}
                                  </Badge>
                                ),
                              )}
                            </div>
                          )}
                        </div>

                        <ChevronRight className="h-4 w-4 text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      {isSelected && (
                        <div className="mt-3 pt-3 border-t space-y-2">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRestoreClick(version);
                              }}
                              disabled={isLatest}
                            >
                              <RotateCcw className="h-3 w-3 mr-1" />
                              {t("restore")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowDiff((v) => !v);
                              }}
                            >
                              <GitCompare className="h-3 w-3 mr-1" />
                              {showDiff ? t("hideDiff") : t("viewDiff")}
                            </Button>
                          </div>

                          {showDiff && (() => {
                            const diff = computeContentDiff(currentContent, version.content, t);
                            return diff.changedFields.length === 0 ? (
                              <p className="text-xs text-muted-foreground pl-1">{t("noDiff")}</p>
                            ) : (
                              <div className="rounded-lg border bg-muted/30 p-2 space-y-1">
                                {diff.changedFields.map((f) => (
                                  <div key={f.key} className="flex items-center gap-1.5 text-xs">
                                    {f.type === "added" && <Plus className="h-3 w-3 text-green-500 shrink-0" />}
                                    {f.type === "removed" && <Minus className="h-3 w-3 text-red-500 shrink-0" />}
                                    {f.type === "modified" && <Edit3 className="h-3 w-3 text-blue-500 shrink-0" />}
                                    <span className={cn(
                                      "font-medium",
                                      f.type === "added" && "text-green-600 dark:text-green-400",
                                      f.type === "removed" && "text-red-600 dark:text-red-400",
                                      f.type === "modified" && "text-blue-600 dark:text-blue-400",
                                    )}>
                                      {f.label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Task 19: 冲突感知恢复对话框 */}
      <AlertDialog open={!!restoreTarget} onOpenChange={(open) => !open && setRestoreTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("restoreConflictTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("restoreConflictDesc", { version: restoreTarget?.version ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {restoreTarget && (() => {
            const diff = computeContentDiff(currentContent, restoreTarget.content, t);
            if (diff.changedFields.length === 0) return null;
            return (
              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5 mx-6">
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {t("affectedModules", { count: diff.changedFields.length })}
                </p>
                {diff.changedFields.map((f) => (
                  <div key={f.key} className="flex items-center gap-2 text-xs">
                    {f.type === "added" && <Plus className="h-3 w-3 text-green-500 shrink-0" />}
                    {f.type === "removed" && <Minus className="h-3 w-3 text-red-500 shrink-0" />}
                    {f.type === "modified" && <Edit3 className="h-3 w-3 text-blue-500 shrink-0" />}
                    <span className="font-medium">{f.label}</span>
                  </div>
                ))}
              </div>
            );
          })()}
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => restoreTarget && handleRestoreConfirm(restoreTarget)}
            >
              {t("confirmRestore")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ---- 差异计算工具 ----

interface DiffItem {
  key: string;
  label: string;
  type: "added" | "removed" | "modified";
}

interface ContentDiff {
  changedFields: DiffItem[];
}

const FIELD_LABEL_KEYS: Record<string, string> = {
  basic: "basic",
  education: "education",
  experience: "experience",
  projects: "projects",
  skills: "skills",
  certificates: "certificates",
  customSections: "customSections",
  selfEvaluation: "selfEvaluation",
  title: "title",
  theme: "theme",
  layout: "layout",
};

function computeContentDiff(
  currentContent: string,
  targetContent: string,
  t: ReturnType<typeof useTranslations>,
): ContentDiff {
  const changedFields: DiffItem[] = [];
  try {
    const current = JSON.parse(currentContent);
    const target = JSON.parse(targetContent);
    const allKeys = Array.from(new Set([...Object.keys(current), ...Object.keys(target)]));

    for (const key of allKeys) {
      const hasInCurrent = key in current;
      const hasInTarget = key in target;
      const labelKey = FIELD_LABEL_KEYS[key];
      const label = labelKey ? t(`fields.${labelKey}`) : key;

      if (!hasInCurrent) {
        changedFields.push({ key, label, type: "removed" });
      } else if (!hasInTarget) {
        changedFields.push({ key, label, type: "added" });
      } else if (JSON.stringify(current[key]) !== JSON.stringify(target[key])) {
        changedFields.push({ key, label, type: "modified" });
      }
    }
  } catch {
    // 解析失败时返回空差异
  }
  return { changedFields };
}
