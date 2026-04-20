/**
 * T36 — rejectedSuggestions 黑名单（哈希持久化）
 *
 * 将 AI 建议内容哈希后存入 localStorage，用于过滤已被用户拒绝的建议。
 * 哈希使用轻量级 djb2 算法（无需加密强度）。
 */

const STORAGE_KEY = "resume-factory:rejected-suggestions";
const MAX_ENTRIES = 200;

function djb2Hash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash >>>= 0;
  }
  return hash.toString(36);
}

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function save(set: Set<string>): void {
  try {
    const arr = Array.from(set);
    if (arr.length > MAX_ENTRIES) arr.splice(0, arr.length - MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  } catch { /* quota exceeded — ignore */ }
}

/**
 * 将建议内容加入黑名单
 */
export function rejectSuggestion(content: string): void {
  const hash = djb2Hash(normalize(content));
  const set = load();
  set.add(hash);
  save(set);
}

/**
 * 检查建议是否已被拒绝
 */
export function isSuggestionRejected(content: string): boolean {
  const hash = djb2Hash(normalize(content));
  return load().has(hash);
}

/**
 * 过滤掉已被拒绝的建议列表
 */
export function filterRejected<T>(items: T[], getText: (item: T) => string): T[] {
  const set = load();
  return items.filter((item) => !set.has(djb2Hash(normalize(getText(item)))));
}

/**
 * 清空所有黑名单（用于设置页面）
 */
export function clearRejectedSuggestions(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * 获取当前黑名单条目数
 */
export function getRejectedCount(): number {
  return load().size;
}
