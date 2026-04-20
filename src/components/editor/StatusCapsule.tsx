"use client";

import * as React from "react";
import {
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  Gauge,
  ChevronRight,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";
import {
  SEMANTIC_COLORS,
  maxStatusLevel,
  type StatusLevel,
} from "@/config/design-tokens";
import type { SyncPhase } from "@/lib/sync";

/**
 * 状态胶囊聚合组件（M3）
 * -----------------------------------------------------------------------------
 * 把 Header 中 4 个分散状态（备份 / 语法错误 / 完整度 / 同步）
 * 聚合为 1 个颜色冒泡胶囊 + 可展开 Popover 详情。
 *
 * 设计原则：
 *  - 收起态只显示最严重等级的颜色 + 简短 label
 *  - 展开态（Hover / Click）显示完整状态列表
 *  - 每个状态行可点击跳转到对应处理界面（通过回调）
 *  - 不持有业务状态，所有数据和跳转回调都通过 Props 注入
 *
 * 对应规划：docs/UX_Refactor_Plan.md § 2.2.B 区二 · 状态区
 */

export interface StatusCapsuleProps {
  // 备份状态
  backupConfigured: boolean | null;
  backupPath?: string;
  onOpenBackupSettings?: () => void;

  // 语法错误
  grammarErrorCount: number;
  onOpenGrammarDrawer?: () => void;

  // 完整度
  completenessScore: number;
  missingItems?: Array<{ key: string; label: string }>;

  // 同步状态
  syncPhase: SyncPhase;
  syncing: boolean;
  online: boolean;
  pendingCount: number;
  syncError: string | null;
  lastSyncAt: string | null;
  onRetrySync?: () => void;

  className?: string;
  /** 紧凑模式：仅显示颜色点，隐藏文字标签（用于移动端）*/
  compact?: boolean;
}

function formatTime(isoString: string, tSync: ReturnType<typeof useTranslations>): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return tSync("justNow");
    if (diffMins < 60) return tSync("minutesAgo", { count: diffMins });
    if (diffHours < 24) return tSync("hoursAgo", { count: diffHours });
    return date.toLocaleDateString();
  } catch {
    return isoString;
  }
}

interface StatusLine {
  level: StatusLevel;
  icon: React.ReactNode;
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** 胶囊收起态的视觉配置 */
const CAPSULE_STYLES: Record<StatusLevel, string> = {
  success:
    "border-emerald-200 bg-emerald-50/60 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/50",
  warning:
    "border-amber-200 bg-amber-50/60 text-amber-600 hover:bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-950/50",
  danger:
    "border-rose-200 bg-rose-50/60 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/50",
};

const DOT_COLOR: Record<StatusLevel, string> = {
  success: SEMANTIC_COLORS.success.dot,
  warning: SEMANTIC_COLORS.warning.dot,
  danger: SEMANTIC_COLORS.danger.dot,
};

export function StatusCapsule({
  backupConfigured,
  backupPath,
  onOpenBackupSettings,
  grammarErrorCount,
  onOpenGrammarDrawer,
  completenessScore,
  missingItems = [],
  syncPhase,
  syncing,
  online,
  pendingCount,
  syncError,
  lastSyncAt,
  onRetrySync,
  className,
  compact = false,
}: StatusCapsuleProps) {
  const tStatus = useTranslations("workbench.status");
  const tSync = useTranslations("sync");
  // 计算各状态等级
  const backupLevel: StatusLevel =
    backupConfigured === null
      ? "warning"
      : backupConfigured
        ? "success"
        : "warning";

  const grammarLevel: StatusLevel =
    grammarErrorCount === 0
      ? "success"
      : grammarErrorCount <= 3
        ? "warning"
        : "danger";

  const completenessLevel: StatusLevel =
    completenessScore >= 80
      ? "success"
      : completenessScore >= 50
        ? "warning"
        : "danger";

  const syncLevel: StatusLevel = !online
    ? "warning"
    : syncError
      ? "danger"
      : "success";

  const overallLevel = maxStatusLevel(
    backupLevel,
    grammarLevel,
    completenessLevel,
    syncLevel,
  );

  const levelLabel: Record<StatusLevel, string> = {
    success: tStatus("ready"),
    warning: tStatus("pending"),
    danger: tStatus("attention"),
  };

  // 构建状态行
  const lines: StatusLine[] = [
    {
      level: syncLevel,
      icon: !online ? (
        <CloudOff className="h-4 w-4" />
      ) : syncing ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : syncError ? (
        <AlertCircle className="h-4 w-4" />
      ) : (
        <Cloud className="h-4 w-4" />
      ),
      title: !online
        ? tStatus("offline")
        : syncError
          ? tStatus("syncFailed")
          : syncing
            ? tStatus("syncing")
            : tStatus("synced"),
      detail: syncError
        ? syncError
        : lastSyncAt
          ? tStatus("lastSync", { time: formatTime(lastSyncAt, tSync) })
          : pendingCount > 0
            ? tStatus("pendingCount", { count: pendingCount })
            : undefined,
      actionLabel: syncError && onRetrySync ? tStatus("retry") : undefined,
      onAction: onRetrySync,
    },
    {
      level: backupLevel,
      icon: backupConfigured ? (
        <ShieldCheck className="h-4 w-4" />
      ) : (
        <ShieldAlert className="h-4 w-4" />
      ),
      title: backupConfigured ? tStatus("backupConfigured") : tStatus("backupMissing"),
      detail: backupConfigured ? backupPath : tStatus("clickToConfigure"),
      actionLabel: onOpenBackupSettings ? tStatus("configure") : undefined,
      onAction: onOpenBackupSettings,
    },
    {
      level: completenessLevel,
      icon:
        completenessLevel === "success" ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Gauge className="h-4 w-4" />
        ),
      title: tStatus("completeness", { score: completenessScore }),
      detail:
        missingItems.length > 0
          ? tStatus("missing", {
            items: `${missingItems
              .slice(0, 3)
              .map((m) => m.label)
              .join("、")}${missingItems.length > 3 ? "…" : ""}`,
          })
          : undefined,
    },
    {
      level: grammarLevel,
      icon:
        grammarLevel === "success" ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <AlertCircle className="h-4 w-4" />
        ),
      title:
        grammarErrorCount === 0
          ? tStatus("grammarPassed")
          : tStatus("grammarWarnings", { count: grammarErrorCount }),
      actionLabel:
        grammarErrorCount > 0 && onOpenGrammarDrawer ? tStatus("view") : undefined,
      onAction: onOpenGrammarDrawer,
    },
  ];

  // 简短 label（胶囊收起态）
  const capsuleLabel = levelLabel[overallLevel];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1.5 rounded-full cursor-pointer select-none",
            compact ? "p-1.5" : "px-2.5 py-1",
            "text-[11px] font-medium tracking-wide",
            "border transition-colors duration-200",
            CAPSULE_STYLES[overallLevel],
            className,
          )}
          aria-label={tStatus("overall", { label: capsuleLabel })}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full shrink-0",
              DOT_COLOR[overallLevel],
              (syncing || overallLevel !== "success") && "animate-pulse",
            )}
          />
          {!compact && <span>{capsuleLabel}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={8}
        className="w-[320px] p-0 overflow-hidden"
      >
        <div className="px-3 py-2.5 border-b border-border/60">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full shrink-0",
                DOT_COLOR[overallLevel],
              )}
            />
            <span className="text-sm font-semibold">{tStatus("overall", { label: capsuleLabel })}</span>
            <span className="ml-auto text-[10px] text-muted-foreground">
              {lines.length}
            </span>
          </div>
        </div>
        <div className="divide-y divide-border/50">
          {lines.map((line, idx) => (
            <StatusRow key={idx} line={line} />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function StatusRow({ line }: { line: StatusLine }) {
  const tStatus = useTranslations("workbench.status");
  const rowColor =
    line.level === "danger"
      ? "text-rose-600 dark:text-rose-400"
      : line.level === "warning"
        ? "text-amber-600 dark:text-amber-400"
        : "text-emerald-600 dark:text-emerald-400";

  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5 hover:bg-accent/40 transition-colors">
      <span className={cn("shrink-0 mt-0.5", rowColor)}>{line.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-foreground truncate">
          {line.title}
        </div>
        {line.detail && (
          <div className="text-[11px] text-muted-foreground truncate mt-0.5">
            {line.detail}
          </div>
        )}
      </div>
      {line.actionLabel && line.onAction && (
        <Button
          size="sm"
          variant="ghost"
          className="h-6 shrink-0 px-2 text-[11px] gap-0.5"
          onClick={line.onAction}
        >
          {line.actionLabel === tStatus("retry") ? (
            <RefreshCw className="h-3 w-3" />
          ) : null}
          {line.actionLabel}
          {line.actionLabel !== tStatus("retry") && (
            <ChevronRight className="h-3 w-3" />
          )}
        </Button>
      )}
    </div>
  );
}
