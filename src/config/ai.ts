export type AIModelType =
  | "doubao" | "deepseek" | "openai" | "gemini" | "claude"
  | "qwen" | "ernie" | "mistral"
  | "moonshot" | "zhipu" | "groq" | "xai" | "siliconflow" | "hunyuan";

export interface AIValidationContext {
  doubaoApiKey?: string;
  doubaoModelId?: string;
  deepseekApiKey?: string;
  deepseekModelId?: string;
  openaiApiKey?: string;
  openaiModelId?: string;
  openaiApiEndpoint?: string;
  geminiApiKey?: string;
  geminiModelId?: string;
  claudeApiKey?: string;
  claudeModelId?: string;
  qwenApiKey?: string;
  qwenModelId?: string;
  ernieApiKey?: string;
  ernieModelId?: string;
  mistralApiKey?: string;
  mistralModelId?: string;
  moonshotApiKey?: string;
  moonshotModelId?: string;
  zhipuApiKey?: string;
  zhipuModelId?: string;
  groqApiKey?: string;
  groqModelId?: string;
  xaiApiKey?: string;
  xaiModelId?: string;
  siliconflowApiKey?: string;
  siliconflowModelId?: string;
  hunyuanApiKey?: string;
  hunyuanModelId?: string;
}

export interface AIModelConfig {
  url: (endpoint?: string) => string;
  requiresModelId: boolean;
  defaultModel?: string;
  headers: (apiKey: string) => Record<string, string>;
  validate: (context: AIValidationContext) => boolean;
}

export const AI_MODEL_CONFIGS: Record<AIModelType, AIModelConfig> = {
  doubao: {
    url: () => "https://ark.cn-beijing.volces.com/api/v3/chat/completions",
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!(context.doubaoApiKey && context.doubaoModelId),
  },
  deepseek: {
    url: () => "https://api.deepseek.com/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "deepseek-chat",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.deepseekApiKey,
  },
  openai: {
    url: (endpoint?: string) => `${endpoint}/chat/completions`,
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!(context.openaiApiKey && context.openaiModelId && context.openaiApiEndpoint),
  },
  gemini: {
    url: () => "https://generativelanguage.googleapis.com/v1beta",
    requiresModelId: true,
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    }),
    validate: (context: AIValidationContext) => !!(context.geminiApiKey && context.geminiModelId),
  },
  claude: {
    url: () => "https://api.anthropic.com/v1/messages",
    requiresModelId: false,
    defaultModel: "claude-sonnet-4-20250514",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    }),
    validate: (context: AIValidationContext) => !!context.claudeApiKey,
  },
  qwen: {
    url: () => "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "qwen-turbo",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.qwenApiKey,
  },
  ernie: {
    url: () => "https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions",
    requiresModelId: false,
    defaultModel: "ernie-4.0-8k",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.ernieApiKey,
  },
  mistral: {
    url: () => "https://api.mistral.ai/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "mistral-large-latest",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.mistralApiKey,
  },
  moonshot: {
    url: () => "https://api.moonshot.cn/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "moonshot-v1-8k",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.moonshotApiKey,
  },
  zhipu: {
    url: () => "https://open.bigmodel.cn/api/paas/v4/chat/completions",
    requiresModelId: false,
    defaultModel: "glm-4-flash",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.zhipuApiKey,
  },
  groq: {
    url: () => "https://api.groq.com/openai/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "llama-3.3-70b-versatile",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.groqApiKey,
  },
  xai: {
    url: () => "https://api.x.ai/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "grok-2-latest",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.xaiApiKey,
  },
  siliconflow: {
    url: () => "https://api.siliconflow.cn/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "deepseek-ai/DeepSeek-V3",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.siliconflowApiKey,
  },
  hunyuan: {
    url: () => "https://api.hunyuan.cloud.tencent.com/v1/chat/completions",
    requiresModelId: false,
    defaultModel: "hunyuan-turbos-latest",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
    validate: (context: AIValidationContext) => !!context.hunyuanApiKey,
  },
};
