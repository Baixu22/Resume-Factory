import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { verifyPassword } from "@/lib/crypto/password";

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 分钟

export const Route = createFileRoute("/api/resume/share/$token")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const token = params.token;
          if (!token) {
            return Response.json(
              { error: "Token is required" },
              { status: 400 },
            );
          }

          const { searchParams } = new URL(request.url);
          const password = searchParams.get("pwd") || undefined;

          const link = db
            .prepare("SELECT * FROM share_links WHERE token = ? AND is_active = 1")
            .get(token) as Record<string, unknown> | undefined;

          if (!link) {
            return Response.json({
              success: false,
              error: "not_found",
            }, { status: 404 });
          }

          // 检查过期时间
          const expiresAt = link.expires_at as string | null;
          if (expiresAt && new Date(expiresAt) < new Date()) {
            return Response.json({
              success: false,
              error: "expired",
            }, { status: 410 });
          }

          // 检查访问次数
          const maxViews = link.max_views as number | null;
          const currentViews = link.current_views as number;
          if (maxViews && currentViews >= maxViews) {
            return Response.json({
              success: false,
              error: "max_views",
            }, { status: 403 });
          }

          // 检查密码
          const passwordHash = link.password_hash as string | null;
          if (passwordHash) {
            // 先检查是否处于锁定期
            const lockedUntil = link.locked_until as string | null;
            if (lockedUntil && new Date(lockedUntil) > new Date()) {
              return Response.json(
                { success: false, error: "rate_limited" },
                { status: 429 },
              );
            }

            if (!password) {
              return Response.json({
                success: false,
                error: "password_required",
              }, { status: 401 });
            }

            const valid = await verifyPassword(password, passwordHash);
            if (!valid) {
              const newAttempts = ((link.failed_attempts as number | null) || 0) + 1;
              if (newAttempts >= MAX_ATTEMPTS) {
                const lockUntil = new Date(Date.now() + LOCK_DURATION_MS).toISOString();
                db.prepare(
                  "UPDATE share_links SET failed_attempts = ?, locked_until = ? WHERE id = ?",
                ).run(newAttempts, lockUntil, link.id);
              } else {
                db.prepare(
                  "UPDATE share_links SET failed_attempts = ? WHERE id = ?",
                ).run(newAttempts, link.id);
              }
              return Response.json({
                success: false,
                error: "password_required",
              }, { status: 401 });
            }

            // 密码正确，重置失败计数
            db.prepare(
              "UPDATE share_links SET failed_attempts = 0, locked_until = NULL WHERE id = ?",
            ).run(link.id);
          }

          // 获取简历内容（先校验简历存在，再递增计数）
          const resumeId = link.resume_id as string;
          const resume = db
            .prepare("SELECT id, title FROM resumes WHERE id = ? AND is_deleted = 0")
            .get(resumeId) as { id: string; title: string | null } | undefined;

          if (!resume) {
            return Response.json({
              success: false,
              error: "not_found",
            }, { status: 404 });
          }

          // 获取最新版本内容
          const latestVersion = db
            .prepare(
              "SELECT content FROM resume_versions WHERE resume_id = ? AND is_deleted = 0 ORDER BY version DESC LIMIT 1",
            )
            .get(resumeId) as { content: string } | undefined;

          // 简历数据确认完整后再递增访问计数
          db.prepare(
            "UPDATE share_links SET current_views = current_views + 1 WHERE id = ?",
          ).run(link.id);

          return Response.json({
            success: true,
            data: {
              resume: {
                id: resume.id,
                title: resume.title,
                content: latestVersion?.content || "",
              },
              watermark: link.show_watermark ? {
                text: "Shared via Resume Factory",
                position: "bottom-right",
              } : undefined,
              allowDownload: !!(link.allow_download),
            },
          });
        } catch (error) {
          console.error("Share access error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
