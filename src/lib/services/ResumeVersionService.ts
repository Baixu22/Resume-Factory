/**
 * 简历版本服务 - 客户端部分
 *
 * 负责简历版本的创建、查询、差异计算。
 * 仅使用客户端数据库 (sql.js / IndexedDB)，不依赖 better-sqlite3。
 *
 * 服务端方法已移至 ResumeVersionService.server.ts
 */

import { v4 as uuidv4 } from "uuid";
import DiffMatchPatch from "diff-match-patch";
import { getClientDatabase } from "../database/client";
import type { ResumeVersion } from "../database/shared/types";

export class ResumeVersionService {
  /**
   * 客户端: 创建新版本
   */
  static createVersion(
    resumeId: string,
    content: string,
    previousContent?: string,
    changeSummary?: string,
  ): ResumeVersion {
    const db = getClientDatabase();
    const id = uuidv4();

    // 计算 diff
    let diffJson: string | null = null;
    if (previousContent) {
      const dmp = new DiffMatchPatch();
      const diffResult = dmp.diff_main(previousContent, content);
      dmp.diff_cleanupSemantic(diffResult);
      diffJson = JSON.stringify(diffResult);
    }

    // 获取当前最高版本号
    const lastVersion = db.exec(
      "SELECT MAX(version) as max_version FROM resume_versions WHERE resume_id = ? AND is_deleted = 0",
      [resumeId],
    );

    const maxVersion =
      lastVersion.length > 0 && lastVersion[0].values.length > 0
        ? (lastVersion[0].values[0][0] as number) || 0
        : 0;

    const newVersion = maxVersion + 1;

    db.run(
      "INSERT INTO resume_versions (id, resume_id, version, content, diff, created_at, created_by, change_summary, is_deleted, synced) VALUES (?, ?, ?, ?, ?, datetime('now'), 'local', ?, 0, 0)",
      [id, resumeId, newVersion, content, diffJson, changeSummary || "Auto save"],
    );

    return {
      id,
      resume_id: resumeId,
      version: newVersion,
      content,
      diff: diffJson,
      created_at: new Date().toISOString(),
      created_by: "local",
      change_summary: changeSummary || "Auto save",
      is_deleted: 0,
      synced: 0,
    };
  }

  /**
   * 客户端: 获取简历版本历史
   */
  static getVersionHistory(
    resumeId: string,
    limit: number = 20,
  ): ResumeVersion[] {
    const db = getClientDatabase();
    const result = db.exec(
      "SELECT * FROM resume_versions WHERE resume_id = ? AND is_deleted = 0 ORDER BY version DESC LIMIT ?",
      [resumeId, limit],
    );

    if (result.length === 0) return [];

    const columns = result[0].columns;
    return result[0].values.map((values) => {
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        row[col] = values[i];
      });
      return row as unknown as ResumeVersion;
    });
  }

  /**
   * 客户端: 获取未同步版本
   */
  static getUnsyncedVersions(limit: number = 50): ResumeVersion[] {
    const db = getClientDatabase();
    const result = db.exec(
      "SELECT * FROM resume_versions WHERE synced = 0 AND is_deleted = 0 ORDER BY created_at ASC LIMIT ?",
      [limit],
    );

    if (result.length === 0) return [];

    const columns = result[0].columns;
    return result[0].values.map((values) => {
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        row[col] = values[i];
      });
      return row as unknown as ResumeVersion;
    });
  }

  /**
   * 客户端: 获取过去 N 周每日编辑次数（用于 GitHub 风格热力图）
   * 返回 Map<YYYY-MM-DD, count>
   */
  static getActivityHeatmap(weeks: number = 52): Map<string, number> {
    const db = getClientDatabase();
    const result = db.exec(
      `SELECT substr(created_at, 1, 10) AS edit_date, COUNT(*) AS cnt
       FROM resume_versions
       WHERE is_deleted = 0
         AND substr(created_at, 1, 10) >= date('now', '-' || ? || ' days')
       GROUP BY edit_date`,
      [weeks * 7],
    );
    const map = new Map<string, number>();
    if (result.length > 0) {
      result[0].values.forEach(([date, cnt]) => {
        map.set(date as string, cnt as number);
      });
    }
    return map;
  }

  /**
   * 客户端: 获取全量活跃度汇总统计
   * 返回 { totalVersions, activeDays }
   */
  static getActivityStats(): { totalVersions: number; activeDays: number } {
    const db = getClientDatabase();
    const result = db.exec(
      `SELECT COUNT(*) AS total,
              COUNT(DISTINCT substr(created_at, 1, 10)) AS active_days
       FROM resume_versions
       WHERE is_deleted = 0`,
    );
    if (result.length > 0 && result[0].values.length > 0) {
      const [total, activeDays] = result[0].values[0];
      return {
        totalVersions: (total as number) || 0,
        activeDays: (activeDays as number) || 0,
      };
    }
    return { totalVersions: 0, activeDays: 0 };
  }

  /**
   * 计算两个版本之间的差异
   */
  static calculateDiff(oldContent: string, newContent: string): string {
    const dmp = new DiffMatchPatch();
    const diffResult = dmp.diff_main(oldContent, newContent);
    dmp.diff_cleanupSemantic(diffResult);
    return JSON.stringify(diffResult);
  }
}
