"use client";

import * as React from "react";
import { TrendingUp, Activity } from "lucide-react";
import { AnalyticsCard } from "./AnalyticsCard";
import { useDatabase } from "@/components/DatabaseProvider";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

const WEEKS = 52;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_ROW_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const LEVEL_BG: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-muted/50 dark:bg-white/5",
  1: "bg-emerald-200 dark:bg-emerald-900",
  2: "bg-emerald-300 dark:bg-emerald-700",
  3: "bg-emerald-500 dark:bg-emerald-500",
  4: "bg-emerald-600 dark:bg-emerald-400",
};

function countToLevel(n: number): 0 | 1 | 2 | 3 | 4 {
  if (n === 0) return 0;
  if (n === 1) return 1;
  if (n <= 3) return 2;
  if (n <= 6) return 3;
  return 4;
}

interface GridData {
  weeks: Date[][];
  monthMarkers: { weekIndex: number; label: string }[];
}

function buildGrid(): GridData {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const endSunday = new Date(today);
  endSunday.setDate(today.getDate() - today.getDay());

  const startSunday = new Date(endSunday);
  startSunday.setDate(endSunday.getDate() - (WEEKS - 1) * 7);

  const weeks: Date[][] = [];
  const monthMarkers: { weekIndex: number; label: string }[] = [];
  let prevMonth = -1;

  for (let w = 0; w < WEEKS; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(startSunday);
      day.setDate(startSunday.getDate() + w * 7 + d);
      week.push(day);
    }
    weeks.push(week);

    const m = week[0].getMonth();
    if (m !== prevMonth) {
      monthMarkers.push({ weekIndex: w, label: MONTH_LABELS[m] });
      prevMonth = m;
    }
  }

  return { weeks, monthMarkers };
}

function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function ResumeActivityCard() {
  const { dbReady } = useDatabase();
  const resumeCount = useResumeStore((s) => Object.keys(s.resumes).length);
  const t = useTranslations();

  const [countMap, setCountMap] = React.useState<Map<string, number>>(new Map());
  const [totalVersions, setTotalVersions] = React.useState(0);
  const [activeDays, setActiveDays] = React.useState(0);
  const [loaded, setLoaded] = React.useState(false);

  const { weeks, monthMarkers } = React.useMemo(() => buildGrid(), []);
  const todayKey = React.useMemo(() => toKey(new Date()), []);

  React.useEffect(() => {
    if (!dbReady) return;
    try {
      const map = ResumeVersionService.getActivityHeatmap(WEEKS);
      const stats = ResumeVersionService.getActivityStats();
      setCountMap(map);
      setTotalVersions(stats.totalVersions);
      setActiveDays(stats.activeDays);
    } catch (err) {
      console.error("[ResumeActivityCard] SQL query failed:", err);
    } finally {
      setLoaded(true);
    }
  }, [dbReady]);

  const CELL = 11;
  const GAP = 3;
  const SLOT = CELL + GAP;

  return (
    <AnalyticsCard
      icon={<TrendingUp className="h-4 w-4" />}
      iconBg="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 dark:text-emerald-400"
      title={t("dashboard.analytics.resumeActivity.title")}
      description={t("dashboard.analytics.resumeActivity.description")}
    >
      <div className="grid grid-cols-3 gap-3 mb-5">
        <MetricTile label={t("dashboard.analytics.resumeActivity.resumeCount")} value={resumeCount} />
        <MetricTile label={t("dashboard.analytics.resumeActivity.totalVersions")} value={totalVersions} />
        <MetricTile label={t("dashboard.analytics.resumeActivity.activeDays")} value={activeDays} />
      </div>

      {!loaded ? (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Activity className="h-8 w-8 mb-2 opacity-30 animate-pulse" />
          <p className="text-sm">{t("dashboard.analytics.resumeActivity.loading")}</p>
        </div>
      ) : totalVersions === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Activity className="h-8 w-8 mb-2 opacity-30" />
          <p className="text-sm">{t("dashboard.analytics.resumeActivity.noActivity")}</p>
          <p className="text-xs mt-1 opacity-70">{t("dashboard.analytics.resumeActivity.noActivityHint")}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-emerald-200/45 bg-emerald-50/30 p-3 pb-2 dark:border-emerald-900/35 dark:bg-emerald-950/12">
          <div
            className="flex mb-1"
            style={{ paddingLeft: 28 }}
          >
            {weeks.map((_, wi) => {
              const marker = monthMarkers.find((m) => m.weekIndex === wi);
              return (
                <div
                  key={wi}
                  className="shrink-0 text-[9px] text-muted-foreground leading-none overflow-visible whitespace-nowrap"
                  style={{ width: SLOT }}
                >
                  {marker ? marker.label : ""}
                </div>
              );
            })}
          </div>

          <div className="flex" style={{ gap: 0 }}>
            <div
              className="flex flex-col shrink-0 mr-1"
              style={{ gap: GAP, width: 26 }}
            >
              {DAY_ROW_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="text-[9px] text-muted-foreground leading-none flex items-center justify-end pr-1"
                  style={{ height: CELL }}
                >
                  {label}
                </div>
              ))}
            </div>

            <div className="flex" style={{ gap: GAP }}>
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col" style={{ gap: GAP }}>
                  {week.map((day, di) => {
                    const key = toKey(day);
                    const count = countMap.get(key) ?? 0;
                    const level = countToLevel(count);
                    const isFuture = key > todayKey;
                    const isToday = key === todayKey;
                    return (
                      <div
                        key={di}
                        title={
                          isFuture
                            ? undefined
                            : count > 0
                              ? `${key}: ${count} ${t("dashboard.analytics.resumeActivity.versionSaves")}`
                              : `${key}: ${t("dashboard.analytics.resumeActivity.noEdits")}`
                        }
                        className={cn(
                          "rounded-[2px] transition-colors duration-200",
                          isFuture
                            ? "opacity-0 pointer-events-none"
                            : LEVEL_BG[level],
                          isToday &&
                          "ring-1 ring-offset-[1px] ring-emerald-500/60 ring-offset-background"
                        )}
                        style={{ width: CELL, height: CELL }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-1.5 mt-2.5">
            <span className="text-[9px] text-muted-foreground">{t("dashboard.analytics.resumeActivity.less")}</span>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <div
                key={level}
                className={cn("rounded-[2px]", LEVEL_BG[level])}
                style={{ width: CELL, height: CELL }}
              />
            ))}
            <span className="text-[9px] text-muted-foreground">{t("dashboard.analytics.resumeActivity.more")}</span>
          </div>
        </div>
      )}
    </AnalyticsCard>
  );
}

function MetricTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-emerald-200/50 bg-gradient-to-br from-emerald-50 to-background px-3 py-3 text-center dark:border-emerald-900/40 dark:from-emerald-950/20 dark:to-background">
      <div className="text-lg font-semibold tracking-tight tabular-nums text-foreground">{value}</div>
      <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">{label}</div>
    </div>
  );
}
