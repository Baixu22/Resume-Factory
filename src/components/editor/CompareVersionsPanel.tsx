import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Trophy } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAgentStream } from "@/hooks/useAgentStream";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { useDatabase } from "@/components/DatabaseProvider";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import type { ResumeVersion } from "@/lib/database/shared/types";
import { cn } from "@/lib/utils";

interface CompareResult {
  winner: "A" | "B" | "tie";
  dimensions: { name: string; scoreA: number; scoreB: number; analysis: string; recommendation: string }[];
  overallA: number;
  overallB: number;
  summary: string;
  keyDifferences: string[];
}

interface CompareVersionsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompareVersionsPanel({ open, onOpenChange }: CompareVersionsPanelProps) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [versionAId, setVersionAId] = useState<string>("");
  const [versionBId, setVersionBId] = useState<string>("");

  const { status, finalResult, error, run, cancel } = useAgentStream();
  const { selectedModel, isConfigured, getAIContext } = useAIConfigStore();
  const { activeResume } = useResumeStore();
  const { dbReady } = useDatabase();

  const isRunning = status === "running";
  const isDone = status === "done";
  const report = isDone ? (finalResult as CompareResult | null) : null;

  const loadVersions = useCallback(() => {
    if (!dbReady || !activeResume?.id) return;
    const history = ResumeVersionService.getVersionHistory(activeResume.id, 20);
    setVersions(history);
    if (history.length >= 2) {
      setVersionAId(history[1].id);
      setVersionBId(history[0].id);
    }
  }, [dbReady, activeResume?.id]);

  useEffect(() => {
    if (open) loadVersions();
  }, [open, loadVersions]);

  function handleCompare() {
    if (!versionAId || !versionBId) return toast.error("请选择两个版本");
    if (versionAId === versionBId) return toast.error("请选择不同的版本");
    if (!isConfigured()) return toast.error("请先配置 AI API Key");

    const a = versions.find((v) => v.id === versionAId);
    const b = versions.find((v) => v.id === versionBId);
    if (!a || !b) return;

    run({
      url: "/api/agent/compare-versions",
      body: {
        versionA: a.content,
        versionB: b.content,
        selectedModel,
        aiConfig: getAIContext(),
      },
    });
  }

  function formatVersion(v: ResumeVersion) {
    const date = new Date(v.created_at).toLocaleDateString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    return `v${v.version} · ${date}`;
  }

  function scoreColor(s: number) {
    return s >= 80 ? "text-green-600" : s >= 60 ? "text-yellow-600" : "text-red-500";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[540px] sm:w-[600px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>版本 AI 对比</SheetTitle>
          <SheetDescription>选择两个版本，AI 从 5 个维度深度对比分析</SheetDescription>
        </SheetHeader>

        {versions.length < 2 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            至少需要 2 个版本历史才能对比
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Version selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">版本 A</p>
                <Select value={versionAId} onValueChange={setVersionAId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="选择版本" />
                  </SelectTrigger>
                  <SelectContent>
                    {versions.map((v) => (
                      <SelectItem key={v.id} value={v.id} className="text-xs">
                        {formatVersion(v)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">版本 B</p>
                <Select value={versionBId} onValueChange={setVersionBId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="选择版本" />
                  </SelectTrigger>
                  <SelectContent>
                    {versions.map((v) => (
                      <SelectItem key={v.id} value={v.id} className="text-xs">
                        {formatVersion(v)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleCompare} disabled={isRunning || !versionAId || !versionBId || versionAId === versionBId}>
              {isRunning ? "对比中..." : "开始 AI 对比"}
            </Button>
            {isRunning && <Button variant="outline" onClick={cancel}>取消</Button>}

            {status === "error" && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
            )}

            {/* Results */}
            {report && (
              <div className="space-y-4">
                {/* Overall */}
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="text-4xl">
                    {report.winner === "A" ? "🏆" : report.winner === "B" ? "🥇" : "🤝"}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      {report.winner === "tie" ? "两版本势均力敌" : `版本 ${report.winner} 更优`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{report.summary}</p>
                    <div className="flex gap-3 mt-2">
                      <span className={cn("text-sm font-bold", scoreColor(report.overallA))}>A: {report.overallA}</span>
                      <span className={cn("text-sm font-bold", scoreColor(report.overallB))}>B: {report.overallB}</span>
                    </div>
                  </div>
                </div>

                {/* Key differences */}
                {report.keyDifferences?.length > 0 && (
                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">核心差异</p>
                    {report.keyDifferences.map((d, i) => (
                      <p key={i} className="text-xs">→ {d}</p>
                    ))}
                  </div>
                )}

                {/* Dimensions */}
                {report.dimensions.map((dim) => (
                  <div key={dim.name} className="rounded-lg border bg-card p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{dim.name}</span>
                      <div className="flex gap-3">
                        <span className={cn("text-xs font-bold", scoreColor(dim.scoreA))}>A: {dim.scoreA}</span>
                        <span className={cn("text-xs font-bold", scoreColor(dim.scoreB))}>B: {dim.scoreB}</span>
                        {dim.scoreA !== dim.scoreB && (
                          <Badge variant="outline" className="text-[10px] h-4">
                            {dim.scoreB > dim.scoreA ? "B +" : "A +"}
                            {Math.abs(dim.scoreB - dim.scoreA)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-blue-400" style={{ width: `${dim.scoreA}%` }} />
                      </div>
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-purple-400" style={{ width: `${dim.scoreB}%` }} />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{dim.analysis}</p>
                    <p className="text-xs text-primary border-l-2 border-primary/30 pl-1.5">💡 {dim.recommendation}</p>
                  </div>
                ))}

                <Button variant="outline" onClick={handleCompare} className="w-full">重新对比</Button>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
