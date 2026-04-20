import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { generateId } from "@/lib/crypto/uuid";
import { hashPassword, verifyPassword } from "@/lib/crypto/password";
import { mapShareLink } from "@/lib/database/shared/utils";

export const Route = createFileRoute("/api/resume/share")({
  server: {
    handlers: {
      // 创建分享链接
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const { resumeId, password, expiresIn, maxViews, allowDownload, showWatermark, createdBy } = body as {
            resumeId: string;
            password?: string;
            expiresIn?: number;
            maxViews?: number;
            allowDownload?: boolean;
            showWatermark?: boolean;
            createdBy?: string;
          };

          if (!resumeId) {
            return Response.json(
              { error: "resumeId is required" },
              { status: 400 },
            );
          }

          // 确认简历存在
          const resume = db
            .prepare("SELECT id FROM resumes WHERE id = ? AND is_deleted = 0")
            .get(resumeId) as { id: string } | undefined;

          if (!resume) {
            return Response.json(
              { error: "Resume not found" },
              { status: 404 },
            );
          }

          const id = generateId();
          const token = generateId().replace(/-/g, "") + generateId().replace(/-/g, "");
          const passwordHash = password ? await hashPassword(password) : null;
          const expiresAt = expiresIn
            ? new Date(Date.now() + expiresIn * 1000).toISOString()
            : null;

          db.prepare(
            "INSERT INTO share_links (id, resume_id, token, password_hash, expires_at, max_views, allow_download, show_watermark, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          ).run(
            id,
            resumeId,
            token,
            passwordHash,
            expiresAt,
            maxViews || null,
            allowDownload ? 1 : 0,
            showWatermark !== false ? 1 : 0,
            createdBy || null,
          );

          const shareUrl = `/share/${token}`;

          return Response.json({
            success: true,
            data: {
              token,
              shareUrl,
              expiresAt,
            },
          });
        } catch (error) {
          console.error("Share create error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },

      // 查询分享链接列表
      GET: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const { searchParams } = new URL(request.url);
          const resumeId = searchParams.get("resumeId");

          if (!resumeId) {
            return Response.json(
              { error: "resumeId parameter is required" },
              { status: 400 },
            );
          }

          const links = db
            .prepare("SELECT * FROM share_links WHERE resume_id = ? AND is_active = 1 ORDER BY created_at DESC")
            .all(resumeId) as Record<string, unknown>[];

          return Response.json({
            success: true,
            data: links.map(mapShareLink),
          });
        } catch (error) {
          console.error("Share list error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },

      // 更新分享链接配置
      PATCH: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const { token, isActive, maxViews, allowDownload, showWatermark } = body as {
            token: string;
            isActive?: boolean;
            maxViews?: number;
            allowDownload?: boolean;
            showWatermark?: boolean;
          };

          if (!token) {
            return Response.json(
              { error: "token is required" },
              { status: 400 },
            );
          }

          const link = db
            .prepare("SELECT id FROM share_links WHERE token = ? AND is_active = 1")
            .get(token) as { id: string } | undefined;

          if (!link) {
            return Response.json(
              { error: "Share link not found" },
              { status: 404 },
            );
          }

          if (isActive !== undefined) {
            db.prepare("UPDATE share_links SET is_active = ? WHERE token = ?").run(isActive ? 1 : 0, token);
          }
          if (maxViews !== undefined) {
            db.prepare("UPDATE share_links SET max_views = ? WHERE token = ?").run(maxViews, token);
          }
          if (allowDownload !== undefined) {
            db.prepare("UPDATE share_links SET allow_download = ? WHERE token = ?").run(allowDownload ? 1 : 0, token);
          }
          if (showWatermark !== undefined) {
            db.prepare("UPDATE share_links SET show_watermark = ? WHERE token = ?").run(showWatermark ? 1 : 0, token);
          }

          return Response.json({ success: true });
        } catch (error) {
          console.error("Share update error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },

      // 删除分享链接
      DELETE: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const { searchParams } = new URL(request.url);
          const token = searchParams.get("token");

          if (!token) {
            return Response.json(
              { error: "token parameter is required" },
              { status: 400 },
            );
          }

          db.prepare("UPDATE share_links SET is_active = 0 WHERE token = ?").run(token);

          return Response.json({ success: true });
        } catch (error) {
          console.error("Share delete error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
