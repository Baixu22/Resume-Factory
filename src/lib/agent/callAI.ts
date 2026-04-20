import type { AIValidationContext, AIModelType } from "@/config/ai";
import { AI_MODEL_CONFIGS } from "@/config/ai";

export interface AICallParams {
  prompt: string;
  systemPrompt: string;
  aiConfig: AIValidationContext;
  selectedModel: AIModelType;
  temperature?: number;
}

/**
 * 统一 AI 调用入口，返回 AI 的原始文本输出（期望为 JSON 字符串）。
 * 支持 Gemini 和所有 OpenAI 兼容 API。
 */
export async function callAIForJSON(params: AICallParams): Promise<string> {
  const { prompt, systemPrompt, aiConfig, selectedModel, temperature = 0.2 } = params;

  if (selectedModel === "gemini") {
    return callGemini(prompt, systemPrompt, aiConfig, temperature);
  }
  return callOpenAICompatible(prompt, systemPrompt, aiConfig, selectedModel, temperature);
}

async function callGemini(
  prompt: string,
  systemPrompt: string,
  aiConfig: AIValidationContext,
  temperature: number,
): Promise<string> {
  const { getGeminiModelInstance } = await import("@/lib/server/gemini");
  const apiKey = aiConfig.geminiApiKey;
  const model = aiConfig.geminiModelId || "gemini-flash-latest";

  if (!apiKey) throw new Error("Gemini API key not configured");

  const modelInstance = getGeminiModelInstance({
    apiKey,
    model,
    systemInstruction: systemPrompt,
    generationConfig: { temperature, responseMimeType: "application/json" },
  });

  const result = await modelInstance.generateContent(prompt);
  const text = result.response.text();
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

async function callOpenAICompatible(
  prompt: string,
  systemPrompt: string,
  aiConfig: AIValidationContext,
  selectedModel: AIModelType,
  temperature: number,
): Promise<string> {
  const modelConfig = AI_MODEL_CONFIGS[selectedModel];
  if (!modelConfig) throw new Error(`Unknown model type: ${selectedModel}`);

  const apiKey = resolveApiKey(aiConfig, selectedModel);
  if (!apiKey) throw new Error(`API key not configured for ${selectedModel}`);

  const modelId = resolveModelId(aiConfig, selectedModel);
  const apiEndpoint = selectedModel === "openai" ? aiConfig.openaiApiEndpoint : undefined;

  const response = await fetch(modelConfig.url(apiEndpoint), {
    method: "POST",
    headers: modelConfig.headers(apiKey),
    body: JSON.stringify({
      model: modelConfig.requiresModelId ? modelId : modelConfig.defaultModel,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(`AI API ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const content: string | undefined = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty AI response");
  return content;
}

const API_KEY_MAP: Partial<Record<AIModelType, keyof AIValidationContext>> = {
  doubao: "doubaoApiKey",
  deepseek: "deepseekApiKey",
  openai: "openaiApiKey",
  gemini: "geminiApiKey",
  claude: "claudeApiKey",
  qwen: "qwenApiKey",
  ernie: "ernieApiKey",
  mistral: "mistralApiKey",
  moonshot: "moonshotApiKey",
  zhipu: "zhipuApiKey",
  groq: "groqApiKey",
  xai: "xaiApiKey",
  siliconflow: "siliconflowApiKey",
  hunyuan: "hunyuanApiKey",
};

const MODEL_ID_MAP: Partial<Record<AIModelType, keyof AIValidationContext>> = {
  doubao: "doubaoModelId",
  deepseek: "deepseekModelId",
  openai: "openaiModelId",
  gemini: "geminiModelId",
  claude: "claudeModelId",
  qwen: "qwenModelId",
  ernie: "ernieModelId",
  mistral: "mistralModelId",
  moonshot: "moonshotModelId",
  zhipu: "zhipuModelId",
  groq: "groqModelId",
  xai: "xaiModelId",
  siliconflow: "siliconflowModelId",
  hunyuan: "hunyuanModelId",
};

function resolveApiKey(aiConfig: AIValidationContext, model: AIModelType): string | undefined {
  const key = API_KEY_MAP[model];
  return key ? (aiConfig[key] as string | undefined) : undefined;
}

function resolveModelId(aiConfig: AIValidationContext, model: AIModelType): string | undefined {
  const key = MODEL_ID_MAP[model];
  return key ? (aiConfig[key] as string | undefined) : undefined;
}
