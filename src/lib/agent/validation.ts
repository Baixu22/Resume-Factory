import { z } from "zod";

/**
 * AI 模型类型枚举
 */
export const AIModelTypeSchema = z.enum([
  "doubao", "deepseek", "openai", "gemini", "claude", "qwen", "ernie", "mistral",
  "moonshot", "zhipu", "groq", "xai", "siliconflow", "hunyuan",
]);

/**
 * AI 配置上下文 Schema（所有字段可选，路由自行校验必填项）
 */
export const AIConfigSchema = z.object({
  doubaoApiKey: z.string().optional(),
  doubaoModelId: z.string().optional(),
  deepseekApiKey: z.string().optional(),
  deepseekModelId: z.string().optional(),
  openaiApiKey: z.string().optional(),
  openaiModelId: z.string().optional(),
  openaiApiEndpoint: z.string().optional(),
  geminiApiKey: z.string().optional(),
  geminiModelId: z.string().optional(),
  claudeApiKey: z.string().optional(),
  claudeModelId: z.string().optional(),
  qwenApiKey: z.string().optional(),
  qwenModelId: z.string().optional(),
  ernieApiKey: z.string().optional(),
  ernieModelId: z.string().optional(),
  mistralApiKey: z.string().optional(),
  mistralModelId: z.string().optional(),
  moonshotApiKey: z.string().optional(),
  moonshotModelId: z.string().optional(),
  zhipuApiKey: z.string().optional(),
  zhipuModelId: z.string().optional(),
  groqApiKey: z.string().optional(),
  groqModelId: z.string().optional(),
  xaiApiKey: z.string().optional(),
  xaiModelId: z.string().optional(),
  siliconflowApiKey: z.string().optional(),
  siliconflowModelId: z.string().optional(),
  hunyuanApiKey: z.string().optional(),
  hunyuanModelId: z.string().optional(),
});

/**
 * JD Tailor 请求 Schema
 */
export const JDTailorBodySchema = z.object({
  jdText: z.string().min(10, "jdText 至少 10 个字符"),
  resumeId: z.string().min(1, "resumeId 不能为空"),
  resumeContent: z.string().min(2, "resumeContent 不能为空"),
  selectedModel: AIModelTypeSchema,
  aiConfig: AIConfigSchema,
});

/**
 * Copilot 请求 Schema
 */
export const CopilotBodySchema = z.object({
  content: z.string().min(1, "content 不能为空"),
  command: z.enum(["impact", "quantify", "star", "remove-ai", "ats", "custom"]).default("impact"),
  customInstructions: z.string().optional(),
  apiKey: z.string().min(1, "apiKey 不能为空"),
  model: z.string().min(1, "model 不能为空"),
  modelType: AIModelTypeSchema,
  apiEndpoint: z.string().optional(),
});

/**
 * Bullet Enhance 请求 Schema
 */
export const BulletEnhanceBodySchema = z.object({
  content: z.string().min(1, "content 不能为空"),
  mode: z.enum(["impact", "quantify", "star"]).default("impact"),
  industry: z.enum(["internet","finance","consulting","marketing","hardware","medical","education","general"]).default("general"),
  apiKey: z.string().min(1, "apiKey 不能为空"),
  model: z.string().min(1, "model 不能为空"),
  modelType: AIModelTypeSchema,
  apiEndpoint: z.string().optional(),
});

/**
 * Cover Letter 请求 Schema
 */
export const CoverLetterBodySchema = z.object({
  resumeContent: z.string().min(2, "resumeContent 不能为空"),
  targetRole: z.string().min(1, "targetRole 不能为空"),
  jdText: z.string().optional(),
  customInstructions: z.string().optional(),
  tone: z.enum(["formal", "confident", "enthusiastic"]).default("confident"),
  length: z.enum(["short", "standard", "detailed"]).default("standard"),
  apiKey: z.string().min(1, "apiKey 不能为空"),
  model: z.string().min(1, "model 不能为空"),
  modelType: AIModelTypeSchema,
  apiEndpoint: z.string().optional(),
});

/**
 * Diagnose 请求 Schema
 */
export const DiagnoseBodySchema = z.object({
  resumeContent: z.string().min(2, "resumeContent 不能为空"),
  selectedModel: AIModelTypeSchema,
  aiConfig: AIConfigSchema,
});

/**
 * Compare Versions 请求 Schema
 */
export const CompareVersionsBodySchema = z.object({
  versionA: z.string().min(1, "versionA 不能为空"),
  versionB: z.string().min(1, "versionB 不能为空"),
  context: z.string().optional(),
  selectedModel: AIModelTypeSchema,
  aiConfig: AIConfigSchema,
});

/**
 * 验证请求体，失败时返回标准错误 Response
 */
export function parseBody<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): { success: true; data: T } | { success: false; response: Response } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const issues = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  return {
    success: false,
    response: Response.json(
      { error: "Validation failed", details: issues },
      { status: 400 },
    ),
  };
}
