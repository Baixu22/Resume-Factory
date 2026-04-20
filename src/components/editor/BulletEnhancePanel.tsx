import { useRef, useState } from "react";
import { toast } from "sonner";
import { CheckCheck, Loader2, Sparkles } from "lucide-react";
import TurndownService from "turndown";
import { createMarkdownExit } from "markdown-exit";
import { Streamdown } from "streamdown";
import "streamdown/styles.css";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { cn } from "@/lib/utils";
import { INDUSTRY_OPTIONS, type IndustryKey, type BulletMode } from "@/lib/ai/prompts/bullet-enhance";
import type { Project } from "@/types/resume";

const md = createMarkdownExit({ html: true, breaks: true, linkify: false });
const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });

interface BulletEnhancePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MODES: { key: BulletMode; label: string }[] = [
  { key: "impact", label: "冲击力" },
  { key: "quantify", label: "量化" },
  { key: "star", label: "STAR" },
];

type ItemState = { result: string; loading: boolean; applied: boolean };

export function BulletEnhancePanel({ open, onOpenChange }: BulletEnhancePanelProps) {
  const [mode, setMode] = useState<BulletMode>("impact");
  const [industry, setIndustry] = useState<IndustryKey>("general");
  const [itemStates, setItemStates] = useState<Record<string, ItemState>>({});
  const [batchRunning, setBatchRunning] = useState(false);
  const abortRefs = useRef<Record<string, AbortController>>({});

  const { selectedModel, isConfigured, getActiveApiKey, getActiveModelId, getActiveEndpoint } = useAIConfigStore();

  const { activeResume, updateExperience, updateProjects } = useResumeStore();
  const config = AI_MODEL_CONFIGS[selectedModel];

  const experiences = activeResume?.experience ?? [];
  const projects = activeResume?.projects ?? [];

  const items = [
    ...experiences.map((e) => ({ id: e.id, label: `${e.company} · ${e.position}`, content: e.details, type: "experience" as const })),
    ...projects.map((p) => ({ id: p.id, label: p.name, content: p.description, type: "project" as const })),
  ].filter((i) => i.content?.trim());

  const getApiKey = getActiveApiKey;
  const getModelId = getActiveModelId;

  async function enhanceItem(id: string, htmlContent: string) {
    if (!isConfigured()) { toast.error("请先配置 API Key"); return; }

    abortRefs.current[id]?.abort();
    abortRefs.current[id] = new AbortController();

    setItemStates((prev) => ({ ...prev, [id]: { result: "", loading: true, applied: false } }));

    try {
      const response = await fetch("/api/agent/bullet-enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: turndown.turndown(htmlContent),
          mode,
          industry,
          apiKey: getApiKey(),
          model: config.requiresModelId ? getModelId() : config.defaultModel,
          modelType: selectedModel,
          apiEndpoint: getActiveEndpoint(),
        }),
        signal: abortRefs.current[id].signal,
      });

      if (!response.ok || !response.body) throw new Error("请求失败");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value);
        setItemStates((prev) => ({ ...prev, [id]: { result: accumulated, loading: true, applied: false } }));
      }

      setItemStates((prev) => ({ ...prev, [id]: { result: accumulated, loading: false, applied: false } }));
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      toast.error("增强失败，请重试");
      setItemStates((prev) => { const s = { ...prev }; delete s[id]; return s; });
    }
  }

  async function handleBatchEnhance() {
    if (!isConfigured()) { toast.error("请先配置 API Key"); return; }
    if (items.length === 0) { toast.error("没有可增强的内容"); return; }

    setBatchRunning(true);
    for (const item of items) {
      if (item.content) await enhanceItem(item.id, item.content);
    }
    setBatchRunning(false);
    toast.success("批量增强完成，请逐一确认并应用");
  }

  function applyResult(item: { id: string; type: "experience" | "project" }, result: string) {
    const html = md.render(result);
    if (item.type === "experience") {
      const exp = experiences.find((e) => e.id === item.id);
      if (exp) updateExperience({ ...exp, details: html });
    } else {
      const proj = projects.find((p) => p.id === item.id);
      if (proj) updateProjects({ ...proj, description: html });
    }
    setItemStates((prev) => ({ ...prev, [item.id]: { ...prev[item.id], applied: true } }));
    toast.success("已应用增强结果");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[540px] sm:w-[600px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>Bullet 增强器</SheetTitle>
          <SheetDescription>行业感知，批量或单条增强工作/项目经历的 bullet 要点</SheetDescription>
        </SheetHeader>

        {/* Config */}
        <div className="flex flex-col gap-3 p-3 rounded-xl border bg-muted/30">
          <div>
            <p className="text-xs text-muted-foreground mb-1.5">增强模式</p>
            <div className="flex gap-2">
              {MODES.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg border text-xs font-medium transition-all",
                    mode === key ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-1.5">目标行业</p>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRY_OPTIONS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setIndustry(key)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg border text-xs font-medium transition-all",
                    industry === key ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleBatchEnhance}
            disabled={batchRunning || items.length === 0}
            className="w-full gap-2"
          >
            {batchRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {batchRunning ? `批量增强中（${items.length} 条）...` : `批量增强全部（${items.length} 条）`}
          </Button>
        </div>

        {/* Item List */}
        {items.length === 0 ? (
          <p className="text-sm text-center text-muted-foreground py-8">
            暂无工作或项目经历内容
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const state = itemStates[item.id];
              return (
                <div key={item.id} className="rounded-lg border bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {item.type === "experience" ? "经历" : "项目"}
                      </Badge>
                      <span className="text-xs font-medium truncate">{item.label}</span>
                    </div>
                    <Button
                      size="sm"
                      variant={state?.result ? "outline" : "default"}
                      className="h-7 px-2 text-xs shrink-0"
                      onClick={() => enhanceItem(item.id, item.content ?? "")}
                      disabled={state?.loading}
                    >
                      {state?.loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "增强"}
                    </Button>
                  </div>

                  {state?.result && (
                    <div className="space-y-1.5">
                      <div className="rounded-md border border-primary/20 bg-primary/[0.02] p-2.5 max-h-48 overflow-y-auto text-xs">
                        <Streamdown animated isAnimating={state.loading} className="prose dark:prose-invert max-w-none text-xs">
                          {state.result}
                        </Streamdown>
                      </div>
                      {!state.loading && (
                        <Button
                          size="sm"
                          className="w-full h-7 text-xs gap-1.5"
                          onClick={() => applyResult(item, state.result)}
                          disabled={state.applied}
                        >
                          {state.applied ? (
                            <><CheckCheck className="h-3 w-3" />已应用</>
                          ) : (
                            "应用增强结果"
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
