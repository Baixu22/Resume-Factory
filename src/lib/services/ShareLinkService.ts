/**
 * 分享链接服务
 *
 * 负责分享链接的创建、验证、管理。
 * 服务端操作：创建/验证/更新/删除分享链接
 */

import { v4 as uuidv4 } from "uuid";
import { getServerDatabase } from "../database/server";
import { hashPassword, verifyPassword } from "../crypto/password";
import type { ShareLink } from "../database/shared/types";

export class ShareLinkService {
  /**
   * 创建分享链接
   */
  static async createShareLink(
    resumeId: string,
    options: {
      password?: string;
      expiresIn?: number;
      maxViews?: number;
      allowDownload?: boolean;
      showWatermark?: boolean;
    },
    createdBy: string,
  ): Promise<ShareLink> {
    const db = getServerDatabase();
    const id = uuidv4();
    const token = uuidv4().replace(/-/g, "") + uuidv4().replace(/-/g, "");

    const passwordHash = options.password
      ? await hashPassword(options.password)
      : null;

    const expiresAt = options.expiresIn
      ? new Date(Date.now() + options.expiresIn * 1000).toISOString()
      : null;

    db.prepare(
      "INSERT INTO share_links (id, resume_id, token, password_hash, expires_at, max_views, allow_download, show_watermark, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      id,
      resumeId,
      token,
      passwordHash,
      expiresAt,
      options.maxViews || null,
      options.allowDownload ? 1 : 0,
      options.showWatermark !== false ? 1 : 0,
      createdBy,
    );

    return {
      id,
      resume_id: resumeId,
      token,
      password_hash: passwordHash,
      expires_at: expiresAt,
      max_views: options.maxViews || null,
      current_views: 0,
      allow_download: options.allowDownload ? 1 : 0,
      show_watermark: options.showWatermark !== false ? 1 : 0,
      created_at: new Date().toISOString(),
      created_by: createdBy,
      is_active: 1,
    };
  }

  /**
   * 验证分享链接访问权限
   */
  static async verifyAccess(
    token: string,
    password?: string,
  ): Promise<{
    allowed: boolean;
    reason?: "expired" | "max_views" | "password_required" | "not_found";
    resumeId?: string;
  }> {
    const db = getServerDatabase();

    const link = db
      .prepare("SELECT * FROM share_links WHERE token = ? AND is_active = 1")
      .get(token) as any;

    if (!link) {
      return { allowed: false, reason: "not_found" };
    }

    // 检查过期时间
    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      return { allowed: false, reason: "expired" };
    }

    // 检查访问次数
    if (link.max_views && link.current_views >= link.max_views) {
      return { allowed: false, reason: "max_views" };
    }

    // 检查密码
    if (link.password_hash) {
      if (!password) {
        return { allowed: false, reason: "password_required" };
      }
      const valid = await verifyPassword(password, link.password_hash);
      if (!valid) {
        return { allowed: false, reason: "password_required" };
      }
    }

    // 增加访问计数
    db.prepare(
      "UPDATE share_links SET current_views = current_views + 1 WHERE id = ?",
    ).run(link.id);

    return { allowed: true, resumeId: link.resume_id };
  }

  /**
   * 获取分享链接配置
   */
  static getShareLink(token: string): ShareLink | null {
    const db = getServerDatabase();

    const link = db
      .prepare("SELECT * FROM share_links WHERE token = ? AND is_active = 1")
      .get(token) as any;

    if (!link) return null;

    return {
      id: link.id,
      resume_id: link.resume_id,
      token: link.token,
      password_hash: link.password_hash,
      expires_at: link.expires_at,
      max_views: link.max_views,
      current_views: link.current_views,
      allow_download: link.allow_download,
      show_watermark: link.show_watermark,
      created_at: link.created_at,
      created_by: link.created_by,
      is_active: link.is_active,
    };
  }

  /**
   * 获取简历的所有活跃分享链接
   */
  static getShareLinksByResume(resumeId: string): ShareLink[] {
    const db = getServerDatabase();

    const links = db
      .prepare(
        "SELECT * FROM share_links WHERE resume_id = ? AND is_active = 1 ORDER BY created_at DESC",
      )
      .all(resumeId) as any[];

    return links.map((link) => ({
      id: link.id,
      resume_id: link.resume_id,
      token: link.token,
      password_hash: link.password_hash,
      expires_at: link.expires_at,
      max_views: link.max_views,
      current_views: link.current_views,
      allow_download: link.allow_download,
      show_watermark: link.show_watermark,
      created_at: link.created_at,
      created_by: link.created_by,
      is_active: link.is_active,
    }));
  }

  /**
   * 更新分享链接配置
   */
  static updateShareLink(
    token: string,
    options: {
      isActive?: boolean;
      maxViews?: number;
      allowDownload?: boolean;
      showWatermark?: boolean;
    },
  ): boolean {
    const db = getServerDatabase();

    const link = db
      .prepare("SELECT id FROM share_links WHERE token = ? AND is_active = 1")
      .get(token) as { id: string } | undefined;

    if (!link) return false;

    if (options.isActive !== undefined) {
      db.prepare("UPDATE share_links SET is_active = ? WHERE token = ?").run(
        options.isActive ? 1 : 0,
        token,
      );
    }
    if (options.maxViews !== undefined) {
      db.prepare("UPDATE share_links SET max_views = ? WHERE token = ?").run(
        options.maxViews,
        token,
      );
    }
    if (options.allowDownload !== undefined) {
      db.prepare("UPDATE share_links SET allow_download = ? WHERE token = ?").run(
        options.allowDownload ? 1 : 0,
        token,
      );
    }
    if (options.showWatermark !== undefined) {
      db.prepare("UPDATE share_links SET show_watermark = ? WHERE token = ?").run(
        options.showWatermark ? 1 : 0,
        token,
      );
    }

    return true;
  }

  /**
   * 删除分享链接（软删除）
   */
  static deleteShareLink(token: string): void {
    const db = getServerDatabase();
    db.prepare("UPDATE share_links SET is_active = 0 WHERE token = ?").run(token);
  }
}
