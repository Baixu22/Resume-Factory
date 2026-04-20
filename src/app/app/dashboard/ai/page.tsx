"use client";

import { useState } from "react";
import { motion, AnimatePresence, type Variants } from "motion/react";
import { ExternalLink, Sparkles, Eye, EyeOff } from "lucide-react";
import { useTranslations } from "@/i18n/compat/client";
import { useRouter } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DeepSeekLogo from "@/components/ai/icon/IconDeepseek";
import IconDoubao from "@/components/ai/icon/IconDoubao";
import IconOpenAi from "@/components/ai/icon/IconOpenAi";
import ClaudeLogo from "@/components/ai/icon/IconClaude";
import QwenLogo from "@/components/ai/icon/IconQwen";
import ErnieLogo from "@/components/ai/icon/IconErnie";
import MistralLogo from "@/components/ai/icon/IconMistral";
import IconMoonshot from "@/components/ai/icon/IconMoonshot";
import IconZhipu from "@/components/ai/icon/IconZhipu";
import IconGroq from "@/components/ai/icon/IconGroq";
import IconXAI from "@/components/ai/icon/IconXAI";
import IconSiliconFlow from "@/components/ai/icon/IconSiliconFlow";
import IconHunyuan from "@/components/ai/icon/IconHunyuan";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { cn } from "@/lib/utils";

/* ─── Easing ─── */
const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ─── Stagger variants ─── */
const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.975 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 16 },
  },
};

/* ─── API key input with visibility toggle ─── */
const SecretInput = ({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  className?: string;
}) => {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input
        value={value}
        onChange={onChange}
        type={shown ? "text" : "password"}
        placeholder={placeholder}
        className={cn("pr-9", className)}
      />
      <motion.button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground/80 transition-colors"
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
        tabIndex={-1}
        aria-label={shown ? "Hide key" : "Show key"}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={shown ? "eye-off" : "eye"}
            initial={{ opacity: 0, scale: 0.55, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.55, rotate: 15 }}
            transition={{ duration: 0.14, ease: easeOutExpo }}
            className="flex"
          >
            {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

/* ─── Field label with optional external link ─── */
const FieldLabel = ({
  label,
  link,
  linkText,
}: {
  label: string;
  link?: string;
  linkText?: string;
}) => (
  <div className="flex items-center justify-between mb-1.5">
    <Label className="text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground/60">
      {label}
    </Label>
    {link && linkText && (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-0.5 text-[0.6875rem] text-primary/70 hover:text-primary transition-colors duration-150 group"
      >
        <span className="group-hover:underline">{linkText}</span>
        <ExternalLink className="h-2.5 w-2.5" />
      </a>
    )}
  </div>
);

const AISettingsPage = () => {
  const router = useRouter();
  const {
    doubaoApiKey,
    doubaoModelId,
    deepseekApiKey,
    openaiApiKey,
    openaiModelId,
    openaiApiEndpoint,
    geminiApiKey,
    geminiModelId,
    claudeApiKey,
    claudeModelId,
    qwenApiKey,
    qwenModelId,
    ernieApiKey,
    ernieModelId,
    mistralApiKey,
    mistralModelId,
    moonshotApiKey,
    moonshotModelId,
    zhipuApiKey,
    zhipuModelId,
    groqApiKey,
    groqModelId,
    xaiApiKey,
    xaiModelId,
    siliconflowApiKey,
    siliconflowModelId,
    hunyuanApiKey,
    hunyuanModelId,
    setDoubaoApiKey,
    setDoubaoModelId,
    setDeepseekApiKey,
    setOpenaiApiKey,
    setOpenaiModelId,
    setOpenaiApiEndpoint,
    setGeminiApiKey,
    setGeminiModelId,
    setClaudeApiKey,
    setClaudeModelId,
    setQwenApiKey,
    setQwenModelId,
    setErnieApiKey,
    setErnieModelId,
    setMistralApiKey,
    setMistralModelId,
    setMoonshotApiKey,
    setMoonshotModelId,
    setZhipuApiKey,
    setZhipuModelId,
    setGroqApiKey,
    setGroqModelId,
    setXaiApiKey,
    setXaiModelId,
    setSiliconflowApiKey,
    setSiliconflowModelId,
    setHunyuanApiKey,
    setHunyuanModelId,
    selectedModel,
    setSelectedModel,
  } = useAIConfigStore();

  const t = useTranslations();

  const API_KEY_SETTERS: Record<string, (v: string) => void> = {
    doubao: setDoubaoApiKey, deepseek: setDeepseekApiKey, openai: setOpenaiApiKey,
    gemini: setGeminiApiKey, claude: setClaudeApiKey, qwen: setQwenApiKey,
    ernie: setErnieApiKey, mistral: setMistralApiKey,
    moonshot: setMoonshotApiKey, zhipu: setZhipuApiKey, groq: setGroqApiKey,
    xai: setXaiApiKey, siliconflow: setSiliconflowApiKey, hunyuan: setHunyuanApiKey,
  };
  const MODEL_ID_SETTERS: Record<string, (v: string) => void> = {
    doubao: setDoubaoModelId, openai: setOpenaiModelId, gemini: setGeminiModelId,
    claude: setClaudeModelId, qwen: setQwenModelId, ernie: setErnieModelId,
    mistral: setMistralModelId, moonshot: setMoonshotModelId, zhipu: setZhipuModelId,
    groq: setGroqModelId, xai: setXaiModelId, siliconflow: setSiliconflowModelId,
    hunyuan: setHunyuanModelId,
  };

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    API_KEY_SETTERS[type]?.(e.target.value);
  };
  const handleModelIdChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    MODEL_ID_SETTERS[type]?.(e.target.value);
  };

  const apiKeyValues: Record<string, string> = {
    doubao: doubaoApiKey, deepseek: deepseekApiKey, openai: openaiApiKey,
    gemini: geminiApiKey, claude: claudeApiKey, qwen: qwenApiKey,
    ernie: ernieApiKey, mistral: mistralApiKey,
    moonshot: moonshotApiKey, zhipu: zhipuApiKey, groq: groqApiKey,
    xai: xaiApiKey, siliconflow: siliconflowApiKey, hunyuan: hunyuanApiKey,
  };
  const modelIdValues: Record<string, string> = {
    doubao: doubaoModelId, openai: openaiModelId, gemini: geminiModelId,
    claude: claudeModelId, qwen: qwenModelId, ernie: ernieModelId,
    mistral: mistralModelId, moonshot: moonshotModelId, zhipu: zhipuModelId,
    groq: groqModelId, xai: xaiModelId, siliconflow: siliconflowModelId,
    hunyuan: hunyuanModelId,
  };

  const models = [
    {
      id: "deepseek",
      name: t("dashboard.settings.ai.deepseek.title"),
      description: t("dashboard.settings.ai.deepseek.description"),
      icon: DeepSeekLogo,
      link: "https://platform.deepseek.com",
      color: "#6366F1",
      isConfigured: !!deepseekApiKey,
    },
    {
      id: "doubao",
      name: t("dashboard.settings.ai.doubao.title"),
      description: t("dashboard.settings.ai.doubao.description"),
      icon: IconDoubao,
      link: "https://console.volcengine.com/ark",
      color: "#3B82F6",
      isConfigured: !!(doubaoApiKey && doubaoModelId),
    },
    {
      id: "openai",
      name: t("dashboard.settings.ai.openai.title"),
      description: t("dashboard.settings.ai.openai.description"),
      icon: IconOpenAi,
      link: "https://platform.openai.com/api-keys",
      color: "#10B981",
      isConfigured: !!(openaiApiKey && openaiModelId && openaiApiEndpoint),
    },
    {
      id: "gemini",
      name: t("dashboard.settings.ai.gemini.title"),
      description: t("dashboard.settings.ai.gemini.description"),
      icon: Sparkles,
      link: "https://aistudio.google.com/app/apikey",
      color: "#F59E0B",
      isConfigured: !!(geminiApiKey && geminiModelId),
    },
    {
      id: "claude",
      name: t("dashboard.settings.ai.claude.title"),
      description: t("dashboard.settings.ai.claude.description"),
      icon: ClaudeLogo,
      link: "https://console.anthropic.com/",
      color: "#F97316",
      isConfigured: !!claudeApiKey,
    },
    {
      id: "qwen",
      name: t("dashboard.settings.ai.qwen.title"),
      description: t("dashboard.settings.ai.qwen.description"),
      icon: QwenLogo,
      link: "https://dashscope.console.aliyun.com/",
      color: "#8B5CF6",
      isConfigured: !!qwenApiKey,
    },
    {
      id: "ernie",
      name: t("dashboard.settings.ai.ernie.title"),
      description: t("dashboard.settings.ai.ernie.description"),
      icon: ErnieLogo,
      link: "https://console.bce.baidu.com/qianfan/",
      color: "#0EA5E9",
      isConfigured: !!ernieApiKey,
    },
    {
      id: "mistral",
      name: t("dashboard.settings.ai.mistral.title"),
      description: t("dashboard.settings.ai.mistral.description"),
      icon: MistralLogo,
      link: "https://console.mistral.ai/",
      color: "#EC4899",
      isConfigured: !!mistralApiKey,
    },
    {
      id: "moonshot",
      name: t("dashboard.settings.ai.moonshot.title"),
      description: t("dashboard.settings.ai.moonshot.description"),
      icon: IconMoonshot,
      link: "https://platform.moonshot.cn/console/api-keys",
      color: "#6366F1",
      isConfigured: !!moonshotApiKey,
    },
    {
      id: "zhipu",
      name: t("dashboard.settings.ai.zhipu.title"),
      description: t("dashboard.settings.ai.zhipu.description"),
      icon: IconZhipu,
      link: "https://open.bigmodel.cn/usercenter/apikeys",
      color: "#3B82F6",
      isConfigured: !!zhipuApiKey,
    },
    {
      id: "groq",
      name: t("dashboard.settings.ai.groq.title"),
      description: t("dashboard.settings.ai.groq.description"),
      icon: IconGroq,
      link: "https://console.groq.com/keys",
      color: "#F97316",
      isConfigured: !!groqApiKey,
    },
    {
      id: "xai",
      name: t("dashboard.settings.ai.xai.title"),
      description: t("dashboard.settings.ai.xai.description"),
      icon: IconXAI,
      link: "https://console.x.ai/",
      color: "#000000",
      isConfigured: !!xaiApiKey,
    },
    {
      id: "siliconflow",
      name: t("dashboard.settings.ai.siliconflow.title"),
      description: t("dashboard.settings.ai.siliconflow.description"),
      icon: IconSiliconFlow,
      link: "https://cloud.siliconflow.cn/account/ak",
      color: "#8B5CF6",
      isConfigured: !!siliconflowApiKey,
    },
    {
      id: "hunyuan",
      name: t("dashboard.settings.ai.hunyuan.title"),
      description: t("dashboard.settings.ai.hunyuan.description"),
      icon: IconHunyuan,
      link: "https://hunyuan.tencent.com/",
      color: "#0EA5E9",
      isConfigured: !!hunyuanApiKey,
    },
  ] as const;

  const getApiKey = (modelId: string): string => apiKeyValues[modelId] ?? "";
  const getModelId = (modelId: string): string => modelIdValues[modelId] ?? "";

  const activeModel = models.find((m) => m.id === selectedModel);

  const inputCls =
    "h-10 text-sm bg-background/80 border-border/55 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary/45 transition-all duration-150";

  return (
    <div className="min-h-screen">
      <div className="mx-auto py-8 px-5 sm:px-7 space-y-6">
        {(() => {
          const heroStats = [
            { label: t("dashboard.settings.ai.providerCount"), value: String(models.length), icon: Sparkles },
            { label: t("dashboard.settings.ai.currentProvider"), value: activeModel?.name ?? t("common.notConfigured"), icon: Eye },
            { label: t("dashboard.settings.ai.configuredCount"), value: String(models.filter((m) => m.isConfigured).length), icon: ExternalLink },
            { label: t("dashboard.settings.ai.currentStatus"), value: activeModel?.isConfigured ? t("common.configured") : t("common.notConfigured"), icon: Sparkles },
          ];

          return (
            <motion.header
              className="relative overflow-hidden rounded-[28px] border border-violet-200/70 bg-gradient-to-br from-violet-50/90 via-background to-background px-5 py-5 sm:px-6 sm:py-6 dark:border-violet-900/70 dark:from-violet-950/30 dark:via-background dark:to-background"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: easeOutExpo }}
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/80">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t("dashboard.settings.ai.subtitle")}</span>
                  </div>
                  <div className="max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    {t("dashboard.settings.ai.title")}
                  </div>
                  <div className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
                    {t("dashboard.settings.ai.heroDescription")}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Button type="button" className="h-10 rounded-xl px-4" onClick={() => activeModel && setSelectedModel(activeModel.id)}>
                      <Sparkles className="mr-2 h-4 w-4" />
                      {t("dashboard.settings.ai.currentProviderButton")}
                    </Button>
                    <Button type="button" variant="outline" className="h-10 rounded-xl px-4" onClick={() => router.push("/app/dashboard/settings")}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      {t("dashboard.settings.ai.generalSettings")}
                    </Button>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                  <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-sm font-medium text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">
                    <Sparkles className="h-4 w-4" />
                    <span>{activeModel?.name ?? t("dashboard.settings.ai.heroBadgeFallback")}</span>
                  </div>

                  <div className="grid w-full min-w-[280px] grid-cols-2 gap-3 sm:w-[340px]">
                    {heroStats.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-sm shadow-black/[0.02]">
                          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground/75">
                            <Icon className="h-3.5 w-3.5" />
                            <span>{item.label}</span>
                          </div>
                          <div className="mt-2 text-xl font-semibold tracking-tight text-foreground truncate">
                            {item.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.header>
          );
        })()}

        {/* ─── Provider Grid ─── */}
        <motion.div
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {models.map((model) => {
            const Icon = model.icon;
            const isSelected = selectedModel === model.id;
            const isConfigured = model.isConfigured;

            return (
              <motion.div
                key={model.id}
                variants={cardVariants}
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className={cn(
                  "relative rounded-[22px] border overflow-hidden transition-[box-shadow,border-color,transform] duration-200 bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--muted)/0.2)_100%)] backdrop-blur-sm",
                  isSelected
                    ? "border-primary/26 shadow-[0_0_0_1px_hsl(var(--primary)/0.10),0_22px_48px_-32px_rgba(15,23,42,0.26)] dark:shadow-[0_0_0_1px_hsl(var(--primary)/0.12),0_22px_48px_-32px_rgba(0,0,0,0.44)]"
                    : "border-border/55 hover:border-border/80 hover:shadow-[0_20px_42px_-34px_rgba(15,23,42,0.22)] dark:hover:shadow-[0_20px_42px_-34px_rgba(0,0,0,0.34)]"
                )}
              >
                {/* Brand accent bar */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      className="absolute left-0 top-0 bottom-0 w-[3px] z-10"
                      style={{ backgroundColor: model.color }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                      transition={{ type: "spring", stiffness: 280, damping: 20, restDelta: 0.001 }}
                    />
                  )}
                </AnimatePresence>

                <div className="p-5">
                  <div className="absolute inset-x-0 top-0 h-14 opacity-[0.05]" style={{ background: `linear-gradient(135deg, ${model.color}, transparent)` }} />
                  {/* Card header row */}
                  <div className="relative flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
                      <motion.div
                        className="flex h-10 w-10 items-center justify-center rounded-[13px] shrink-0 ring-1 ring-inset ring-black/5 dark:ring-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                        style={{ backgroundColor: `${model.color}20` }}
                        whileHover={{ scale: 1.08 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                      >
                        <Icon className="h-[18px] w-[18px]" style={{ color: model.color }} />
                      </motion.div>

                      <div className="min-w-0">
                        <div className="font-semibold text-[0.95rem] text-foreground leading-tight truncate tracking-tight">
                          {model.name}
                        </div>
                        <motion.span
                          layout
                          className={cn(
                            "text-[0.6875rem] font-medium px-2 py-0.5 rounded-full mt-1 inline-block border",
                            isConfigured
                              ? "bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-900/40"
                              : "bg-muted/55 text-muted-foreground dark:bg-muted/25 dark:text-muted-foreground border-border/55"
                          )}
                        >
                          {isConfigured ? t("common.configured") : t("common.notConfigured")}
                        </motion.span>
                      </div>
                    </div>

                    {/* Radio selector */}
                    <motion.button
                      type="button"
                      onClick={() => setSelectedModel(model.id)}
                      className={cn(
                        "flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 shrink-0 mt-1 transition-colors duration-150",
                        isSelected
                          ? "border-primary"
                          : "border-muted-foreground/30 hover:border-primary/55"
                      )}
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.84 }}
                      transition={{ type: "spring", stiffness: 400, damping: 22 }}
                      aria-label={`Use ${model.name}`}
                    >
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            className="w-2.5 h-2.5 rounded-full bg-primary"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 22 }}
                          />
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>

                  {/* Description */}
                  <p className="text-[0.8125rem] text-muted-foreground/80 mb-4 leading-[1.65]">
                    {model.description}
                  </p>

                  {/* Divider */}
                  <div className="h-px bg-gradient-to-r from-border/60 via-border/30 to-transparent mb-4" />

                  {/* Input fields */}
                  <div className="space-y-3.5">
                    <div>
                      <FieldLabel
                        label={t(`dashboard.settings.ai.${model.id}.apiKey`)}
                        link={model.link}
                        linkText={t("dashboard.settings.ai.getApiKey")}
                      />
                      <SecretInput
                        value={getApiKey(model.id)}
                        onChange={(e) => handleApiKeyChange(e, model.id)}
                        placeholder={t(`dashboard.settings.ai.${model.id}.apiKey`)}
                        className={inputCls}
                      />
                    </div>

                    {model.id !== "deepseek" && (
                      <div>
                        <FieldLabel label={t(`dashboard.settings.ai.${model.id}.modelId`)} />
                        <Input
                          value={getModelId(model.id)}
                          onChange={(e) => handleModelIdChange(e, model.id)}
                          placeholder={t(`dashboard.settings.ai.${model.id}.modelId`)}
                          className={inputCls}
                        />
                      </div>
                    )}

                    {model.id === "openai" && (
                      <div>
                        <FieldLabel label={t("dashboard.settings.ai.openai.apiEndpoint")} />
                        <Input
                          value={openaiApiEndpoint}
                          onChange={(e) => setOpenaiApiEndpoint(e.target.value)}
                          placeholder={t("dashboard.settings.ai.openai.apiEndpoint")}
                          className={inputCls}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
};

export const runtime = "edge";

export default AISettingsPage;
