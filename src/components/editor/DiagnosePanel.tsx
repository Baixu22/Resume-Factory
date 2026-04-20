import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAgentStream } from "@/hooks/useAgentStream";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { cn } from "@/lib/utils";
import type { DiagnoseReport, DiagnoseDimension, IssuePriority } from "@/lib/services/ResumeDiagnoseService";

interface DiagnosePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-green-600" :
      score >= 60 ? "text-yellow-600" :
        "text-red-500";
  const bg =
    score >= 80 ? "bg-green-50 dark:bg-green-950/30" :
      score >= 60 ? "bg-yellow-50 dark:bg-yellow-950/30" :
        "bg-red-50 dark:bg-red-950/30";

  return (
    <div className={cn("flex flex-col items-center justify-center rounded-full w-24 h-24 border-4", bg,
      score >= 80 ? "border-green-300" : score >= 60 ? "border-yellow-300" : "border-red-300"
    )}>
      <span className={cn("text-3xl font-bold", color)}>{score}</span>
      <span className="text-xs text-muted-foreground">/ 100</span>
    </div>
  );
}

const PRIORITY_CONFIG: Record<IssuePriority, { label: string; className: string }> = {
  critical: { label: "严重", className: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400" },
  high: { label: "重要", className: "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400" },
  medium: { label: "优化", className: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400" },
};

function DimensionCard({ dim }: { dim: DiagnoseDimension }) {
  const scoreColor =
    dim.score >= 80 ? "text-green-600" :
      dim.score >= 60 ? "text-yellow-600" :
        "text-red-500";

  return (
    <div className="rounded-lg border bg-card p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{dim.name}</span>
        <span className={cn("text-sm font-bold", scoreColor)}>{dim.score}</span>
      </div>
      {/* Mini progress bar */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${dim.score}%`,
            background: dim.score >= 80 ? "#22c55e" : dim.score >= 60 ? "#f59e0b" : "#ef4444",
          }}
        />
      </div>
      {dim.issues.length > 0 && (
        <ul className="space-y-2 pt-1">
          {dim.issues.map((issue, i) => {
            const cfg = PRIORITY_CONFIG[issue.priority];
            return (
              <li key={i} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded", cfg.className)}>
                    {cfg.label}
                  </span>
                  <span className="text-xs font-medium">{issue.title}</span>
                </div>
                <p className="text-xs text-muted-foreground pl-1">{issue.detail}</p>
                <p className="text-xs text-primary pl-1 border-l-2 border-primary/30">
                  💡 {issue.suggestion}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {dim.issues.length === 0 && (
        <p className="text-xs text-green-600">✅ 无需改进</p>
      )}
    </div>
  );
}

export function DiagnosePanel({ open, onOpenChange }: DiagnosePanelProps) {
  const { status, currentStep, finalResult, error, run, cancel } = useAgentStream();
  const { selectedModel, isConfigured, getAIContext } = useAIConfigStore();
  const { activeResume } = useResumeStore();

  const isRunning = status === "running";
  const isDone = status === "done";
  const report = isDone ? (finalResult as DiagnoseReport | null) : null;

  function handleStart() {
    if (!activeResume) return toast.error("请先选择一份简历");
    if (!isConfigured()) return toast.error("请先在 AI 设置中配置 API Key");

    run({
      url: "/api/agent/diagnose",
      body: {
        resumeContent: JSON.stringify(activeResume),
        selectedModel,
        aiConfig: getAIContext(),
      },
    });
  }

  const criticalCount = report?.dimensions.flatMap((d) => d.issues).filter((i) => i.priority === "critical").length ?? 0;
  const highCount = report?.dimensions.flatMap((d) => d.issues).filter((i) => i.priority === "high").length ?? 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[500px] sm:w-[560px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>AI 简历体检</SheetTitle>
          <SheetDescription>
            从 6 个维度深度诊断简历质量，给出优先级改进建议
          </SheetDescription>
        </SheetHeader>

        {/* Idle State */}
        {status === "idle" && !isDone && (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="text-4xl">🩺</div>
            <p className="text-sm text-muted-foreground text-center">
              AI 将从基本信息、工作经历、项目、技能、自我评价、整体结构 6 个维度分析你的简历
            </p>
            <Button onClick={handleStart} className="w-full">开始体检</Button>
          </div>
        )}

        {/* Running */}
        {isRunning && (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="text-4xl animate-bounce">🔍</div>
            <p className="text-sm text-muted-foreground animate-pulse">
              {currentStep || "AI 正在深度分析..."}
            </p>
            <Button variant="outline" onClick={cancel} className="w-full">取消</Button>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col gap-3">
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
            <Button onClick={handleStart}>重试</Button>
          </div>
        )}

        {/* Results */}
        {isDone && report && (
          <div className="flex flex-col gap-4">
            {/* Overall Score */}
            <div className="flex items-center gap-4 p-4 rounded-xl border bg-card">
              <ScoreRing score={report.overallScore} />
              <div className="flex-1 space-y-1">
                <p className="font-semibold">综合评分</p>
                {(criticalCount > 0 || highCount > 0) && (
                  <div className="flex gap-2 flex-wrap">
                    {criticalCount > 0 && (
                      <Badge variant="destructive" className="text-xs">{criticalCount} 项严重问题</Badge>
                    )}
                    {highCount > 0 && (
                      <Badge className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-100">{highCount} 项重要问题</Badge>
                    )}
                  </div>
                )}
                {report.topPriorities.length > 0 && (
                  <ul className="text-xs text-muted-foreground space-y-0.5 pt-1">
                    {report.topPriorities.map((p, i) => (
                      <li key={i}>→ {p}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Dimension Cards */}
            <div className="space-y-3">
              {report.dimensions.map((dim) => (
                <DimensionCard key={dim.key} dim={dim} />
              ))}
            </div>

            {/* Rerun */}
            <Button variant="outline" onClick={handleStart} className="w-full">
              重新体检
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
