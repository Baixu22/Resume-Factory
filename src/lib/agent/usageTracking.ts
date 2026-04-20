/**
 * T37 — AI 用量统计（调用次数 / 估算 Token 消耗）
 *
 * 将每次 AI 调用写入 localStorage，提供查询和摘要接口。
 * Token 数使用字符数 ÷ 4 估算（英文约 4 字符/token，中文约 1.5 字符/token）。
 */

const STORAGE_KEY = "resume-factory:ai-usage";
const MAX_RECORDS = 500;

export type AIUsageFeature =
  | "polish"
  | "copilot"
  | "jd-tailor"
  | "diagnose"
  | "cover-letter"
  | "bullet-enhance"
  | "grammar";

export interface AIUsageRecord {
  ts: number;
  feature: AIUsageFeature;
  model: string;
  promptTokens: number;
  completionTokens: number;
}

export interface AIUsageSummary {
  totalCalls: number;
  totalTokens: number;
  byFeature: Record<string, { calls: number; tokens: number }>;
  byDay: { date: string; calls: number; tokens: number }[];
  lastUsedAt: number | null;
}

function estimateTokens(text: string): number {
  if (!text) return 0;
  const chinese = (text.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const rest = text.length - chinese;
  return Math.round(chinese / 1.5 + rest / 4);
}

function load(): AIUsageRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AIUsageRecord[]) : [];
  } catch {
    return [];
  }
}

function save(records: AIUsageRecord[]): void {
  try {
    if (records.length > MAX_RECORDS) records.splice(0, records.length - MAX_RECORDS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch { /* quota exceeded */ }
}

/**
 * 记录一次 AI 调用
 */
export function trackAIUsage(params: {
  feature: AIUsageFeature;
  model: string;
  promptText: string;
  completionText: string;
}): void {
  const records = load();
  records.push({
    ts: Date.now(),
    feature: params.feature,
    model: params.model,
    promptTokens: estimateTokens(params.promptText),
    completionTokens: estimateTokens(params.completionText),
  });
  save(records);
}

/**
 * 获取用量摘要
 */
export function getUsageSummary(days = 30): AIUsageSummary {
  const records = load();
  const cutoff = Date.now() - days * 86_400_000;
  const recent = records.filter((r) => r.ts >= cutoff);

  const byFeature: Record<string, { calls: number; tokens: number }> = {};
  const dayMap: Record<string, { calls: number; tokens: number }> = {};

  for (const r of recent) {
    const total = r.promptTokens + r.completionTokens;
    byFeature[r.feature] ??= { calls: 0, tokens: 0 };
    byFeature[r.feature].calls++;
    byFeature[r.feature].tokens += total;

    const date = new Date(r.ts).toISOString().slice(0, 10);
    dayMap[date] ??= { calls: 0, tokens: 0 };
    dayMap[date].calls++;
    dayMap[date].tokens += total;
  }

  return {
    totalCalls: recent.length,
    totalTokens: recent.reduce((s, r) => s + r.promptTokens + r.completionTokens, 0),
    byFeature,
    byDay: Object.entries(dayMap)
      .map(([date, v]) => ({ date, ...v }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    lastUsedAt: records.at(-1)?.ts ?? null,
  };
}

/**
 * 清空用量记录
 */
export function clearUsageHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}
