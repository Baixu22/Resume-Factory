/**
 * 同步模块入口
 *
 * 统一导出 SyncQueue、ConflictResolver 和同步工具函数
 */

export { SyncQueue } from "./SyncQueue";
export type { SyncQueueItem, SyncOperationType } from "./SyncQueue";

export { ConflictResolver } from "./ConflictResolver";
export type { ConflictStrategy, ConflictInfo, ConflictResolution } from "./ConflictResolver";

/**
 * 同步状态枚举
 */
export type SyncPhase =
  | "idle"        // 空闲
  | "pushing"     // 推送本地变更到服务端
  | "pulling"     // 拉取服务端更新
  | "resolving"   // 解决冲突
  | "completed"   // 同步完成
  | "error";      // 同步出错

/**
 * 同步结果
 */
export interface FullSyncResult {
  phase: SyncPhase;
  pushedVisits: number;
  pushedVersions: number;
  pulledVersions: number;
  conflicts: number;
  resolvedConflicts: number;
  errors: string[];
  duration: number; // ms
}

/**
 * 创建空同步结果
 */
export function createEmptySyncResult(): FullSyncResult {
  return {
    phase: "idle",
    pushedVisits: 0,
    pushedVersions: 0,
    pulledVersions: 0,
    conflicts: 0,
    resolvedConflicts: 0,
    errors: [],
    duration: 0,
  };
}
