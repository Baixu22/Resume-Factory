/**
 * 同步监控日志
 *
 * 记录同步操作的状态、耗时、错误等信息。
 * 用于调试和性能监控。
 */

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  phase: string;
  deviceUuid: string;
  duration: number;
  success: boolean;
  pushedVisits?: number;
  pushedVersions?: number;
  pulledVersions?: number;
  conflicts?: number;
  error?: string;
}

const MAX_LOG_ENTRIES = 500;
const logs: SyncLogEntry[] = [];

/**
 * 记录同步日志
 */
export function logSync(entry: Omit<SyncLogEntry, "id" | "timestamp">): void {
  const fullEntry: SyncLogEntry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };

  logs.push(fullEntry);

  // 保持日志不超过最大条数
  if (logs.length > MAX_LOG_ENTRIES) {
    logs.splice(0, logs.length - MAX_LOG_ENTRIES);
  }

  // 控制台输出
  if (entry.success) {
    console.log(
      `[SyncLog] ✅ ${entry.phase} - UUID: ${entry.deviceUuid.slice(0, 8)}... ` +
      `Duration: ${entry.duration}ms ` +
      `Pushed: ${entry.pushedVersions || 0}v/${entry.pushedVisits || 0}v ` +
      `Pulled: ${entry.pulledVersions || 0}v ` +
      `Conflicts: ${entry.conflicts || 0}`,
    );
  } else {
    console.error(
      `[SyncLog] ❌ ${entry.phase} - UUID: ${entry.deviceUuid.slice(0, 8)}... ` +
      `Duration: ${entry.duration}ms ` +
      `Error: ${entry.error || "unknown"}`,
    );
  }
}

/**
 * 获取最近的同步日志
 */
export function getRecentSyncLogs(limit: number = 50): SyncLogEntry[] {
  return logs.slice(-limit);
}

/**
 * 获取同步统计
 */
export function getSyncStats(): {
  totalSyncs: number;
  successfulSyncs: number;
  failedSyncs: number;
  avgDuration: number;
  lastSyncAt: string | null;
} {
  const total = logs.length;
  const successful = logs.filter((l) => l.success).length;
  const failed = total - successful;
  const avgDuration = total > 0
    ? Math.round(logs.reduce((sum, l) => sum + l.duration, 0) / total)
    : 0;
  const lastSyncAt = total > 0 ? logs[logs.length - 1].timestamp : null;

  return {
    totalSyncs: total,
    successfulSyncs: successful,
    failedSyncs: failed,
    avgDuration,
    lastSyncAt,
  };
}

/**
 * 清除所有日志
 */
export function clearSyncLogs(): void {
  logs.length = 0;
}
