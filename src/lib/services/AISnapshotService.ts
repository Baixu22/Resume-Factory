/**
 * AI 快照摘要服务
 *
 * 负责生成简历版本变更的 AI 摘要。
 * 两种模式：
 * 1. AI 模式：调用 Gemini 等大模型生成语义级摘要
 * 2. 本地模式：使用 diff-match-patch 生成基础摘要（无 AI 配置时的降级方案）
 */

import DiffMatchPatch from "diff-match-patch";
import type { ChangeSummary, ChangeDetail } from "../database/shared/types";
import { buildSnapshotSummaryPrompt } from "../ai/prompts";

export class AISnapshotService {
  /**
   * 生成版本变更摘要（本地降级模式）
   *
   * 当没有 AI 配置时使用，基于 diff-match-patch 生成基础摘要。
   */
  static generateSnapshotSummary(
    previousContent: string,
    currentContent: string,
    resumeId?: string,
  ): ChangeSummary {
    // 1. 使用 diff-match-patch 计算基础差异
    const dmp = new DiffMatchPatch();
    const diffs = dmp.diff_main(previousContent, currentContent);
    dmp.diff_cleanupSemantic(diffs);

    // 2. 解析内容结构（尝试 JSON）
    let previousJson: any = null;
    let currentJson: any = null;
    try {
      previousJson = JSON.parse(previousContent);
      currentJson = JSON.parse(currentContent);
    } catch {
      // 非 JSON 内容，使用纯文本 diff
    }

    // 3. 提取各模块内容变化
    const changes = previousJson && currentJson
      ? this.extractModuleChanges(previousJson, currentJson)
      : this.extractTextChanges(diffs);

    // 4. 生成摘要
    const summary = this.generateSummary(changes, diffs);

    return {
      version: 0, // 由调用方设置
      summary,
      changes,
      highlights: this.extractHighlights(changes),
      aiSuggestions: this.generateSuggestions(changes),
    };
  }

  /**
   * 通过 AI 生成版本变更摘要（服务端调用）
   *
   * 使用 Gemini 或其他 AI 模型生成语义级摘要。
   * 如果 AI 调用失败，自动降级到本地模式。
   */
  static async generateAISnapshotSummary(
    previousContent: string,
    currentContent: string,
    apiKey: string,
    model: string,
    modelType: string,
    apiEndpoint?: string,
  ): Promise<ChangeSummary> {
    // 先用本地方式计算基础变更，作为 AI 的输入
    const localSummary = this.generateSnapshotSummary(
      previousContent,
      currentContent,
    );

    // 如果没有实际变更，直接返回本地结果
    if (localSummary.changes.length === 0 && localSummary.summary === "无变更") {
      return localSummary;
    }

    try {
      // 构造 AI prompt，将本地变更结果作为输入
      const changesInput = JSON.stringify(
        localSummary.changes,
        null,
        2,
      );
      const prompt = buildSnapshotSummaryPrompt(changesInput);

      // 调用 AI API
      const aiResult = await this.callAI(prompt, apiKey, model, modelType, apiEndpoint);

      if (aiResult) {
        // 合并 AI 版本号
        return {
          ...aiResult,
          version: 0, // 由调用方设置
        };
      }

      // AI 返回为空，降级到本地
      return localSummary;
    } catch (error) {
      console.error("[AISnapshotService] AI generation failed, falling back to local:", error);
      return localSummary;
    }
  }

  /**
   * 调用 AI API 生成摘要
   */
  private static async callAI(
    prompt: string,
    apiKey: string,
    model: string,
    modelType: string,
    apiEndpoint?: string,
  ): Promise<ChangeSummary | null> {
    if (modelType === "gemini") {
      return this.callGemini(prompt, apiKey, model);
    }

    // 其他模型走 OpenAI 兼容 API
    return this.callOpenAICompatible(prompt, apiKey, model, modelType, apiEndpoint);
  }

  /**
   * 调用 Gemini API
   */
  private static async callGemini(
    prompt: string,
    apiKey: string,
    model: string,
  ): Promise<ChangeSummary | null> {
    const { getGeminiModelInstance } = await import("../server/gemini");
    const modelInstance = getGeminiModelInstance({
      apiKey,
      model: model || "gemini-flash-latest",
      systemInstruction: "你是一个专业的简历优化顾问，只返回 JSON 格式的数据。",
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    });

    const result = await modelInstance.generateContent(prompt);
    const text = result.response.text();

    if (!text) return null;

    try {
      const parsed = JSON.parse(text);
      // 验证必要字段
      if (parsed.summary !== undefined && Array.isArray(parsed.changes)) {
        return {
          version: 0,
          summary: parsed.summary || "无变更",
          changes: (parsed.changes || []).map((c: any) => ({
            type: c.type || "modified",
            module: c.module || "content",
            content: c.content || "",
          })),
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
          aiSuggestions: Array.isArray(parsed.aiSuggestions) ? parsed.aiSuggestions : [],
        };
      }
      return null;
    } catch {
      console.error("[AISnapshotService] Failed to parse Gemini response");
      return null;
    }
  }

  /**
   * 调用 OpenAI 兼容 API（DeepSeek、Claude、Qwen、Ernie、Mistral、Doubao 等）
   */
  private static async callOpenAICompatible(
    prompt: string,
    apiKey: string,
    model: string,
    modelType: string,
    apiEndpoint?: string,
  ): Promise<ChangeSummary | null> {
    const { AI_MODEL_CONFIGS } = await import("../../config/ai");
    const modelConfig = AI_MODEL_CONFIGS[modelType as import("../../config/ai").AIModelType];
    if (!modelConfig) return null;

    const response = await fetch(modelConfig.url(apiEndpoint), {
      method: "POST",
      headers: modelConfig.headers(apiKey),
      body: JSON.stringify({
        model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "你是一个专业的简历优化顾问，只返回 JSON 格式的数据。",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      console.error("[AISnapshotService] AI API returned:", response.status);
      return null;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    try {
      const parsed = JSON.parse(content);
      if (parsed.summary !== undefined && Array.isArray(parsed.changes)) {
        return {
          version: 0,
          summary: parsed.summary || "无变更",
          changes: (parsed.changes || []).map((c: any) => ({
            type: c.type || "modified",
            module: c.module || "content",
            content: c.content || "",
          })),
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
          aiSuggestions: Array.isArray(parsed.aiSuggestions) ? parsed.aiSuggestions : [],
        };
      }
      return null;
    } catch {
      console.error("[AISnapshotService] Failed to parse AI response");
      return null;
    }
  }

  /**
   * 提取模块级变化
   */
  private static extractModuleChanges(
    previous: any,
    current: any,
  ): ChangeDetail[] {
    const changes: ChangeDetail[] = [];
    const modules = [
      "experience",
      "education",
      "project",
      "skill",
      "about",
      "basic",
      "certificates",
      "custom",
    ];

    for (const module of modules) {
      const oldModule = this.extractModuleContent(previous, module);
      const newModule = this.extractModuleContent(current, module);

      if (oldModule !== newModule) {
        changes.push({
          type: oldModule && newModule ? "modified" : !oldModule ? "added" : "deleted",
          module,
          content: this.summarizeModuleChange(module, oldModule, newModule),
        });
      }
    }

    return changes;
  }

  /**
   * 从简历 JSON 提取模块内容
   */
  private static extractModuleContent(json: any, module: string): string {
    if (!json) return "";

    // 映射字段名
    const fieldMap: Record<string, string[]> = {
      basic: ["basicInfo", "basic"],
      experience: ["workExperienceList", "experience"],
      education: ["educationList", "education"],
      project: ["projectList", "projects"],
      skill: ["skillContent", "skills"],
      about: ["selfEvaluationContent", "about"],
      certificates: ["certificates"],
      custom: ["customData"],
    };

    const fields = fieldMap[module] || [module];
    for (const field of fields) {
      if (json[field] !== undefined) {
        return JSON.stringify(json[field]);
      }
      // 处理 Tiptap 文档格式
      if (json.content && Array.isArray(json.content)) {
        for (const node of json.content) {
          if (
            node.type === "heading" &&
            node.content?.[0]?.text?.toLowerCase().includes(module)
          ) {
            return JSON.stringify(node);
          }
        }
      }
    }
    return "";
  }

  /**
   * 生成模块变更的简要描述
   */
  private static summarizeModuleChange(
    module: string,
    oldContent: string,
    newContent: string,
  ): string {
    const moduleNames: Record<string, string> = {
      basic: "基本信息",
      experience: "工作经历",
      education: "教育背景",
      project: "项目经历",
      skill: "专业技能",
      about: "自我评价",
      certificates: "证书",
      custom: "自定义模块",
    };

    const name = moduleNames[module] || module;

    if (!oldContent && newContent) {
      return `新增${name}内容`;
    }
    if (oldContent && !newContent) {
      return `删除了${name}`;
    }
    return `${name}有更新`;
  }

  /**
   * 提取文本级变化
   */
  private static extractTextChanges(diffs: [number, string][]): ChangeDetail[] {
    const changes: ChangeDetail[] = [];

    for (const [op, text] of diffs) {
      if (op === 1) {
        changes.push({ type: "added", module: "content", content: text.slice(0, 50) });
      } else if (op === -1) {
        changes.push({
          type: "deleted",
          module: "content",
          content: text.slice(0, 50),
        });
      }
    }

    return changes.length > 0 ? changes : [];
  }

  /**
   * 生成整体摘要
   */
  private static generateSummary(
    changes: ChangeDetail[],
    diffs: [number, string][],
  ): string {
    if (changes.length === 0) return "无变更";

    const added = changes.filter((c) => c.type === "added").length;
    const modified = changes.filter((c) => c.type === "modified").length;
    const deleted = changes.filter((c) => c.type === "deleted").length;

    const parts: string[] = [];
    if (added > 0) parts.push(`新增 ${added} 项`);
    if (modified > 0) parts.push(`修改 ${modified} 项`);
    if (deleted > 0) parts.push(`删除 ${deleted} 项`);

    return parts.length > 0 ? parts.join("，") : "格式调整";
  }

  /**
   * 提取重要变更亮点
   */
  private static extractHighlights(changes: ChangeDetail[]): string[] {
    const highlights: string[] = [];

    for (const change of changes) {
      if (change.type === "added" && change.content.length > 10) {
        highlights.push(`新增${change.module}内容: ${change.content.slice(0, 30)}`);
      }
      if (change.type === "modified" && change.module === "experience") {
        highlights.push(`工作经历有更新: ${change.content.slice(0, 30)}`);
      }
    }

    return highlights.slice(0, 3);
  }

  /**
   * 生成优化建议
   */
  private static generateSuggestions(changes: ChangeDetail[]): string[] {
    const suggestions: string[] = [];

    const hasExperience = changes.some(
      (c) => c.module === "experience" && c.type === "modified",
    );
    if (hasExperience) {
      suggestions.push("建议补充工作中的量化成果，提升简历专业度");
    }

    const hasSkill = changes.some(
      (c) => c.module === "skill" && c.type === "added",
    );
    if (hasSkill) {
      suggestions.push("新增技能建议按熟练度排序，突出核心竞争力");
    }

    return suggestions.slice(0, 2);
  }
}
