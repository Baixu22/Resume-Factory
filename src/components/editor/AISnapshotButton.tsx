"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "@/i18n/compat/client";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Loader2, AlertCircle, Lightbulb, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import type { ChangeSummary, ChangeDetail } from "@/lib/database/shared/types";

interface AISnapshotButtonProps {
  resumeId: string;
  previousContent: string;
  currentContent: string;
  onSnapshotGenerated?: (summary: ChangeSummary) => void;
  /** Headless 模式：不渲染触发按钮，监听全局 `open-ai-snapshot` 事件打开 Dialog */
  headless?: boolean;
}

export function AISnapshotButton({
  resumeId,
  previousContent,
  currentContent,
  onSnapshotGenerated,
  headless = false,
}: AISnapshotButtonProps) {
  const t = useTranslations("aiSnapshot");

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<ChangeSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 获取 AI 配置
  const {
    selectedModel,
    geminiApiKey, geminiModelId,
    deepseekApiKey, deepseekModelId,
    openaiApiKey, openaiModelId, openaiApiEndpoint,
    claudeApiKey, claudeModelId,
    qwenApiKey, qwenModelId,
    ernieApiKey, ernieModelId,
    mistralApiKey, mistralModelId,
    doubaoApiKey, doubaoModelId,
    moonshotApiKey, moonshotModelId,
    zhipuApiKey, zhipuModelId,
    groqApiKey, groqModelId,
    xaiApiKey, xaiModelId,
    siliconflowApiKey, siliconflowModelId,
    hunyuanApiKey, hunyuanModelId,
    isConfigured,
  } = useAIConfigStore();

  const getAIConfig = useCallback(() => {
    const configMap: Record<string, { apiKey: string; model: string; apiEndpoint?: string }> = {
      gemini: { apiKey: geminiApiKey, model: geminiModelId },
      deepseek: { apiKey: deepseekApiKey, model: deepseekModelId || "deepseek-chat" },
      openai: { apiKey: openaiApiKey, model: openaiModelId, apiEndpoint: openaiApiEndpoint },
      claude: { apiKey: claudeApiKey, model: claudeModelId },
      qwen: { apiKey: qwenApiKey, model: qwenModelId },
      ernie: { apiKey: ernieApiKey, model: ernieModelId },
      mistral: { apiKey: mistralApiKey, model: mistralModelId },
      doubao: { apiKey: doubaoApiKey, model: doubaoModelId },
      moonshot: { apiKey: moonshotApiKey, model: moonshotModelId || "moonshot-v1-8k" },
      zhipu: { apiKey: zhipuApiKey, model: zhipuModelId || "glm-4-flash" },
      groq: { apiKey: groqApiKey, model: groqModelId || "llama-3.3-70b-versatile" },
      xai: { apiKey: xaiApiKey, model: xaiModelId || "grok-2-latest" },
      siliconflow: { apiKey: siliconflowApiKey, model: siliconflowModelId || "deepseek-ai/DeepSeek-V3" },
      hunyuan: { apiKey: hunyuanApiKey, model: hunyuanModelId || "hunyuan-turbos-latest" },
    };
    return configMap[selectedModel] || null;
  }, [
    selectedModel,
    geminiApiKey, geminiModelId, deepseekApiKey, deepseekModelId,
    openaiApiKey, openaiModelId, openaiApiEndpoint, claudeApiKey, claudeModelId,
    qwenApiKey, qwenModelId, ernieApiKey, ernieModelId, mistralApiKey, mistralModelId,
    doubaoApiKey, doubaoModelId, moonshotApiKey, moonshotModelId,
    zhipuApiKey, zhipuModelId, groqApiKey, groqModelId,
    xaiApiKey, xaiModelId, siliconflowApiKey, siliconflowModelId,
    hunyuanApiKey, hunyuanModelId,
  ]);

  const isInitialAnalysis = !previousContent;

  const generateSnapshot = useCallback(async () => {
    if (!resumeId || !currentContent) return;

    setLoading(true);
    setError(null);
    setSummary(null);

    try {
      const aiConfig = getAIConfig();
      const hasAI = isConfigured() && aiConfig?.apiKey;

      const requestBody: Record<string, unknown> = {
        resumeId,
        previousContent: previousContent || "",
        currentContent,
      };

      // 如果有 AI 配置，传递给服务端
      if (hasAI) {
        requestBody.apiKey = aiConfig.apiKey;
        requestBody.model = aiConfig.model;
        requestBody.modelType = selectedModel;
        if (aiConfig.apiEndpoint) {
          requestBody.apiEndpoint = aiConfig.apiEndpoint;
        }
      }

      const response = await fetch("/api/resume/ai-snapshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate snapshot");
      }

      const data = await response.json();
      if (data.success && data.data) {
        setSummary(data.data);
        if (onSnapshotGenerated) {
          onSnapshotGenerated(data.data);
        }
        toast.success(t("createSuccess"));
      } else {
        throw new Error(data.error || "Unknown error");
      }
    } catch (err) {
      console.error("[AISnapshot] Error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate");
      toast.error(t("createFailed"));
    } finally {
      setLoading(false);
    }
  }, [resumeId, previousContent, currentContent, onSnapshotGenerated, getAIConfig, selectedModel, isConfigured, isInitialAnalysis, t]);

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case "added":
        return "text-green-600 bg-green-50 border-green-200";
      case "modified":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "deleted":
        return "text-red-600 bg-red-50 border-red-200";
      case "format":
        return "text-purple-600 bg-purple-50 border-purple-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case "added":
        return "+";
      case "modified":
        return "~";
      case "deleted":
        return "-";
      case "format":
        return "⬡";
      default:
        return "?";
    }
  };

  const hasAIConfig = isConfigured();

  // Headless 模式下通过全局事件打开 Dialog
  useEffect(() => {
    const handler = () => {
      setIsOpen(true);
      if (!summary) {
        generateSnapshot();
      }
    };
    document.addEventListener("open-ai-snapshot", handler);
    return () => document.removeEventListener("open-ai-snapshot", handler);
  }, [summary, generateSnapshot]);

  return (
    <>
      {!headless && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-8 w-8",
                  hasAIConfig ? "text-primary" : "text-muted-foreground",
                )}
                onClick={() => {
                  setIsOpen(true);
                  if (!summary) {
                    generateSnapshot();
                  }
                }}
              >
                <Sparkles className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {hasAIConfig ? t("title") : t("title") + "（本地模式）"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {t("title")}
              {isInitialAnalysis && (
                <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">
                  初次分析
                </Badge>
              )}
              {!hasAIConfig && (
                <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                  本地模式
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>

          {loading && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-sm text-muted-foreground">{t("creating")}</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-8 text-destructive">
              <AlertCircle className="h-8 w-8 mb-3" />
              <p className="text-sm">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={generateSnapshot}
              >
                重试
              </Button>
            </div>
          )}

          {summary && !loading && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-2">
                {/* 整体摘要 */}
                <div className="rounded-xl border bg-gradient-to-br from-primary/5 to-primary/10 p-4">
                  <p className="text-sm font-medium">{summary.summary}</p>
                </div>

                {/* 变更列表 */}
                {summary.changes && summary.changes.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">变更详情</h4>
                    <div className="space-y-2">
                      {summary.changes.map((change: ChangeDetail, i: number) => (
                        <div
                          key={i}
                          className={cn(
                            "rounded-lg border px-3 py-2 text-sm",
                            getChangeTypeColor(change.type),
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold">
                              {getChangeTypeIcon(change.type)}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {change.module}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs opacity-80 line-clamp-2">
                            {change.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 亮点 */}
                {summary.highlights && summary.highlights.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-500" />
                      重要亮点
                    </h4>
                    <div className="space-y-1">
                      {summary.highlights.map((h: string, i: number) => (
                        <p key={i} className="text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-1.5">
                          {h}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI 建议 */}
                {summary.aiSuggestions && summary.aiSuggestions.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                        <Lightbulb className="h-3.5 w-3.5 text-primary" />
                        优化建议
                      </h4>
                      <div className="space-y-1">
                        {summary.aiSuggestions.map((s: string, i: number) => (
                          <p key={i} className="text-sm text-primary/80 bg-primary/5 rounded-lg px-3 py-1.5">
                            {s}
                          </p>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
