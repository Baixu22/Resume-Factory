/**
 * 访问记录服务
 *
 * 负责客户端和服务端的访问记录 CRUD 操作。
 * 客户端：委托给 client/visit.ts 的底层函数
 * 服务端：通过 API 路由与后端交互
 */

import {
  recordVisit as clientRecordVisit,
  getUnsyncedRecords as clientGetUnsyncedRecords,
  markAsSynced as clientMarkAsSynced,
  getVisitStats as clientGetVisitStats,
  getAllVisits as clientGetAllVisits,
  findVisitByUuidAndDate,
} from "../database/client/visit";
import type { VisitRecord } from "../database/shared/types";

export class VisitService {
  /**
   * 客户端: 记录今日访问
   */
  static recordVisit(uuid: string): VisitRecord {
    return clientRecordVisit(uuid);
  }

  /**
   * 客户端: 获取未同步记录
   */
  static getUnsyncedRecords(limit?: number): VisitRecord[] {
    const records = clientGetUnsyncedRecords();
    return limit ? records.slice(0, limit) : records;
  }

  /**
   * 客户端: 标记为已同步
   */
  static markAsSynced(ids: string[]): void {
    clientMarkAsSynced(ids);
  }

  /**
   * 客户端: 获取访问统计
   */
  static getVisitStats(uuid: string): {
    totalVisits: number;
    todayVisits: number;
    unsyncedCount: number;
  } {
    return clientGetVisitStats(uuid);
  }

  /**
   * 客户端: 获取所有访问记录
   */
  static getAllVisits(uuid: string): VisitRecord[] {
    return clientGetAllVisits(uuid);
  }

  /**
   * 客户端: 查找指定日期的访问记录
   */
  static findVisitByUuidAndDate(
    uuid: string,
    date: string,
  ): VisitRecord | null {
    return findVisitByUuidAndDate(uuid, date);
  }

  /**
   * 客户端 -> 服务端: 同步未同步的访问记录
   */
  static async syncToServer(uuid: string): Promise<{
    synced: number;
    failed: boolean;
    error?: string;
  }> {
    const unsynced = this.getUnsyncedRecords();
    if (unsynced.length === 0) {
      return { synced: 0, failed: false };
    }

    try {
      const response = await fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid, visits: unsynced }),
      });

      if (!response.ok) {
        return {
          synced: 0,
          failed: true,
          error: `Server returned ${response.status}`,
        };
      }

      const data = await response.json();
      if (data.success) {
        this.markAsSynced(unsynced.map((v) => v.id));
        return { synced: unsynced.length, failed: false };
      }

      return {
        synced: 0,
        failed: true,
        error: data.error || "Unknown error",
      };
    } catch (err) {
      return {
        synced: 0,
        failed: true,
        error: err instanceof Error ? err.message : "Network error",
      };
    }
  }

  /**
   * 服务端: 获取访问统计（通过 API）
   * @param uuid 设备 UUID（单设备模式）
   * @param global 是否获取全站统计（所有设备汇总）
   */
  static async getServerStats(uuid?: string, global?: boolean): Promise<{
    totalVisits: number;
    todayVisits: number;
    unsyncedCount?: number;
    uniqueVisitors?: number;
    recentVisits: { visit_date: string; visit_count: number }[];
  } | null> {
    try {
      const params = new URLSearchParams();
      if (global) {
        params.set("global", "true");
      } else if (uuid) {
        params.set("uuid", uuid);
      } else {
        return null;
      }
      const response = await fetch(`/api/visit/stats?${params.toString()}`);
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  }
}
