import { useEffect, useState, useRef, useCallback } from "react";
import { useDatabase } from "@/components/DatabaseProvider";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import { useTranslations } from "@/i18n/compat/client";
import {
  Share2,
  Menu,
  Moon,
  Sun,
  Upload,
  Download,
  History,
  GitCompare,
  Camera,
  Stethoscope,
  FileText,
  ListChecks,
  SpellCheck,
  PanelsLeftBottom,
  Copy,
} from "lucide-react";
import { useRouter } from "@/lib/navigation";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogLiquidFooter,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PdfExport from "../shared/PdfExport";
import ThemeToggle from "../shared/ThemeToggle";
import { useResumeStore } from "@/store/useResumeStore";
import { getThemeConfig } from "@/theme/themeConfig";
import { useGrammarCheck } from "@/hooks/useGrammarCheck";
import { useResumeSync } from "@/hooks/useResumeSync";
import { useAutoSnapshot } from "@/hooks/useAutoSnapshot";
import { scheduleSave } from "@/lib/database/client/init";
import { useResumeCompleteness } from "@/hooks/useResumeCompleteness";
import { GrammarCheckDrawer } from "./grammar/GrammarCheckDrawer";
import { AISnapshotButton } from "./AISnapshotButton";
import { ShareLinkModal } from "./ShareLinkModal";
import { VersionHistoryDrawer } from "./VersionHistoryDrawer";
import { DiagnosePanel } from "./DiagnosePanel";
import { CoverLetterPanel } from "./CoverLetterPanel";
import { BulletEnhancePanel } from "./BulletEnhancePanel";
import { CompareVersionsPanel } from "./CompareVersionsPanel";
import { StatusCapsule } from "./StatusCapsule";
import { FileMenuDropdown } from "./FileMenuDropdown";
import { AIAssistantDropdown } from "./AIAssistantDropdown";
import { SemanticSeparator } from "@/components/ui/semantic-separator";
import { getFileHandle, getConfig } from "@/utils/fileSystem";
import { cn } from "@/lib/utils";
import LayoutDropdown from "@/components/dockview/LayoutDropdown";
import TemplateSheet from "@/components/shared/TemplateSheet";
import { FAQDialog } from "@/components/preview/FAQDialog";
import Logo from "@/components/shared/Logo";
import { DockviewApi } from "dockview-react";

interface EditorHeaderProps {
  isMobile?: boolean;
  dockviewApi?: DockviewApi | null;
}

export function EditorHeader({ isMobile, dockviewApi }: EditorHeaderProps) {
  const { activeResume, setActiveSection, updateResumeTitle, duplicateResume, activeResumeId } =
    useResumeStore();
  const { menuSections = [], activeSection } = activeResume || {};
  const themeConfig = getThemeConfig();
  const { errors, selectError } = useGrammarCheck();
  const router = useRouter();
  const t = useTranslations();
  const tHeader = useTranslations("editorHeader");
  const { theme, systemTheme, setTheme } = useTheme();
  const isDark = (theme === "system" ? systemTheme : theme) === "dark";

  // 同步状态
  const { phase, syncing, online, pendingCount, error, lastSyncAt, retryFailed } = useResumeSync();

  const [backupConfigured, setBackupConfigured] = useState<boolean | null>(null);
  const [backupPath, setBackupPath] = useState<string>("");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [templateSheetOpen, setTemplateSheetOpen] = useState(false);
  const [diagnoseOpen, setDiagnoseOpen] = useState(false);
  const [coverLetterOpen, setCoverLetterOpen] = useState(false);
  const [bulletEnhanceOpen, setBulletEnhanceOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [copyResumeDialogOpen, setCopyResumeDialogOpen] = useState(false);

  const resumeId = activeResume?.id || "";
  const currentContent = activeResume ? JSON.stringify(activeResume) : "";
  const { dbReady } = useDatabase();
  const [snapshotPrevious, setSnapshotPrevious] = useState<string>("");
  const prevSectionRef = useRef<string>("");

  // 从 DB 加载最近一次版本内容作为快照对比基准
  useEffect(() => {
    if (!dbReady || !resumeId || snapshotPrevious) return;
    try {
      const versions = ResumeVersionService.getVersionHistory(resumeId, 1);
      if (versions.length > 0) {
        setSnapshotPrevious(versions[0].content);
      }
    } catch {
      // DB 未就绪时忽略，保持空字符串（初次分析模式）
    }
  }, [dbReady, resumeId, snapshotPrevious]);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { manualSnapshot } = useAutoSnapshot(resumeId);
  const { score: completenessScore, missingItems } = useResumeCompleteness();

  useEffect(() => {
    const checkBackup = async () => {
      try {
        const handle = await getFileHandle("syncDirectory");
        const path = await getConfig("syncDirectoryPath");
        setBackupConfigured(!!handle);
        setBackupPath(path || "");
      } catch {
        setBackupConfigured(false);
      }
    };
    checkBackup();
  }, []);

  // Task 21: section 切换时触发保存
  useEffect(() => {
    const section = activeResume?.activeSection;
    if (section && section !== prevSectionRef.current) {
      if (prevSectionRef.current) scheduleSave();
      prevSectionRef.current = section;
    }
  }, [activeResume?.activeSection]);

  // Task 21: 内容变化后 30 秒空闲保存
  useEffect(() => {
    if (!currentContent) return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => scheduleSave(), 30_000);
    return () => { if (idleTimerRef.current) clearTimeout(idleTimerRef.current); };
  }, [currentContent]);

  // Task 22: 键盘快捷键 (Ctrl+Shift+S 手动快照保留；Ctrl+H 已移至 hotkey store)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "S") {
        e.preventDefault();
        manualSnapshot();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [manualSnapshot]);

  // 响应 hotkey-store 发出的 open-share-modal 事件
  useEffect(() => {
    const handler = () => setShareModalOpen(true);
    document.addEventListener("open-share-modal", handler);
    return () => document.removeEventListener("open-share-modal", handler);
  }, []);

  const handleCopyResume = useCallback(() => {
    setCopyResumeDialogOpen(true);
  }, []);

  const handleConfirmCopyResume = useCallback(() => {
    if (!activeResumeId) return;
    const newId = duplicateResume(activeResumeId);
    setCopyResumeDialogOpen(false);
    router.push(`/app/workbench/${newId}`);
  }, [activeResumeId, duplicateResume, router]);

  // Task 23: JSON 导出
  const handleExportJSON = useCallback(() => {
    if (!activeResume) return;
    const json = JSON.stringify(activeResume, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeResume.title || "resume"}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [activeResume]);

  // Task 23: JSON 导入
  const handleImportJSON = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data && data.id && data.basic) {
          useResumeStore.getState().updateResumeFromFile(data);
        }
      } catch {
        console.error("[EditorHeader] Invalid JSON file");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  }, []);

  return (
    <header
      className={cn(
        "relative h-14 sticky top-0 z-10",
        "bg-background/80 backdrop-blur-xl backdrop-saturate-150",
        "supports-[backdrop-filter]:bg-background/70"
      )}
    >
      {/* Gradient bottom divider */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="flex items-center justify-between px-4 h-full">
        {/* ========== 区一 · 身份区（Identity） ========== */}
        <div className="flex items-center gap-3 scrollbar-hide">
          <div
            className={cn(
              "group flex items-center gap-2.5 shrink-0 cursor-pointer rounded-lg px-2 py-1 -ml-2",
              "hover:bg-accent/60 transition-all duration-200"
            )}
            onClick={() => {
              router.push("/app/dashboard");
            }}
          >
            <span
              className={cn(
                "relative flex h-7 w-7 items-center justify-center shrink-0",
                "text-foreground",
                "transition-transform duration-500 ease-out group-hover:rotate-[-8deg] group-hover:scale-110"
              )}
            >
              <Logo size={28} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {t("common.title")}
            </span>
          </div>

          <Input
            key={activeResume?.id || "resume-title"}
            defaultValue={activeResume?.title || ""}
            onBlur={(e) => {
              updateResumeTitle(e.target.value || t("workbench.untitledDefault"));
            }}
            className={cn(
              "hidden md:block w-48 h-9 text-sm text-foreground",
              "bg-background/60 border border-border/70 rounded-lg",
              "shadow-[inset_0_1px_0_0_hsl(var(--background))]",
              "hover:border-foreground/30 hover:bg-background",
              "focus:border-foreground/40 focus:bg-background focus:ring-4 focus:ring-foreground/10",
              "transition-all duration-200"
            )}
            placeholder={t("workbench.untitledResume")}
          />
        </div>

        {/* ========== 区二 · 状态区（聚合胶囊） ========== */}
        <div className="hidden md:flex items-center">
          <StatusCapsule
            backupConfigured={backupConfigured}
            backupPath={backupPath}
            onOpenBackupSettings={() => router.push("/app/dashboard/settings")}
            grammarErrorCount={errors.length}
            onOpenGrammarDrawer={() =>
              document.dispatchEvent(new CustomEvent("open-grammar-drawer"))
            }
            completenessScore={completenessScore}
            missingItems={missingItems}
            syncPhase={phase}
            syncing={syncing}
            online={online}
            pendingCount={pendingCount}
            syncError={error}
            lastSyncAt={lastSyncAt}
            onRetrySync={retryFailed}
          />
        </div>

        {/* ========== 右侧合并区（工具 + 主 CTA） ========== */}
        <div className="flex items-center gap-2">
          {/* JSON 导入文件选择器（隐藏 input） */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportJSON}
          />

          {/* ── MOBILE（< md）：紧凑状态点 + 汉堡菜单 + PDF ── */}
          <div className="flex md:hidden items-center gap-1.5">
            <StatusCapsule
              compact
              backupConfigured={backupConfigured}
              backupPath={backupPath}
              onOpenBackupSettings={() => router.push("/app/dashboard/settings")}
              grammarErrorCount={errors.length}
              onOpenGrammarDrawer={() =>
                document.dispatchEvent(new CustomEvent("open-grammar-drawer"))
              }
              completenessScore={completenessScore}
              missingItems={missingItems}
              syncPhase={phase}
              syncing={syncing}
              online={online}
              pendingCount={pendingCount}
              syncError={error}
              lastSyncAt={lastSyncAt}
              onRetrySync={retryFailed}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={tHeader("moreActions")}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-56 fancy-menu">
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  {tHeader("file")}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  {tHeader("importJson")}
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={handleExportJSON}>
                  <Download className="h-4 w-4 text-muted-foreground" />
                  {tHeader("exportJson")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() =>
                    document.dispatchEvent(new CustomEvent("open-version-history"))
                  }
                >
                  <History className="h-4 w-4 text-muted-foreground" />
                  {t("versionHistory.title")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setCompareOpen(true)}
                >
                  <GitCompare className="h-4 w-4 text-muted-foreground" />
                  {tHeader("versionCompare")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() =>
                    document.dispatchEvent(new CustomEvent("open-ai-snapshot"))
                  }
                >
                  <Camera className="h-4 w-4 text-muted-foreground" />
                  {t("aiSnapshot.title")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  onClick={handleCopyResume}
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                  {tHeader("copyResume")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setTemplateSheetOpen(true)}
                >
                  <PanelsLeftBottom className="h-4 w-4 text-muted-foreground" />
                  {tHeader("switchTemplate")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-violet-600 dark:text-violet-400 font-medium">
                  {tHeader("aiTools")}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setDiagnoseOpen(true)}
                >
                  <Stethoscope className="h-4 w-4 text-violet-500" />
                  {tHeader("resumeDiagnose")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setCoverLetterOpen(true)}
                >
                  <FileText className="h-4 w-4 text-violet-500" />
                  {tHeader("coverLetter")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setBulletEnhanceOpen(true)}
                >
                  <ListChecks className="h-4 w-4 text-violet-500" />
                  {tHeader("bulletEnhance")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() =>
                    document.dispatchEvent(new CustomEvent("open-grammar-drawer"))
                  }
                >
                  <SpellCheck className="h-4 w-4 text-muted-foreground" />
                  {t("dashboard.settings.shortcuts.grammarCheck")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setShareModalOpen(true)}
                >
                  <Share2 className="h-4 w-4 text-muted-foreground" />
                  {t("shareLink.title")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Moon className="h-4 w-4 text-muted-foreground" />
                  )}
                  {isDark ? tHeader("switchToLight") : tHeader("switchToDark")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <PdfExport />
          </div>

          {/* ── 语法抽屉入口（桌面，事件监听对移动端汉堡菜单同样有效）── */}
          <div className="hidden md:flex">
            <GrammarCheckDrawer />
          </div>

          {/* ── 区三 · 工具区：文件 + AI 助手 ── */}
          <div className="hidden md:flex items-center gap-1">
            <FileMenuDropdown
              onImportJSON={() => fileInputRef.current?.click()}
              onExportJSON={handleExportJSON}
              onOpenVersionHistory={() =>
                document.dispatchEvent(new CustomEvent("open-version-history"))
              }
              onOpenCompare={() => setCompareOpen(true)}
              onOpenSnapshot={() =>
                document.dispatchEvent(new CustomEvent("open-ai-snapshot"))
              }
              onCopyResume={handleCopyResume}
            />
            <AIAssistantDropdown
              onOpenDiagnose={() => setDiagnoseOpen(true)}
              onOpenCoverLetter={() => setCoverLetterOpen(true)}
              onOpenBulletEnhance={() => setBulletEnhanceOpen(true)}
            />
          </div>

          {/* ── 系统级紧凑按钮组 ── */}
          <div className="hidden md:flex items-center gap-1">
            <ThemeToggle />
            <LayoutDropdown api={dockviewApi ?? null} />
            <button
              type="button"
              onClick={() => setTemplateSheetOpen(true)}
              title={tHeader("switchTemplate")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
            >
              <PanelsLeftBottom className="h-4 w-4" />
            </button>
            <FAQDialog />
          </div>

          <SemanticSeparator className="hidden md:block" />

          {/* ── 区四 · 主行动区：分享（次）+ 导出 PDF（主） ── */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 px-3"
              onClick={() => setShareModalOpen(true)}
            >
              <Share2 className="h-4 w-4" />
              <span>{tHeader("share")}</span>
            </Button>
            <PdfExport />
          </div>

          {/* Headless：仅渲染 Drawer / Dialog，由菜单事件驱动打开 */}
          <VersionHistoryDrawer
            headless
            resumeId={resumeId}
            onRestore={(content) => {
              try {
                const parsed = JSON.parse(content);
                if (activeResume?.id) {
                  useResumeStore.getState().updateResume(activeResume.id, parsed);
                }
              } catch {
                // 非 JSON 内容忽略
              }
            }}
          />
          <AISnapshotButton
            headless
            resumeId={resumeId}
            previousContent={snapshotPrevious}
            currentContent={currentContent}
            onSnapshotGenerated={() => setSnapshotPrevious(currentContent)}
          />
        </div>
      </div>

      {/* 分享链接 Modal */}
      <ShareLinkModal
        resumeId={resumeId}
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
      />

      {/* AI 简历体检 Panel */}
      <DiagnosePanel open={diagnoseOpen} onOpenChange={setDiagnoseOpen} />

      {/* AI 求职信 Panel */}
      <CoverLetterPanel open={coverLetterOpen} onOpenChange={setCoverLetterOpen} />

      {/* Bullet 增强 Panel */}
      <BulletEnhancePanel open={bulletEnhanceOpen} onOpenChange={setBulletEnhanceOpen} />

      {/* AI 版本对比 Panel */}
      <CompareVersionsPanel open={compareOpen} onOpenChange={setCompareOpen} />

      {/* 模板切换 Sheet */}
      <TemplateSheet open={templateSheetOpen} onOpenChange={setTemplateSheetOpen} />

      <AlertDialog open={copyResumeDialogOpen} onOpenChange={setCopyResumeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tHeader("copyDialogTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {tHeader("copyDialogDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogLiquidFooter
            cancelText={t("common.cancel")}
            actionText={tHeader("copyDialogConfirm")}
            onActionClick={handleConfirmCopyResume}
          />
        </AlertDialogContent>
      </AlertDialog>

    </header>
  );
}
