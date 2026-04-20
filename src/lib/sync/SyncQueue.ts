/**
 * 同步队列 - 离线优先
 *
 * 核心特性：
 * 1. 操作入队后立即返回（不阻塞 UI）
 * 2. 网络恢复时自动处理队列
 * 3. 指数退避重试（最多 5 次）
 * 4. 队列持久化到 localStorage（防止页面关闭丢失）
 * 5. 去重：同一实体的多次操作合并为最后一次
 */

import { get, set } from "idb-keyval";

// ---- 类型定义 ----

export type SyncOperationType = "push_visit" | "push_version" | "push_resume";

export interface SyncQueueItem {
  id: string;
  type: SyncOperationType;
  payload: unknown;
  createdAt: string;
  retryCount: number;
  maxRetries: number;
  nextRetryAt: string | null;
  status: "pending" | "processing" | "failed" | "completed";
  error?: string;
}

interface SyncQueueConfig {
  maxRetries: number;
  baseRetryDelay: number; // ms
  maxRetryDelay: number; // ms
  persistKey: string;
  onProcessItem?: (item: SyncQueueItem) => Promise<void>;
}

const DEFAULT_CONFIG: SyncQueueConfig = {
  maxRetries: 5,
  baseRetryDelay: 1000,
  maxRetryDelay: 60000,
  persistKey: "resume-factory-sync-queue",
};

// ---- 同步队列类 ----

export class SyncQueue {
  private queue: SyncQueueItem[] = [];
  private config: SyncQueueConfig;
  private processing = false;
  private online = true;
  private listeners: Set<() => void> = new Set();

  constructor(config?: Partial<SyncQueueConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.setupNetworkListeners();
  }

  // ---- 公共方法 ----

  /**
   * 添加同步操作到队列
   * 同一实体类型的操作会自动去重（保留最新的）
   */
  enqueue(type: SyncOperationType, payload: unknown): string {
    const id = `sq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // 去重逻辑：同一类型的 pending 操作，保留最新的
    const dedupeKey = this.getDedupeKey(type, payload);
    if (dedupeKey) {
      this.queue = this.queue.filter(
        (item) =>
          !(
            item.status === "pending" &&
            this.getDedupeKey(item.type, item.payload) === dedupeKey
          ),
      );
    }

    const item: SyncQueueItem = {
      id,
      type,
      payload,
      createdAt: new Date().toISOString(),
      retryCount: 0,
      maxRetries: this.config.maxRetries,
      nextRetryAt: null,
      status: "pending",
    };

    this.queue.push(item);
    this.persist();
    this.notifyListeners();

    // 如果在线且未在处理，立即开始处理
    if (this.online && !this.processing) {
      this.process();
    }

    return id;
  }

  /**
   * 获取队列中所有项目
   */
  getItems(): SyncQueueItem[] {
    return [...this.queue];
  }

  /**
   * 获取待处理项目数量
   */
  getPendingCount(): number {
    return this.queue.filter((i) => i.status === "pending").length;
  }

  /**
   * 获取失败项目数量
   */
  getFailedCount(): number {
    return this.queue.filter((i) => i.status === "failed").length;
  }

  /**
   * 手动触发处理
   */
  async process(): Promise<void> {
    if (this.processing || !this.online) return;

    this.processing = true;

    try {
      const pendingItems = this.queue.filter(
        (item) =>
          item.status === "pending" ||
          (item.status === "failed" &&
            item.retryCount < item.maxRetries &&
            (!item.nextRetryAt || new Date(item.nextRetryAt) <= new Date())),
      );

      for (const item of pendingItems) {
        try {
          item.status = "processing";
          this.notifyListeners();

          if (this.config.onProcessItem) {
            await this.config.onProcessItem(item);
          }

          item.status = "completed";
        } catch (error) {
          item.retryCount++;
          item.error = error instanceof Error ? error.message : String(error);

          if (item.retryCount >= item.maxRetries) {
            item.status = "failed";
          } else {
            // 指数退避
            const delay = Math.min(
              this.config.baseRetryDelay * Math.pow(2, item.retryCount - 1) +
                Math.random() * 1000, // 加 jitter
              this.config.maxRetryDelay,
            );
            item.nextRetryAt = new Date(Date.now() + delay).toISOString();
            item.status = "pending"; // 等待下次重试
          }
        }

        this.notifyListeners();
      }

      // 清理已完成的项目（保留最近 100 条作为日志）
      this.cleanupCompleted();
      this.persist();
    } finally {
      this.processing = false;
    }
  }

  /**
   * 清除所有已完成和失败的项目
   */
  clear(): void {
    this.queue = [];
    this.persist();
    this.notifyListeners();
  }

  /**
   * 重试所有失败的项目
   */
  retryAll(): void {
    for (const item of this.queue) {
      if (item.status === "failed") {
        item.status = "pending";
        item.retryCount = 0;
        item.nextRetryAt = null;
        item.error = undefined;
      }
    }
    this.persist();
    this.notifyListeners();
    this.process();
  }

  /**
   * 订阅队列变化
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * 从持久化存储恢复队列
   */
  async restore(): Promise<void> {
    try {
      const saved = await get<SyncQueueItem[]>(this.config.persistKey);
      if (saved && Array.isArray(saved)) {
        // 恢复时，processing 状态重置为 pending
        this.queue = saved.map((item) => ({
          ...item,
          status: item.status === "processing" ? "pending" : item.status,
        }));
        this.notifyListeners();
      }
    } catch (err) {
      console.error("[SyncQueue] Failed to restore:", err);
    }
  }

  /**
   * 销毁队列
   */
  destroy(): void {
    this.listeners.clear();
    if (this._onlineHandler) {
      window.removeEventListener("online", this._onlineHandler);
    }
    if (this._offlineHandler) {
      window.removeEventListener("offline", this._offlineHandler);
    }
  }

  // ---- 私有方法 ----

  private _onlineHandler?: () => void;
  private _offlineHandler?: () => void;

  private setupNetworkListeners(): void {
    if (typeof window === "undefined") return;

    this.online = navigator.onLine;

    this._onlineHandler = () => {
      console.log("[SyncQueue] Network restored, processing queue...");
      this.online = true;
      this.process();
    };

    this._offlineHandler = () => {
      console.log("[SyncQueue] Network offline, pausing queue");
      this.online = false;
    };

    window.addEventListener("online", this._onlineHandler);
    window.addEventListener("offline", this._offlineHandler);
  }

  private getDedupeKey(type: SyncOperationType, payload: any): string | null {
    // 对 push_version 按 resume_id 去重
    if (type === "push_version" && payload?.resumeId) {
      return `version:${payload.resumeId}`;
    }
    // 对 push_resume 按简历 ID 去重
    if (type === "push_resume" && payload?.id) {
      return `resume:${payload.id}`;
    }
    // visit 不去重（每次访问都需要记录）
    return null;
  }

  private cleanupCompleted(): void {
    const completed = this.queue.filter((i) => i.status === "completed");
    const other = this.queue.filter((i) => i.status !== "completed");

    // 保留最近 100 条已完成记录
    const kept = completed.slice(-100);
    this.queue = [...other, ...kept];
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch {
        // ignore
      }
    });
  }

  private async persist(): Promise<void> {
    try {
      await set(this.config.persistKey, this.queue);
    } catch (err) {
      console.error("[SyncQueue] Failed to persist:", err);
    }
  }
}
