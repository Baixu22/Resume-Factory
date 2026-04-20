"use client";

import * as React from "react";
import {
  Sparkles,
  Stethoscope,
  FileText,
  ListChecks,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

/**
 * AI 助手菜单下拉（M5）
 * -----------------------------------------------------------------------------
 * 把 Header 中分散的 3 个 AI 工具按钮（体检 / 求职信 / Bullet 增强）
 * 聚合为 1 个独立入口，使用紫色系视觉语言标识 AI 身份。
 *
 * 设计原则：
 *  - 触发器：紫色系 Sparkles 图标 + 文字 "AI 助手" + ChevronDown
 *  - 与同行的"文件"菜单同形不同色（中性 vs 紫色），一眼可分
 *  - 子项带描述性副标题，避免纯名词导致的歧义
 *
 * 对应规划：docs/UX_Refactor_Plan.md § 2.2.B 区三 · 工具区 · AI 助手菜单
 */

export interface AIAssistantDropdownProps {
  onOpenDiagnose: () => void;
  onOpenCoverLetter: () => void;
  onOpenBulletEnhance: () => void;

  /** 紫色系主题亮度。true 时使用更浅的背景填充，突显 AI 身份 */
  emphasize?: boolean;

  className?: string;
}

interface AIMenuItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  desc: string;
  onClick: () => void;
}

export function AIAssistantDropdown({
  onOpenDiagnose,
  onOpenCoverLetter,
  onOpenBulletEnhance,
  emphasize = false,
  className,
}: AIAssistantDropdownProps) {
  const t = useTranslations("editorHeader");
  const items: AIMenuItem[] = [
    {
      key: "diagnose",
      icon: <Stethoscope className="h-4 w-4" />,
      label: t("resumeDiagnose"),
      desc: t("diagnoseDesc"),
      onClick: onOpenDiagnose,
    },
    {
      key: "cover-letter",
      icon: <FileText className="h-4 w-4" />,
      label: t("coverLetterGenerate"),
      desc: t("coverLetterDesc"),
      onClick: onOpenCoverLetter,
    },
    {
      key: "bullet-enhance",
      icon: <ListChecks className="h-4 w-4" />,
      label: t("bulletEnhance"),
      desc: t("bulletEnhanceDesc"),
      onClick: onOpenBulletEnhance,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 gap-1.5 px-2.5 text-xs",
            "text-violet-600 dark:text-violet-400",
            "hover:bg-violet-50 dark:hover:bg-violet-950/30",
            "data-[state=open]:bg-violet-50 dark:data-[state=open]:bg-violet-950/30",
            "transition-colors duration-200",
            emphasize &&
            "bg-violet-50/50 dark:bg-violet-950/20 ring-1 ring-violet-200/60 dark:ring-violet-900/60",
            className,
          )}
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden lg:inline">{t("aiAssistant")}</span>
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 fancy-menu">
        <DropdownMenuLabel className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-violet-600 dark:text-violet-400 font-medium">
          <Sparkles className="h-3 w-3" />
          {t("aiToolset")}
        </DropdownMenuLabel>
        {items.map((it) => (
          <DropdownMenuItem
            key={it.key}
            onClick={it.onClick}
            className="gap-2.5 py-2 cursor-pointer focus:bg-violet-50 dark:focus:bg-violet-950/30"
          >
            <span className="shrink-0 flex h-7 w-7 items-center justify-center rounded-md bg-violet-100/70 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400">
              {it.icon}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-foreground">
                {it.label}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                {it.desc}
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
