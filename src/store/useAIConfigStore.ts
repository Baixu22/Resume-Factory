import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AI_MODEL_CONFIGS, AIModelType, AIValidationContext } from "@/config/ai";

interface AIConfigState {
  selectedModel: AIModelType;
  doubaoApiKey: string;
  doubaoModelId: string;
  deepseekApiKey: string;
  deepseekModelId: string;
  openaiApiKey: string;
  openaiModelId: string;
  openaiApiEndpoint: string;
  geminiApiKey: string;
  geminiModelId: string;
  claudeApiKey: string;
  claudeModelId: string;
  qwenApiKey: string;
  qwenModelId: string;
  ernieApiKey: string;
  ernieModelId: string;
  mistralApiKey: string;
  mistralModelId: string;
  moonshotApiKey: string;
  moonshotModelId: string;
  zhipuApiKey: string;
  zhipuModelId: string;
  groqApiKey: string;
  groqModelId: string;
  xaiApiKey: string;
  xaiModelId: string;
  siliconflowApiKey: string;
  siliconflowModelId: string;
  hunyuanApiKey: string;
  hunyuanModelId: string;
  setSelectedModel: (model: AIModelType) => void;
  setDoubaoApiKey: (apiKey: string) => void;
  setDoubaoModelId: (modelId: string) => void;
  setDeepseekApiKey: (apiKey: string) => void;
  setDeepseekModelId: (modelId: string) => void;
  setOpenaiApiKey: (apiKey: string) => void;
  setOpenaiModelId: (modelId: string) => void;
  setOpenaiApiEndpoint: (endpoint: string) => void;
  setGeminiApiKey: (apiKey: string) => void;
  setGeminiModelId: (modelId: string) => void;
  setClaudeApiKey: (apiKey: string) => void;
  setClaudeModelId: (modelId: string) => void;
  setQwenApiKey: (apiKey: string) => void;
  setQwenModelId: (modelId: string) => void;
  setErnieApiKey: (apiKey: string) => void;
  setErnieModelId: (modelId: string) => void;
  setMistralApiKey: (apiKey: string) => void;
  setMistralModelId: (modelId: string) => void;
  setMoonshotApiKey: (apiKey: string) => void;
  setMoonshotModelId: (modelId: string) => void;
  setZhipuApiKey: (apiKey: string) => void;
  setZhipuModelId: (modelId: string) => void;
  setGroqApiKey: (apiKey: string) => void;
  setGroqModelId: (modelId: string) => void;
  setXaiApiKey: (apiKey: string) => void;
  setXaiModelId: (modelId: string) => void;
  setSiliconflowApiKey: (apiKey: string) => void;
  setSiliconflowModelId: (modelId: string) => void;
  setHunyuanApiKey: (apiKey: string) => void;
  setHunyuanModelId: (modelId: string) => void;
  isConfigured: () => boolean;
  getAIContext: () => AIValidationContext;
  getActiveApiKey: () => string;
  getActiveModelId: () => string;
  getActiveEndpoint: () => string | undefined;
}

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set, get) => ({
      selectedModel: "doubao",
      doubaoApiKey: "",
      doubaoModelId: "",
      deepseekApiKey: "",
      deepseekModelId: "",
      openaiApiKey: "",
      openaiModelId: "",
      openaiApiEndpoint: "",
      geminiApiKey: "",
      geminiModelId: "gemini-flash-latest",
      claudeApiKey: "",
      claudeModelId: "claude-sonnet-4-20250514",
      qwenApiKey: "",
      qwenModelId: "qwen-turbo",
      ernieApiKey: "",
      ernieModelId: "ernie-4.0-8k",
      mistralApiKey: "",
      mistralModelId: "mistral-large-latest",
      moonshotApiKey: "",
      moonshotModelId: "moonshot-v1-8k",
      zhipuApiKey: "",
      zhipuModelId: "glm-4-flash",
      groqApiKey: "",
      groqModelId: "llama-3.3-70b-versatile",
      xaiApiKey: "",
      xaiModelId: "grok-2-latest",
      siliconflowApiKey: "",
      siliconflowModelId: "deepseek-ai/DeepSeek-V3",
      hunyuanApiKey: "",
      hunyuanModelId: "hunyuan-turbos-latest",
      setSelectedModel: (model: AIModelType) => set({ selectedModel: model }),
      setDoubaoApiKey: (apiKey: string) => set({ doubaoApiKey: apiKey }),
      setDoubaoModelId: (modelId: string) => set({ doubaoModelId: modelId }),
      setDeepseekApiKey: (apiKey: string) => set({ deepseekApiKey: apiKey }),
      setDeepseekModelId: (modelId: string) => set({ deepseekModelId: modelId }),
      setOpenaiApiKey: (apiKey: string) => set({ openaiApiKey: apiKey }),
      setOpenaiModelId: (modelId: string) => set({ openaiModelId: modelId }),
      setOpenaiApiEndpoint: (endpoint: string) => set({ openaiApiEndpoint: endpoint }),
      setGeminiApiKey: (apiKey: string) => set({ geminiApiKey: apiKey }),
      setGeminiModelId: (modelId: string) => set({ geminiModelId: modelId }),
      setClaudeApiKey: (apiKey: string) => set({ claudeApiKey: apiKey }),
      setClaudeModelId: (modelId: string) => set({ claudeModelId: modelId }),
      setQwenApiKey: (apiKey: string) => set({ qwenApiKey: apiKey }),
      setQwenModelId: (modelId: string) => set({ qwenModelId: modelId }),
      setErnieApiKey: (apiKey: string) => set({ ernieApiKey: apiKey }),
      setErnieModelId: (modelId: string) => set({ ernieModelId: modelId }),
      setMistralApiKey: (apiKey: string) => set({ mistralApiKey: apiKey }),
      setMistralModelId: (modelId: string) => set({ mistralModelId: modelId }),
      setMoonshotApiKey: (apiKey: string) => set({ moonshotApiKey: apiKey }),
      setMoonshotModelId: (modelId: string) => set({ moonshotModelId: modelId }),
      setZhipuApiKey: (apiKey: string) => set({ zhipuApiKey: apiKey }),
      setZhipuModelId: (modelId: string) => set({ zhipuModelId: modelId }),
      setGroqApiKey: (apiKey: string) => set({ groqApiKey: apiKey }),
      setGroqModelId: (modelId: string) => set({ groqModelId: modelId }),
      setXaiApiKey: (apiKey: string) => set({ xaiApiKey: apiKey }),
      setXaiModelId: (modelId: string) => set({ xaiModelId: modelId }),
      setSiliconflowApiKey: (apiKey: string) => set({ siliconflowApiKey: apiKey }),
      setSiliconflowModelId: (modelId: string) => set({ siliconflowModelId: modelId }),
      setHunyuanApiKey: (apiKey: string) => set({ hunyuanApiKey: apiKey }),
      setHunyuanModelId: (modelId: string) => set({ hunyuanModelId: modelId }),
      isConfigured: () => {
        const state = get();
        const config = AI_MODEL_CONFIGS[state.selectedModel];
        return config.validate(state);
      },
      getActiveApiKey: (): string => {
        const s = get();
        const keyMap: Partial<Record<AIModelType, string>> = {
          doubao: s.doubaoApiKey, deepseek: s.deepseekApiKey, openai: s.openaiApiKey,
          gemini: s.geminiApiKey, claude: s.claudeApiKey, qwen: s.qwenApiKey,
          ernie: s.ernieApiKey, mistral: s.mistralApiKey, moonshot: s.moonshotApiKey,
          zhipu: s.zhipuApiKey, groq: s.groqApiKey, xai: s.xaiApiKey,
          siliconflow: s.siliconflowApiKey, hunyuan: s.hunyuanApiKey,
        };
        return keyMap[s.selectedModel] ?? "";
      },
      getActiveModelId: (): string => {
        const s = get();
        const modelMap: Partial<Record<AIModelType, string>> = {
          doubao: s.doubaoModelId, deepseek: s.deepseekModelId, openai: s.openaiModelId,
          gemini: s.geminiModelId, claude: s.claudeModelId, qwen: s.qwenModelId,
          ernie: s.ernieModelId, mistral: s.mistralModelId, moonshot: s.moonshotModelId,
          zhipu: s.zhipuModelId, groq: s.groqModelId, xai: s.xaiModelId,
          siliconflow: s.siliconflowModelId, hunyuan: s.hunyuanModelId,
        };
        return modelMap[s.selectedModel] ?? "";
      },
      getActiveEndpoint: (): string | undefined => {
        const s = get();
        return s.selectedModel === "openai" ? s.openaiApiEndpoint : undefined;
      },
      getAIContext: (): AIValidationContext => {
        const s = get();
        return {
          doubaoApiKey: s.doubaoApiKey, doubaoModelId: s.doubaoModelId,
          deepseekApiKey: s.deepseekApiKey, deepseekModelId: s.deepseekModelId,
          openaiApiKey: s.openaiApiKey, openaiModelId: s.openaiModelId, openaiApiEndpoint: s.openaiApiEndpoint,
          geminiApiKey: s.geminiApiKey, geminiModelId: s.geminiModelId,
          claudeApiKey: s.claudeApiKey, claudeModelId: s.claudeModelId,
          qwenApiKey: s.qwenApiKey, qwenModelId: s.qwenModelId,
          ernieApiKey: s.ernieApiKey, ernieModelId: s.ernieModelId,
          mistralApiKey: s.mistralApiKey, mistralModelId: s.mistralModelId,
          moonshotApiKey: s.moonshotApiKey, moonshotModelId: s.moonshotModelId,
          zhipuApiKey: s.zhipuApiKey, zhipuModelId: s.zhipuModelId,
          groqApiKey: s.groqApiKey, groqModelId: s.groqModelId,
          xaiApiKey: s.xaiApiKey, xaiModelId: s.xaiModelId,
          siliconflowApiKey: s.siliconflowApiKey, siliconflowModelId: s.siliconflowModelId,
          hunyuanApiKey: s.hunyuanApiKey, hunyuanModelId: s.hunyuanModelId,
        };
      }
    }),
    {
      name: "ai-config-storage"
    }
  )
);
