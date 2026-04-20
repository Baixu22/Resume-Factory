"use client";

import * as React from "react";
import {
  FolderOpen,
  Upload,
  Download,
  History,
  GitCompare,
  Camera,
  ChevronDown,
  Copy,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

/**
 * 文件菜单下拉（M4）
 * -----------------------------------------------------------------------------
 * 统一"文件的格式与时间维度"操作入口：
 *  - 格式维度：导入 JSON / 导出 JSON
 *  - 时间维度：版本历史 / 版本对比 / AI 快照
 *
 * 所有操作通过纯回调 Props 注入，不持有业务逻辑；
 * 父组件（M6 整合时）负责把回调连接到对应 Drawer/Dialog/Panel。
 *
 * 对应规划：docs/UX_Refactor_Plan.md § 2.2.B 区三 · 工具区 · 文件菜单
 */

export interface FileMenuDropdownProps {
  onImportJSON: () => void;
  onExportJSON: () => void;
  onOpenVersionHistory: () => void;
  onOpenCompare: () => void;
  onOpenSnapshot: () => void;
  onCopyResume?: () => void;

  /** 可选：未同步条数，用于在触发器上显示 badge */
  pendingBadge?: number;

  className?: string;
}

export function FileMenuDropdown({
  onImportJSON,
  onExportJSON,
  onOpenVersionHistory,
  onOpenCompare,
  onOpenSnapshot,
  onCopyResume,
  pendingBadge,
  className,
}: FileMenuDropdownProps) {
  const t = useTranslations("editorHeader");
  const tVersion = useTranslations("versionHistory");
  const tSnapshot = useTranslations("aiSnapshot");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 gap-1.5 px-2.5 text-xs text-muted-foreground",
            "hover:text-foreground hover:bg-accent/60",
            "data-[state=open]:bg-accent data-[state=open]:text-foreground",
            className,
          )}
        >
          <FolderOpen className="h-4 w-4" />
          <span className="hidden lg:inline">{t("file")}</span>
          <ChevronDown className="h-3 w-3 opacity-60" />
          {pendingBadge !== undefined && pendingBadge > 0 && (
            <span className="ml-0.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-amber-500 text-[10px] text-white font-semibold">
              {pendingBadge > 99 ? "99+" : pendingBadge}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-56 fancy-menu">
        <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
          {t("dataFormat")}
        </DropdownMenuLabel>
        <DropdownMenuItem onClick={onImportJSON} className="gap-2">
          <Upload className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1">{t("importJson")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onExportJSON} className="gap-2">
          <Download className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1">{t("exportJson")}</span>
          <DropdownMenuShortcut className="text-[10px]">{t("backup")}</DropdownMenuShortcut>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {onCopyResume && (
          <>
            <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              {t("resumeManagement")}
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={onCopyResume} className="gap-2">
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1">{t("copyResume")}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
          {t("timeline")}
        </DropdownMenuLabel>
        <DropdownMenuItem onClick={onOpenVersionHistory} className="gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1">{tVersion("title")}</span>
          <DropdownMenuShortcut>⌃H</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onOpenCompare} className="gap-2">
          <GitCompare className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1">{t("versionCompare")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onOpenSnapshot} className="gap-2">
          <Camera className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1">{tSnapshot("title")}</span>
          <DropdownMenuShortcut>⌃⇧S</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
