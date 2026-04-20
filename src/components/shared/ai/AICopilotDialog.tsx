import { useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import "streamdown/styles.css";
import { createMarkdownExit } from "markdown-exit";
import TurndownService from "turndown";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { cn } from "@/lib/utils";

type CopilotCommand = "impact" | "quantify" | "star" | "remove-ai" | "ats" | "custom";

const PRESET_COMMANDS: { key: CopilotCommand; label: string; desc: string }[] = [
  { key: "impact", label: "更有冲击力", desc: "强力动词 + 突出结果" },
  { key: "quantify", label: "量化成就", desc: "添加数字指标" },
  { key: "star", label: "STAR 格式", desc: "情境-任务-行动-结果" },
  { key: "remove-ai", label: "去 AI 味", desc: "删除空洞套话" },
  { key: "ats", label: "ATS 友好", desc: "关键词优化" },
];

const md = createMarkdownExit({ html: true, breaks: true, linkify: false });
const turndownService = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });

interface AICopilotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  onApply: (content: string) => void;
}

export default function AICopilotDialog({
  open,
  onOpenChange,
  content,
  onApply,
}: AICopilotDialogProps) {
  const [command, setCommand] = useState<CopilotCommand>("impact");
  const [customInstructions, setCustomInstructions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const { selectedModel, isConfigured, getActiveApiKey, getActiveModelId, getActiveEndpoint } = useAIConfigStore();

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setResult("");
      setCustomInstructions("");
      setCommand("impact");
    }
  }, [open]);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollTop = resultRef.current.scrollHeight;
    }
  }, [result]);

  const config = AI_MODEL_CONFIGS[selectedModel];

  const getApiKey = getActiveApiKey;
  const getModelId = getActiveModelId;

  async function handleGenerate() {
    if (!isConfigured()) {
      toast.error("请先在 AI 设置中配置 API Key");
      return;
    }
    if (command === "custom" && !customInstructions.trim()) {
      toast.error("请输入自定义改写要求");
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setIsGenerating(true);
    setResult("");

    try {
      const response = await fetch("/api/agent/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: turndownService.turndown(content),
          command,
          customInstructions: customInstructions.trim() || undefined,
          apiKey: getApiKey(),
          model: config.requiresModelId ? getModelId() : config.defaultModel,
          modelType: selectedModel,
          apiEndpoint: getActiveEndpoint(),
        }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error("请求失败");
      if (!response.body) throw new Error("无响应流");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setResult((prev) => prev + decoder.decode(value));
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      toast.error("AI 改写失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApply() {
    onApply(md.render(result));
    onOpenChange(false);
    toast.success("已应用 AI 改写");
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!isGenerating) onOpenChange(v); }}>
      <DialogContent
        className="sm:max-w-[900px] bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl"
      >
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            AI Copilot 改写
          </DialogTitle>
          <DialogDescription>
            {isGenerating ? "AI 正在改写中..." : result ? "改写完成，确认后点击应用" : "选择改写方式"}
          </DialogDescription>
        </DialogHeader>

        {/* Preset Commands */}
        <div className="flex flex-wrap gap-2">
          {PRESET_COMMANDS.map(({ key, label, desc }) => (
            <button
              key={key}
              onClick={() => setCommand(key)}
              className={cn(
                "flex flex-col items-start px-3 py-2 rounded-lg border text-left transition-all text-xs",
                command === key
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-background hover:border-primary/40 text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="font-medium">{label}</span>
              <span className="opacity-70 mt-0.5">{desc}</span>
            </button>
          ))}
          <button
            onClick={() => setCommand("custom")}
            className={cn(
              "flex flex-col items-start px-3 py-2 rounded-lg border text-left transition-all text-xs",
              command === "custom"
                ? "border-primary bg-primary/5 text-primary"
                : "border-border bg-background hover:border-primary/40 text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="font-medium">自定义</span>
            <span className="opacity-70 mt-0.5">输入你的要求</span>
          </button>
        </div>

        {/* Custom instructions */}
        {command === "custom" && (
          <Textarea
            placeholder="描述你的改写要求，例如：用第一人称叙述，突出领导力..."
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            disabled={isGenerating}
            rows={2}
            className="resize-none text-sm"
          />
        )}

        {/* Before / After */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground px-1">原文</p>
            <div className="rounded-xl border bg-neutral-50 dark:bg-neutral-800/50 p-4 h-[300px] overflow-auto text-sm">
              <Streamdown className="prose dark:prose-invert max-w-none text-neutral-700 dark:text-neutral-300">
                {turndownService.turndown(content)}
              </Streamdown>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-primary px-1">改写后</p>
            <div
              ref={resultRef}
              className="rounded-xl border border-primary/20 bg-primary/[0.03] dark:bg-primary/[0.1] p-4 h-[300px] overflow-auto text-sm scroll-smooth"
            >
              <Streamdown animated isAnimating={isGenerating} className="prose dark:prose-invert max-w-none">
                {result}
              </Streamdown>
            </div>
          </div>
        </div>

        <DialogFooter className="flex items-center gap-3">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex-1 bg-gradient-to-r from-[#9333EA] to-[#EC4899] hover:opacity-90 text-white border-none h-10"
          >
            {isGenerating ? (
              <><Loader2 className="h-4 w-4 animate-spin mr-2" />改写中...</>
            ) : result ? (
              <><Zap className="h-4 w-4 mr-2" />重新改写</>
            ) : (
              <><Zap className="h-4 w-4 mr-2" />开始改写</>
            )}
          </Button>
          <Button onClick={handleApply} disabled={!result || isGenerating} className="flex-1 h-10">
            应用改写
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
