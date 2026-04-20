/**
 * 简历版本服务 - 服务端部分
 *
 * 仅在服务端 API 路由中使用，依赖 better-sqlite3。
 * 客户端组件不得导入此文件。
 */

import { v4 as uuidv4 } from "uuid";
import { getServerDatabase } from "../database/server";
import type { ResumeVersion } from "../database/shared/types";

export class ResumeVersionServiceServer {
  /**
   * 服务端: 保存同步过来的版本
   */
  static saveVersionFromSync(
    resumeId: string,
    version: number,
    content: string,
    diff: string | null,
    createdBy: string,
    changeSummary: string,
  ): void {
    const db = getServerDatabase();
    const id = uuidv4();

    db.prepare(
      "INSERT OR REPLACE INTO resume_versions (id, resume_id, version, content, diff, created_at, created_by, change_summary, is_deleted) VALUES (?, ?, ?, ?, ?, datetime('now'), ?, ?, 0)",
    ).run(id, resumeId, version, content, diff, createdBy, changeSummary);

    // 更新简历主表的当前版本
    db.prepare(
      "UPDATE resumes SET current_version = ?, updated_at = datetime('now') WHERE id = ? AND current_version < ?",
    ).run(version, resumeId, version);
  }

  /**
   * 服务端: 获取简历版本（用于 API 路由）
   */
  static getServerVersionHistory(
    resumeId: string,
    limit: number = 20,
  ): ResumeVersion[] {
    const db = getServerDatabase();
    const rows = db
      .prepare(
        "SELECT * FROM resume_versions WHERE resume_id = ? AND is_deleted = 0 ORDER BY version DESC LIMIT ?",
      )
      .all(resumeId, limit) as Record<string, unknown>[];

    return rows as unknown as ResumeVersion[];
  }
}
