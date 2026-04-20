import { useEffect } from "react";
import { Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useAIUsage } from "@/hooks/useAIUsage";
import { cn } from "@/lib/utils";

const FEATURE_LABELS: Record<string, string> = {
  polish:         "AI 润色",
  copilot:        "AI Copilot",
  "jd-tailor":    "JD 匹配",
  diagnose:       "简历体检",
  "cover-letter": "求职信",
  "bullet-enhance": "Bullet 增强",
  grammar:        "语法检查",
};

const FEATURE_ICONS: Record<string, string> = {
  polish:         "✨",
  copilot:        "🤖",
  "jd-tailor":    "🎯",
  diagnose:       "🩺",
  "cover-letter": "📝",
  "bullet-enhance": "⚡",
  grammar:        "📖",
};

interface AIHistoryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIHistoryPanel({ open, onOpenChange }: AIHistoryPanelProps) {
  const { summary, refresh, clear } = useAIUsage(30);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const features = Object.entries(summary?.byFeature ?? {}).sort((a, b) => b[1].calls - a[1].calls);
  const byDay = summary?.byDay ?? [];

  const maxDayTokens = Math.max(...byDay.map((d) => d.tokens), 1);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] sm:w-[540px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>AI 使用记录</SheetTitle>
          <SheetDescription>最近 30 天的 AI 功能调用统计</SheetDescription>
        </SheetHeader>

        {!summary || summary.totalCalls === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            暂无 AI 使用记录
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Overview */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border bg-card p-3 text-center">
                <p className="text-2xl font-bold">{summary.totalCalls}</p>
                <p className="text-xs text-muted-foreground mt-0.5">AI 调用总次数</p>
              </div>
              <div className="rounded-xl border bg-card p-3 text-center">
                <p className="text-2xl font-bold">
                  {summary.totalTokens >= 1000
                    ? `${(summary.totalTokens / 1000).toFixed(1)}K`
                    : summary.totalTokens}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">估算 Token 消耗</p>
              </div>
            </div>

            {/* By Feature */}
            <div className="rounded-xl border bg-card p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">功能分布</p>
              {features.map(([feat, stat]) => (
                <div key={feat} className="flex items-center gap-2">
                  <span className="text-base w-6 text-center shrink-0">
                    {FEATURE_ICONS[feat] ?? "🔧"}
                  </span>
                  <span className="text-xs flex-1">{FEATURE_LABELS[feat] ?? feat}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{stat.calls} 次</span>
                  <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden shrink-0">
                    <div
                      className="h-full rounded-full bg-primary/60"
                      style={{ width: `${(stat.calls / (summary?.totalCalls || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Daily chart */}
            {byDay.length > 1 && (
              <div className="rounded-xl border bg-card p-3">
                <p className="text-xs font-medium text-muted-foreground mb-3">每日 Token 消耗趋势</p>
                <div className="flex items-end gap-1 h-16">
                  {byDay.slice(-14).map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-sm bg-primary/40"
                        style={{ height: `${Math.round((d.tokens / maxDayTokens) * 48)}px`, minHeight: 2 }}
                      />
                      <span className="text-[9px] text-muted-foreground" style={{ fontSize: 8 }}>
                        {d.date.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.lastUsedAt && (
              <p className="text-xs text-muted-foreground text-center">
                最后使用：{new Date(summary.lastUsedAt).toLocaleString("zh-CN")}
              </p>
            )}

            <Button
              variant="outline"
              className="w-full gap-2 text-destructive hover:text-destructive"
              onClick={() => { clear(); }}
            >
              <Trash2 className="h-4 w-4" />
              清空使用记录
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
