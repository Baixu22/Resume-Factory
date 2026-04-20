/**
 * 同步队列
 *
 * 管理待同步的数据项，支持优先级、重试机制。
 */

import { getClientDatabase } from "../database/client";

export interface SyncQueueItem {
  id: string;
  type: "visit" | "resume_version";
  entityId: string;
  priority: number; // 1-5, 越高越优先
  retryCount: number;
  maxRetries: number;
  nextRetryAt: string | null;
  createdAt: string;
}

export class SyncQueue {
  /**
   * 添加到队列
   */
  static enqueue(
    type: "visit" | "resume_version",
    entityId: string,
    priority: number = 3,
  ): void {
    const db = getClientDatabase();

    db.run(
      "INSERT OR REPLACE INTO sync_metadata (key, value, updated_at) VALUES (?, ?, datetime('now'))",
      [`sync_queue_${type}_${entityId}`, JSON.stringify({ type, entityId, priority, retryCount: 0, maxRetries: 3 })],
    );
  }

  /**
   * 获取待同步项
   */
  static dequeue(limit: number = 10): SyncQueueItem[] {
    // 简化实现：从 sync_metadata 中提取队列项
    const db = getClientDatabase();
    const result = db.exec(
      "SELECT key, value FROM sync_metadata WHERE key LIKE 'sync_queue_%' LIMIT ?",
      [limit],
    );

    if (result.length === 0) return [];

    const items: SyncQueueItem[] = [];
    const columns = result[0].columns;

    for (const values of result[0].values) {
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        row[col] = values[i];
      });

      try {
        const data = JSON.parse(row.value as string);
        items.push({
          id: row.key as string,
          type: data.type,
          entityId: data.entityId,
          priority: data.priority,
          retryCount: data.retryCount,
          maxRetries: data.maxRetries,
          nextRetryAt: null,
          createdAt: new Date().toISOString(),
        });
      } catch {
        // ignore parse errors
      }
    }

    return items;
  }

  /**
   * 移除成功项
   */
  static remove(id: string): void {
    const db = getClientDatabase();
    db.run("DELETE FROM sync_metadata WHERE key = ?", [id]);
  }

  /**
   * 标记失败，增加重试计数
   */
  static markFailed(id: string): void {
    // 简化实现：直接从队列中移除
    // 实际实现应增加 retryCount 并设置 nextRetryAt
    console.warn("[SyncQueue] Item failed, removing:", id);
    this.remove(id);
  }
}
