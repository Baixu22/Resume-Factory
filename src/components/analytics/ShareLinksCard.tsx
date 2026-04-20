"use client";

import * as React from "react";
import { Link2, AlertCircle, RefreshCw, Eye } from "lucide-react";
import { AnalyticsCard } from "./AnalyticsCard";
import { useDatabase } from "@/components/DatabaseProvider";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/i18n/compat/client";

interface ShareLinkStat {
  id: string;
  token: string;
  name: string | null;
  resumeTitle: string;
  currentViews: number;
  maxViews: number | null;
  createdAt: string;
  expiresAt: string | null;
  isActive: boolean;
  usagePercent: number | null;
}

interface AnalyticsData {
  links: ShareLinkStat[];
  totalViews: number;
  totalLinks: number;
}

export function ShareLinksCard() {
  const { deviceUuid } = useDatabase();
  const t = useTranslations();
  const [data, setData] = React.useState<AnalyticsData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const url = deviceUuid
        ? `/api/resume/analytics?uuid=${encodeURIComponent(deviceUuid)}`
        : `/api/resume/analytics`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Request failed");
      const json = await res.json();
      setData(json);
    } catch {
      setError(t("dashboard.analytics.shareLinks.error"));
    } finally {
      setLoading(false);
    }
  }, [deviceUuid, t]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const maxViews = data?.links.length
    ? Math.max(...data.links.map((l) => l.currentViews), 1)
    : 1;

  return (
    <AnalyticsCard
      icon={<Link2 className="h-4 w-4" />}
      iconBg="bg-blue-50 dark:bg-blue-950/40 text-blue-500 dark:text-blue-400"
      title={t("dashboard.analytics.shareLinks.title")}
      description={t("dashboard.analytics.shareLinks.description")}
      action={
        <button
          onClick={fetchData}
          disabled={loading}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs",
            "border border-border/60 hover:border-border hover:bg-accent transition-colors",
            "text-muted-foreground hover:text-foreground",
          )}
        >
          <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
          {t("dashboard.analytics.shareLinks.refresh")}
        </button>
      }
    >
      {data && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-xl border border-blue-200/60 bg-blue-50/70 p-3.5 flex items-center gap-3 shadow-sm shadow-blue-100/40 dark:border-blue-900/50 dark:bg-blue-950/20 dark:shadow-none">
            <Eye className="h-4 w-4 text-blue-500 shrink-0" />
            <div>
              <p className="text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {data.totalViews.toLocaleString()}
              </p>
              <p className="text-[11px] text-blue-700/80 dark:text-blue-300/80">{t("dashboard.analytics.shareLinks.totalViews")}</p>
            </div>
          </div>
          <div className="rounded-xl border border-violet-200/60 bg-violet-50/70 p-3.5 flex items-center gap-3 shadow-sm shadow-violet-100/40 dark:border-violet-900/50 dark:bg-violet-950/20 dark:shadow-none">
            <Link2 className="h-4 w-4 text-purple-500 shrink-0" />
            <div>
              <p className="text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {data.totalLinks}
              </p>
              <p className="text-[11px] text-violet-700/80 dark:text-violet-300/80">{t("dashboard.analytics.shareLinks.totalLinks")}</p>
            </div>
          </div>
        </div>
      )}

      {loading && !data && (
        <div className="flex items-center justify-center py-10 text-muted-foreground text-sm">
          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
          {t("dashboard.analytics.shareLinks.loading")}
        </div>
      )}

      {error && !loading && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {!loading && data && data.links.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Link2 className="h-10 w-10 mb-2 opacity-30" />
          <p className="text-sm">{t("dashboard.analytics.shareLinks.noLinks")}</p>
          <p className="text-xs mt-1">{t("dashboard.analytics.shareLinks.noLinksHint")}</p>
        </div>
      )}

      {!loading && data && data.links.length > 0 && (
        <div className="rounded-xl border border-border/50 divide-y divide-border/40 overflow-hidden bg-background/60">
          {data.links.map((link) => (
            <div key={link.id} className="px-4 py-3.5 space-y-2 hover:bg-muted/20 transition-colors">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate text-foreground">
                    {link.name || link.resumeTitle}
                  </p>
                  <p className="text-[11px] text-muted-foreground/85 truncate leading-5">
                    {t("dashboard.analytics.shareLinks.resume")}：{link.resumeTitle}
                    {link.expiresAt && (
                      <span className="ml-2">
                        · {t("dashboard.analytics.shareLinks.expires")}：{new Date(link.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                    {!link.isActive && (
                      <span className="ml-2 text-destructive">· {t("dashboard.analytics.shareLinks.disabled")}</span>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold tabular-nums text-foreground">
                    {link.currentViews.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-muted-foreground/80">
                    {link.maxViews ? `/ ${link.maxViews}` : t("dashboard.analytics.shareLinks.unlimited")}
                  </p>
                </div>
              </div>
              <div className="h-2 rounded-full bg-border/35 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.round(
                      (link.currentViews / maxViews) * 100,
                    )}%`,
                    background:
                      link.usagePercent !== null && link.usagePercent >= 90
                        ? "#ef4444"
                        : "#3b82f6",
                  }}
                />
              </div>
              {link.usagePercent !== null && (
                <p className="text-[10px] text-muted-foreground">
                  {t("dashboard.analytics.shareLinks.quotaUsage").replace("{percent}", String(link.usagePercent))}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </AnalyticsCard>
  );
}
