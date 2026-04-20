/**
 * API 频率限制中间件
 *
 * 防止 API 滥用，支持按 IP 和按 UUID 限制。
 * 使用内存存储（生产环境应替换为 Redis）。
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  windowMs: number;   // 时间窗口（毫秒）
  maxRequests: number; // 窗口内最大请求数
  keyPrefix: string;  // 存储键前缀
}

const DEFAULT_CONFIGS: Record<string, RateLimitConfig> = {
  // 同步 API - 每分钟 20 次
  sync: { windowMs: 60 * 1000, maxRequests: 20, keyPrefix: "rl:sync" },
  // 访问记录 API - 每分钟 30 次
  visit: { windowMs: 60 * 1000, maxRequests: 30, keyPrefix: "rl:visit" },
  // 分享链接 API - 每分钟 10 次
  share: { windowMs: 60 * 1000, maxRequests: 10, keyPrefix: "rl:share" },
  // 通用 API - 每分钟 60 次
  default: { windowMs: 60 * 1000, maxRequests: 60, keyPrefix: "rl:default" },
};

// 内存存储（单进程有效）
const store = new Map<string, RateLimitEntry>();

// 定期清理过期条目
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}, 60 * 1000);

/**
 * 检查是否超过频率限制
 * @returns true = 允许, false = 被限制
 */
export function checkRateLimit(
  identifier: string,
  apiType: keyof typeof DEFAULT_CONFIGS = "default",
): { allowed: boolean; remaining: number; resetAt: number } {
  const config = DEFAULT_CONFIGS[apiType] || DEFAULT_CONFIGS.default;
  const key = `${config.keyPrefix}:${identifier}`;
  const now = Date.now();

  let entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + config.windowMs };
    store.set(key, entry);
  }

  entry.count++;
  const remaining = Math.max(0, config.maxRequests - entry.count);
  const allowed = entry.count <= config.maxRequests;

  return { allowed, remaining, resetAt: entry.resetAt };
}

/**
 * 创建频率限制响应头
 */
export function createRateLimitHeaders(
  remaining: number,
  resetAt: number,
): Record<string, string> {
  return {
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(Math.ceil(resetAt / 1000)),
  };
}
