import type { AIValidationContext, AIModelType } from "@/config/ai";
import { callAIForJSON } from "@/lib/agent/callAI";
import {
  buildExtractJDRequirementsPrompt,
  buildMatchResumeToJDPrompt,
  buildTailorSectionsPrompt,
} from "@/lib/ai/prompts/jd-tailor";

export interface JDRequirements {
  hardSkills: string[];
  softSkills: string[];
  experience: string[];
  hidden: string[];
  keywords: string[];
  role: string;
  level: string;
  confidence: number;
}

export interface GapItem {
  type: "skill" | "experience" | "keyword";
  item: string;
  suggestion: string;
  resumeSection: string;
}

export interface MatchResult {
  matchScore: number;
  strengths: string[];
  gaps: GapItem[];
  hiddenMatches: string[];
  confidence: number;
}

export interface TailoredResult {
  changedSections: string[];
  changeSummary: string;
  confidence: number;
  about?: string;
  experience?: unknown[];
  projects?: unknown[];
  skills?: unknown[];
}

const SYSTEM_PROMPT =
  "你是一位世界顶级简历优化顾问，只返回严格 JSON 格式的数据，不包含任何 markdown 标记。";

export class JDTailorService {
  static async extractJDRequirements(
    jdText: string,
    selectedModel: AIModelType,
    aiConfig: AIValidationContext,
  ): Promise<JDRequirements> {
    const raw = await callAIForJSON({
      prompt: buildExtractJDRequirementsPrompt(jdText),
      systemPrompt: SYSTEM_PROMPT,
      aiConfig,
      selectedModel,
    });

    const parsed = JSON.parse(raw) as Partial<JDRequirements>;
    return {
      hardSkills: parsed.hardSkills ?? [],
      softSkills: parsed.softSkills ?? [],
      experience: parsed.experience ?? [],
      hidden: parsed.hidden ?? [],
      keywords: parsed.keywords ?? [],
      role: parsed.role ?? "",
      level: parsed.level ?? "",
      confidence: parsed.confidence ?? 0,
    };
  }

  static async matchResumeToJD(
    resumeContent: string,
    jdRequirements: JDRequirements,
    selectedModel: AIModelType,
    aiConfig: AIValidationContext,
  ): Promise<MatchResult> {
    const raw = await callAIForJSON({
      prompt: buildMatchResumeToJDPrompt(resumeContent, JSON.stringify(jdRequirements)),
      systemPrompt: SYSTEM_PROMPT,
      aiConfig,
      selectedModel,
    });

    const parsed = JSON.parse(raw) as Partial<MatchResult>;
    return {
      matchScore: typeof parsed.matchScore === "number" ? parsed.matchScore : 0,
      strengths: parsed.strengths ?? [],
      gaps: parsed.gaps ?? [],
      hiddenMatches: parsed.hiddenMatches ?? [],
      confidence: parsed.confidence ?? 0,
    };
  }

  static async tailorSections(
    resumeContent: string,
    matchResult: MatchResult,
    jdRequirements: JDRequirements,
    selectedModel: AIModelType,
    aiConfig: AIValidationContext,
  ): Promise<TailoredResult> {
    const raw = await callAIForJSON({
      prompt: buildTailorSectionsPrompt(
        resumeContent,
        JSON.stringify(matchResult),
        JSON.stringify(jdRequirements),
      ),
      systemPrompt: SYSTEM_PROMPT,
      aiConfig,
      selectedModel,
      temperature: 0.3,
    });

    return JSON.parse(raw) as TailoredResult;
  }
}
