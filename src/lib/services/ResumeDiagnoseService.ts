import type { AIValidationContext, AIModelType } from "@/config/ai";
import { callAIForJSON } from "@/lib/agent/callAI";
import { buildDiagnoseResumePrompt } from "@/lib/ai/prompts/diagnose";

export type IssuePriority = "critical" | "high" | "medium";

export interface DiagnoseIssue {
  priority: IssuePriority;
  title: string;
  detail: string;
  suggestion: string;
}

export interface DiagnoseDimension {
  name: string;
  key: string;
  score: number;
  issues: DiagnoseIssue[];
}

export interface DiagnoseReport {
  overallScore: number;
  dimensions: DiagnoseDimension[];
  topPriorities: string[];
  confidence: number;
}

const SYSTEM_PROMPT =
  "你是世界顶级简历评审专家，只返回严格 JSON 格式的数据，不包含任何 markdown 标记。";

export class ResumeDiagnoseService {
  static async diagnose(
    resumeContent: string,
    selectedModel: AIModelType,
    aiConfig: AIValidationContext,
  ): Promise<DiagnoseReport> {
    const raw = await callAIForJSON({
      prompt: buildDiagnoseResumePrompt(resumeContent),
      systemPrompt: SYSTEM_PROMPT,
      aiConfig,
      selectedModel,
      temperature: 0.2,
    });

    const parsed = JSON.parse(raw) as Partial<DiagnoseReport>;
    return {
      overallScore: typeof parsed.overallScore === "number" ? parsed.overallScore : 0,
      dimensions: parsed.dimensions ?? [],
      topPriorities: parsed.topPriorities ?? [],
      confidence: parsed.confidence ?? 0,
    };
  }
}
