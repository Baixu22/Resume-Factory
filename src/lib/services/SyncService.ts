/**
 * 同步服务（客户端部分）
 *
 * 完整的离线优先 + 云端同步流程：
 * 1. 推送本地变更（通过 fetch API 调用服务端）
 * 2. 拉取服务端更新
 * 3. 冲突检测与解决
 * 4. 标记已同步
 *
 * ⚠️ 此文件不导入 better-sqlite3，可在客户端安全使用
 */

import { getClientDatabase } from "../database/client";
import { SyncQueue } from "../sync/SyncQueue";
import { ConflictResolver } from "../sync/ConflictResolver";
import type { ConflictStrategy, FullSyncResult } from "../sync";
import { createEmptySyncResult } from "../sync";
import type { VisitRecord, ResumeVersion } from "../database/shared/types";
import { useResumeStore } from "@/store/useResumeStore";

export interface SyncServiceConfig {
  conflictStrategy?: ConflictStrategy;
  syncInterval?: number; // ms
  maxBatchSize?: number;
}

const DEFAULT_CONFIG: SyncServiceConfig = {
  conflictStrategy: "local-wins",
  syncInterval: 5 * 60 * 1000,
  maxBatchSize: 50,
};

// 单例队列
let syncQueueInstance: SyncQueue | null = null;
let conflictResolverInstance: ConflictResolver | null = null;

export class SyncService {
  private static config: SyncServiceConfig = DEFAULT_CONFIG;

  /**
   * 获取同步队列单例
   */
  static getQueue(): SyncQueue {
    if (!syncQueueInstance) {
      syncQueueInstance = new SyncQueue({
        onProcessItem: (item) => SyncService.processQueueItem(item),
      });
    }
    return syncQueueInstance;
  }

  /**
   * 获取冲突解决器单例
   */
  static getConflictResolver(): ConflictResolver {
    if (!conflictResolverInstance) {
      conflictResolverInstance = new ConflictResolver(this.config.conflictStrategy);
    }
    return conflictResolverInstance;
  }

  /**
   * 配置同步服务
   */
  static configure(config: Partial<SyncServiceConfig>): void {
    this.config = { ...this.config, ...config };
    // 重建冲突解决器
    conflictResolverInstance = new ConflictResolver(this.config.conflictStrategy);
  }

  // ---- 完整同步流程 ----

  /**
   * 执行完整同步（推送 + 拉取 + 冲突解决）
   * 用于客户端 Hook 调用
   */
  static async fullSync(uuid: string, password?: string): Promise<FullSyncResult> {
    const startTime = Date.now();
    const result = createEmptySyncResult();

    try {
      // Phase 1: 推送访问记录
      result.phase = "pushing";
      try {
        result.pushedVisits = await this.pushVisitLogsFromClient(uuid);
      } catch (err) {
        result.errors.push(`Visit push failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      // Phase 2: 推送简历版本
      try {
        result.pushedVersions = await this.pushResumeVersionsFromClient(uuid, password);
      } catch (err) {
        result.errors.push(`Version push failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      // Phase 3: 拉取服务端更新
      result.phase = "pulling";
      try {
        result.pulledVersions = await this.pullServerUpdates(uuid);
      } catch (err) {
        result.errors.push(`Pull failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      // Phase 4: 冲突解决
      result.phase = "resolving";
      // 冲突在拉取过程中已处理

      result.phase = result.errors.length > 0 ? "error" : "completed";
    } catch (err) {
      result.phase = "error";
      result.errors.push(`Sync failed: ${err instanceof Error ? err.message : String(err)}`);
    }

    result.duration = Date.now() - startTime;
    return result;
  }

  // ---- 推送方法（客户端调用） ----

  /**
   * 从客户端推送访问记录到服务端
   */
  static async pushVisitLogsFromClient(uuid: string): Promise<number> {
    const db = getClientDatabase();
    const result = db.exec("SELECT * FROM visit_logs WHERE synced = 0", []);
    if (result.length === 0) return 0;

    const columns = result[0].columns;
    const records: VisitRecord[] = result[0].values.map((values) => {
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => { row[col] = values[i]; });
      return row as unknown as VisitRecord;
    });

    if (records.length === 0) return 0;

    const response = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uuid, visits: records }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success) {
        // 标记为已同步
        const ids = records.map((v) => v.id);
        const placeholders = ids.map(() => "?").join(",");
        db.run(`UPDATE visit_logs SET synced = 1 WHERE id IN (${placeholders})`, ids);
        return records.length;
      }
    }

    return 0;
  }

  /**
   * 从客户端推送简历版本到服务端
   */
  static async pushResumeVersionsFromClient(
    uuid: string,
    password?: string,
  ): Promise<number> {
    const db = getClientDatabase();
    const result = db.exec(
      "SELECT * FROM resume_versions WHERE synced = 0 AND is_deleted = 0 ORDER BY created_at ASC",
      [],
    );

    if (result.length === 0) return 0;

    const columns = result[0].columns;
    const versions: ResumeVersion[] = result[0].values.map((values) => {
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => { row[col] = values[i]; });
      return row as unknown as ResumeVersion;
    });

    if (versions.length === 0) return 0;

    // 按 resume_id 分组
    const resumeMap = new Map<string, ResumeVersion[]>();
    for (const ver of versions) {
      const list = resumeMap.get(ver.resume_id) || [];
      list.push(ver);
      resumeMap.set(ver.resume_id, list);
    }

    const resumeStoreState = useResumeStore.getState();

    const resumes = Array.from(resumeMap.entries()).map(([id, vers]) => ({
      id,
      title: resumeStoreState.resumes[id]?.title || "Untitled",
      currentVersion: Math.max(...vers.map((v) => v.version)),
      localVersions: vers.map((v) => ({
        version: v.version,
        content: v.content,
        diff: v.diff || undefined,
        changeSummary: v.change_summary || undefined,
        createdAt: v.created_at,
      })),
    }));

    const response = await fetch("/api/resume/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uuid, password, resumes }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success) {
        // 标记为已同步
        const syncedIds = versions.map((v) => v.id);
        const placeholders = syncedIds.map(() => "?").join(",");
        db.run(
          `UPDATE resume_versions SET synced = 1 WHERE id IN (${placeholders})`,
          syncedIds,
        );

        // 处理冲突 - 如果服务端有更新版本，拉取到本地
        if (data.updatedResumes && Array.isArray(data.updatedResumes)) {
          for (const updated of data.updatedResumes) {
            this.applyServerUpdateToLocal(updated.id, updated.newVersion, updated.content);
          }
        }

        return versions.length;
      }
    }

    return 0;
  }

  /**
   * 拉取服务端更新到本地
   */
  static async pullServerUpdates(uuid: string): Promise<number> {
    try {
      const response = await fetch(`/api/resume/sync?uuid=${encodeURIComponent(uuid)}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) return 0;

      const data = await response.json();
      if (!data.success || !data.resumes) return 0;

      const db = getClientDatabase();
      let pulledCount = 0;

      for (const serverResume of data.resumes) {
        // 检查本地是否已有该版本
        const localResult = db.exec(
          "SELECT version, content FROM resume_versions WHERE resume_id = ? ORDER BY version DESC LIMIT 1",
          [serverResume.id],
        );

        let localVersion = 0;
        let localContent = "";

        if (localResult.length > 0 && localResult[0].values.length > 0) {
          const columns = localResult[0].columns;
          const row: Record<string, unknown> = {};
          localResult[0].values[0].forEach((val, i) => { row[columns[i]] = val; });
          localVersion = (row.version as number) || 0;
          localContent = (row.content as string) || "";
        }

        // 写入服务端版本到本地
        for (const ver of serverResume.versions || []) {
          // 检查是否冲突
          const hasConflict = this.getConflictResolver().detectConflict(
            localVersion,
            ver.version,
            localContent,
            ver.content,
          );

          if (hasConflict && localVersion > 0) {
            // 解决冲突
            const resolution = this.getConflictResolver().resolve({
              resumeId: serverResume.id,
              localVersion,
              serverVersion: ver.version,
              localContent,
              serverContent: ver.content,
              localUpdatedAt: new Date().toISOString(),
              serverUpdatedAt: ver.createdAt || new Date().toISOString(),
            });

            // 写入合并后的内容
            const id = `mr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            db.run(
              "INSERT OR REPLACE INTO resume_versions (id, resume_id, version, content, diff, created_at, created_by, change_summary, is_deleted, synced) VALUES (?, ?, ?, ?, ?, datetime('now'), 'sync', ?, 0, 1)",
              [id, serverResume.id, resolution.version, resolution.content, null, `冲突解决: ${resolution.description}`],
            );
          } else {
            // 无冲突，直接写入
            const id = `mr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            db.run(
              "INSERT OR REPLACE INTO resume_versions (id, resume_id, version, content, diff, created_at, created_by, change_summary, is_deleted, synced) VALUES (?, ?, ?, ?, ?, ?, 'sync', ?, 0, 1)",
              [id, serverResume.id, ver.version, ver.content, ver.diff || null, ver.createdAt || new Date().toISOString(), ver.changeSummary || "Pulled from server"],
            );
          }

          pulledCount++;
        }
      }

      return pulledCount;
    } catch (err) {
      console.error("[SyncService] Pull failed:", err);
      return 0;
    }
  }

  /**
   * 标记客户端记录为已同步
   */
  static markClientSynced(type: "visit" | "resume", ids: string[]): void {
    const db = getClientDatabase();
    if (ids.length === 0) return;

    const placeholders = ids.map(() => "?").join(",");

    if (type === "visit") {
      db.run(`UPDATE visit_logs SET synced = 1 WHERE id IN (${placeholders})`, ids);
    } else {
      db.run(`UPDATE resume_versions SET synced = 1 WHERE id IN (${placeholders})`, ids);
    }
  }

  // ---- 私有方法 ----

  /**
   * 处理队列中的单个项目
   */
  private static async processQueueItem(item: any): Promise<void> {
    const { type, payload } = item;

    switch (type) {
      case "push_visit":
        await this.pushVisitLogsFromClient(payload.uuid);
        break;
      case "push_version":
        await this.pushResumeVersionsFromClient(payload.uuid, payload.password);
        break;
      default:
        console.warn("[SyncService] Unknown queue item type:", type);
    }
  }

  /**
   * 将服务端更新应用到本地 Zustand Store
   */
  private static applyServerUpdateToLocal(
    resumeId: string,
    _newVersion: number,
    content: string,
  ): void {
    try {
      const store = useResumeStore.getState();
      const parsed = JSON.parse(content);

      if (store.resumes[resumeId]) {
        store.updateResume(resumeId, parsed);
      }
    } catch (err) {
      console.warn("[SyncService] Failed to apply server update to local store:", err);
    }
  }
}
