import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { useResumeStore } from "@/store/useResumeStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { cn } from "@/lib/utils";

type Tone = "formal" | "confident" | "enthusiastic";
type Length = "short" | "standard" | "detailed";

const TONES: { key: Tone; label: string }[] = [
  { key: "confident", label: "自信简洁" },
  { key: "formal", label: "正式专业" },
  { key: "enthusiastic", label: "热情感染" },
];

const LENGTHS: { key: Length; label: string }[] = [
  { key: "short", label: "简洁版 ~200字" },
  { key: "standard", label: "标准版 ~350字" },
  { key: "detailed", label: "详细版 ~500字" },
];

interface CoverLetterPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CoverLetterPanel({ open, onOpenChange }: CoverLetterPanelProps) {
  const [targetRole, setTargetRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [tone, setTone] = useState<Tone>("confident");
  const [length, setLength] = useState<Length>("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const { selectedModel, isConfigured, getActiveApiKey, getActiveModelId, getActiveEndpoint } = useAIConfigStore();
  const { activeResume } = useResumeStore();

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setResult("");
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
    if (!activeResume) return toast.error("请先选择一份简历");
    if (!targetRole.trim()) return toast.error("请填写目标职位");
    if (!isConfigured()) return toast.error("请先在 AI 设置中配置 API Key");

    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setIsGenerating(true);
    setResult("");

    try {
      const response = await fetch("/api/agent/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeContent: JSON.stringify(activeResume),
          targetRole: targetRole.trim(),
          jdText: jdText.trim() || undefined,
          customInstructions: customInstructions.trim() || undefined,
          tone,
          length,
          apiKey: getApiKey(),
          model: config.requiresModelId ? getModelId() : config.defaultModel,
          modelType: selectedModel,
          apiEndpoint: getActiveEndpoint(),
        }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error("生成失败");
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
      toast.error("求职信生成失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(result).then(() => toast.success("已复制到剪贴板"));
  }

  function handleDownload() {
    const blob = new Blob([result], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `求职信_${targetRole || "未命名"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[520px] sm:w-[580px] overflow-y-auto flex flex-col gap-4">
        <SheetHeader>
          <SheetTitle>AI 求职信生成</SheetTitle>
          <SheetDescription>
            根据简历和目标职位，生成专业定制的求职信
          </SheetDescription>
        </SheetHeader>

        {/* Inputs */}
        <div className="flex flex-col gap-3">
          <div>
            <Label className="text-xs mb-1 block">目标职位 *</Label>
            <Input
              placeholder="例如：字节跳动 前端工程师"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              disabled={isGenerating}
            />
          </div>

          <div>
            <Label className="text-xs mb-1 block">职位描述（可选，提升匹配度）</Label>
            <Textarea
              placeholder="粘贴 JD 内容..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              disabled={isGenerating}
              rows={3}
              className="resize-none text-sm"
            />
          </div>

          {/* Tone */}
          <div>
            <Label className="text-xs mb-1.5 block">语气风格</Label>
            <div className="flex gap-2">
              {TONES.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setTone(key)}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg border text-xs font-medium transition-all",
                    tone === key
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Length */}
          <div>
            <Label className="text-xs mb-1.5 block">篇幅</Label>
            <div className="flex gap-2">
              {LENGTHS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setLength(key)}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg border text-xs font-medium transition-all",
                    length === key
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs mb-1 block">额外要求（可选）</Label>
            <Input
              placeholder="例如：强调海外经历，突出团队领导力..."
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              disabled={isGenerating}
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !targetRole.trim()}
            className="w-full"
          >
            {isGenerating ? "生成中..." : result ? "重新生成" : "生成求职信"}
          </Button>
        </div>

        {/* Result */}
        {(result || isGenerating) && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">生成结果</Label>
              {result && !isGenerating && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={handleCopy}>
                    <Copy className="h-3 w-3" />复制
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={handleDownload}>
                    <Download className="h-3 w-3" />下载
                  </Button>
                </div>
              )}
            </div>
            <div
              ref={resultRef}
              className="rounded-xl border border-primary/20 bg-primary/[0.02] dark:bg-primary/[0.08] p-4 max-h-[400px] overflow-y-auto text-sm scroll-smooth"
            >
              <Streamdown animated isAnimating={isGenerating} className="prose dark:prose-invert max-w-none">
                {result}
              </Streamdown>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
