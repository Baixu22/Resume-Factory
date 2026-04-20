"use client";

import * as React from "react";
import { Sparkles, Zap } from "lucide-react";
import { useAIUsage } from "@/hooks/useAIUsage";
import { AnalyticsCard } from "./AnalyticsCard";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

export function AIUsageCard() {
  const { summary } = useAIUsage(30);
  const t = useTranslations();

  const totalCalls = summary?.totalCalls ?? 0;
  const totalTokens = summary?.totalTokens ?? 0;
  const features = Object.entries(summary?.byFeature ?? {}).sort(
    (a, b) => b[1].calls - a[1].calls,
  );
  const byDay = summary?.byDay ?? [];
  const maxDayTokens = Math.max(...byDay.map((d) => d.tokens), 1);

  const FEATURE_ICONS: Record<string, string> = {
    polish: "✨",
    copilot: "🤖",
    "jd-tailor": "🎯",
    diagnose: "🩺",
    "cover-letter": "📝",
    "bullet-enhance": "⚡",
    grammar: "📖",
  };

  return (
    <AnalyticsCard
      icon={<Sparkles className="h-4 w-4" />}
      iconBg="bg-violet-50 dark:bg-violet-950/40 text-violet-500 dark:text-violet-400"
      title={t("dashboard.analytics.aiUsage.title")}
      description={t("dashboard.analytics.aiUsage.description")}
    >
      {totalCalls === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
          <Zap className="h-10 w-10 mb-2 opacity-30" />
          <p className="text-sm">{t("dashboard.analytics.aiUsage.noUsage")}</p>
          <p className="text-xs mt-1">{t("dashboard.analytics.aiUsage.noUsageHint")}</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center rounded-xl border border-violet-200/60 bg-violet-50/70 py-3.5 dark:border-violet-900/50 dark:bg-violet-950/20">
              <p className="text-2xl font-semibold tracking-tight text-foreground">{totalCalls}</p>
              <p className="text-[11px] text-violet-700/80 dark:text-violet-300/80 mt-0.5">{t("dashboard.analytics.aiUsage.totalCalls")}</p>
            </div>
            <div className="text-center rounded-xl border border-fuchsia-200/60 bg-fuchsia-50/70 py-3.5 dark:border-fuchsia-900/50 dark:bg-fuchsia-950/20">
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {totalTokens >= 1000
                  ? `${(totalTokens / 1000).toFixed(1)}K`
                  : totalTokens}
              </p>
              <p className="text-[11px] text-fuchsia-700/80 dark:text-fuchsia-300/80 mt-0.5">
                {t("dashboard.analytics.aiUsage.estimatedTokens")}
              </p>
            </div>
          </div>

          {features.length > 0 && (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                {t("dashboard.analytics.aiUsage.featureDistribution")}
              </p>
              <div className="space-y-2">
                {features.map(([feat, stat]) => {
                  const percent = Math.round((stat.calls / totalCalls) * 100);
                  return (
                    <div key={feat} className="flex items-center gap-2.5 rounded-xl bg-muted/20 px-2.5 py-2">
                      <span className="text-base w-6 text-center shrink-0">
                        {FEATURE_ICONS[feat] ?? "🔧"}
                      </span>
                      <span className="text-xs flex-1 truncate text-foreground/90">
                        {t(`dashboard.analytics.aiUsage.features.${feat}` as any) ?? feat}
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                        {stat.calls} {t("dashboard.analytics.aiUsage.times")}
                      </span>
                      <div className="w-20 h-2 rounded-full bg-violet-100 dark:bg-violet-950/50 overflow-hidden shrink-0">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-500 transition-all duration-700"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {byDay.length > 1 && (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                {t("dashboard.analytics.aiUsage.dailyTokens")}
              </p>
              <div className="flex items-end gap-1 h-20 rounded-xl border border-violet-200/40 bg-violet-50/35 px-2.5 py-2 dark:border-violet-900/40 dark:bg-violet-950/15">
                {byDay.slice(-14).map((d) => {
                  const ratio = (d.tokens / maxDayTokens) * 100;
                  return (
                    <div
                      key={d.date}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <div
                        className={cn(
                          "w-full rounded-sm bg-gradient-to-t from-violet-400/40 via-violet-500/70 to-fuchsia-500/85",
                          "transition-all duration-500",
                        )}
                        style={{
                          height: `${Math.max(ratio, 2)}%`,
                          minHeight: 2,
                        }}
                        title={`${d.date}: ${d.tokens} tokens`}
                      />
                      <span className="text-[9px] text-muted-foreground">
                        {d.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {summary?.lastUsedAt && (
            <p className="text-[11px] text-muted-foreground text-center pt-1 border-t border-border/50">
              {t("dashboard.analytics.aiUsage.lastUsed")}：{new Date(summary.lastUsedAt).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </AnalyticsCard>
  );
}
