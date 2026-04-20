"use client";

import { BarChart2, Sparkles, Share2, Bot, Activity, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/lib/navigation";
import { useTranslations } from "@/i18n/compat/client";
import { ShareLinksCard } from "@/components/analytics/ShareLinksCard";
import { AIUsageCard } from "@/components/analytics/AIUsageCard";
import { ResumeActivityCard } from "@/components/analytics/ResumeActivityCard";

/**
 * 数据洞察（Analytics）页面
 * -----------------------------------------------------------------------------
 * 三卡片纵向布局：
 *  1. 分享链接访问（服务端数据）
 *  2. AI 使用统计（客户端 localStorage）
 *  3. 编辑活跃度（客户端数据库 / Zustand store）
 *
 * 对应规划：docs/UX_Refactor_Plan.md § 2.1.B
 */
export default function AnalyticsPage() {
  const router = useRouter();
  const t = useTranslations();
  const heroStats = [
    { label: t("dashboard.analytics.shareData"), value: "Share", icon: Share2 },
    { label: t("dashboard.analytics.aiUsage"), value: "AI", icon: Bot },
    { label: t("dashboard.analytics.editingActivity"), value: "Live", icon: Activity },
    { label: t("dashboard.analytics.analysisView"), value: "3 Cards", icon: BarChart2 },
  ];

  return (
    <div className="p-6 space-y-6">
      <header className="relative overflow-hidden rounded-[28px] border border-sky-200/70 bg-gradient-to-br from-sky-50/90 via-background to-background px-5 py-5 sm:px-6 sm:py-6 dark:border-sky-900/70 dark:from-sky-950/30 dark:via-background dark:to-background">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("dashboard.analytics.subtitle")}</span>
            </div>
            <div className="max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {t("dashboard.analytics.title")}
            </div>
            <div className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
              {t("dashboard.analytics.heroDescription")}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button type="button" className="h-10 rounded-xl px-4" onClick={() => router.push("/app/dashboard/resumes")}>
                <Share2 className="mr-2 h-4 w-4" />
                {t("dashboard.analytics.backToResumes")}
              </Button>
              <Button type="button" variant="outline" className="h-10 rounded-xl px-4" onClick={() => router.push("/app/dashboard/ai")}>
                <Bot className="mr-2 h-4 w-4" />
                {t("dashboard.analytics.aiProviders")}
              </Button>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1.5 text-sm font-medium text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
              <BarChart2 className="h-4 w-4" />
              <span>{t("dashboard.analytics.overview")}</span>
            </div>

            <div className="grid w-full min-w-[280px] grid-cols-2 gap-3 sm:w-[320px]">
              {heroStats.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-sm shadow-black/[0.02]">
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
              <Button type="button" size="sm" variant="outline" className="rounded-xl" onClick={() => router.push("/app/dashboard/settings")}>
                <Settings className="mr-2 h-4 w-4" />
                {t("dashboard.analytics.generalSettings")}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="md:col-span-2 xl:col-span-2">
          <ShareLinksCard />
        </div>
        <div>
          <AIUsageCard />
        </div>
        <div className="xl:col-span-3">
          <ResumeActivityCard />
        </div>
      </div>
    </div>
  );
}
