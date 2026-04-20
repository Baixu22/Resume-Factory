import { useState } from "react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useAgentStream } from "@/hooks/useAgentStream";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import type { MatchResult, TailoredResult } from "@/lib/services/JDTailorService";

interface JDTailorPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DonePayload {
  matchResult: MatchResult;
  tailoredResult: TailoredResult;
}

function MatchScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-green-100 text-green-800" :
      score >= 60 ? "bg-yellow-100 text-yellow-800" :
        "bg-red-100 text-red-800";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${color}`}>
      匹配度 {score}%
    </span>
  );
}

export function JDTailorPanel({ open, onOpenChange }: JDTailorPanelProps) {
  const [jdText, setJdText] = useState("");
  const { status, currentStep, finalResult, error, run, cancel } = useAgentStream();
  const { selectedModel, isConfigured, getAIContext } = useAIConfigStore();
  const { activeResume, updateResume } = useResumeStore();

  const isRunning = status === "running";
  const isDone = status === "done";
  const doneData = isDone ? (finalResult as DonePayload | null) : null;

  function handleStart() {
    if (!activeResume) return toast.error("请先选择一份简历");
    if (!jdText.trim()) return toast.error("请先粘贴职位描述");
    if (!isConfigured()) return toast.error("请先在 AI 设置中配置 API Key");

    run({
      url: "/api/agent/jd-tailor",
      body: {
        jdText,
        resumeId: activeResume.id,
        resumeContent: JSON.stringify(activeResume),
        selectedModel,
        aiConfig: getAIContext(),
      },
    });
  }

  function handleApply() {
    if (!activeResume || !doneData) return;
    const { tailoredResult } = doneData;

    const updateData: Record<string, unknown> = {};
    if (tailoredResult.about !== undefined) updateData.about = tailoredResult.about;
    if (tailoredResult.experience !== undefined) updateData.experience = tailoredResult.experience;
    if (tailoredResult.projects !== undefined) updateData.projects = tailoredResult.projects;
    if (tailoredResult.skills !== undefined) updateData.skills = tailoredResult.skills;

    updateResume(activeResume.id, updateData as Parameters<typeof updateResume>[1]);

    const updatedContent = JSON.stringify({ ...activeResume, ...updateData });
    ResumeVersionService.createVersion(
      activeResume.id,
      updatedContent,
      JSON.stringify(activeResume),
      tailoredResult.changeSummary || "JD 定向优化",
    );

    toast.success("已应用 JD 优化，版本快照已保存");
    onOpenChange(false);
  }

  function handleReset() {
    cancel();
    setJdText("");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] sm:w-[540px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>JD 定向优化</SheetTitle>
          <SheetDescription>
            粘贴职位描述，AI 自动分析匹配度并优化简历内容
          </SheetDescription>
        </SheetHeader>

        {/* Input Area */}
        {!isDone && (
          <div className="flex flex-col gap-3">
            <Textarea
              placeholder="将职位描述 (JD) 粘贴到这里..."
              className="min-h-[200px] resize-none text-sm"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              disabled={isRunning}
            />
            <div className="flex gap-2">
              <Button onClick={handleStart} disabled={isRunning || !jdText.trim()} className="flex-1">
                {isRunning ? "分析中..." : "开始匹配"}
              </Button>
              {isRunning && (
                <Button variant="outline" onClick={handleReset}>
                  取消
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Progress Steps */}
        {isRunning && (
          <div className="flex flex-col gap-2 py-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
              <div className="h-2 w-2 rounded-full bg-primary animate-bounce" />
              {currentStep || "初始化..."}
            </div>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Results */}
        {isDone && doneData && (
          <div className="flex flex-col gap-4">
            {/* Score */}
            <div className="flex items-center justify-between">
              <MatchScoreBadge score={doneData.matchResult.matchScore} />
              <Button variant="ghost" size="sm" onClick={handleReset}>
                重新输入
              </Button>
            </div>

            {/* Strengths */}
            {doneData.matchResult.strengths.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">✅ 已有优势</p>
                <ul className="space-y-1">
                  {doneData.matchResult.strengths.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground pl-2 border-l-2 border-green-400">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Gaps */}
            {doneData.matchResult.gaps.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">⚠️ 改进点</p>
                <ul className="space-y-2">
                  {doneData.matchResult.gaps.slice(0, 5).map((g, i) => (
                    <li key={i} className="text-xs pl-2 border-l-2 border-yellow-400">
                      <span className="font-medium">{g.item}</span>
                      <p className="text-muted-foreground mt-0.5">{g.suggestion}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Changed Sections */}
            {doneData.tailoredResult.changedSections?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">✍️ 待优化模块</p>
                <div className="flex flex-wrap gap-1">
                  {doneData.tailoredResult.changedSections.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs">
                      {s}
                    </Badge>
                  ))}
                </div>
                {doneData.tailoredResult.changeSummary && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {doneData.tailoredResult.changeSummary}
                  </p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-2 border-t">
              <Button onClick={handleApply} className="flex-1">
                应用优化
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                放弃
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
