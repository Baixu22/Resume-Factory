import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { generateId } from "@/lib/crypto/uuid";
import { verifyPassword } from "@/lib/crypto/password";

export const Route = createFileRoute("/api/resume/sync")({
  server: {
    handlers: {
      /**
       * POST /api/resume/sync - 推送本地变更到服务端
       */
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const { uuid, password, resumes } = body as {
            uuid: string;
            password?: string;
            resumes: Array<{
              id: string;
              title?: string;
              currentVersion: number;
              localVersions: Array<{
                version: number;
                content: string;
                diff?: string;
                changeSummary?: string;
                createdAt: string;
              }>;
            }>;
          };

          if (!uuid) {
            return Response.json({ error: "uuid is required" }, { status: 400 });
          }

          // 验证二级密码
          const device = db
            .prepare("SELECT secondary_password_hash FROM device_bindings WHERE uuid = ? AND is_active = 1")
            .get(uuid) as { secondary_password_hash: string | null } | undefined;

          if (device?.secondary_password_hash) {
            if (!password) {
              return Response.json({ error: "Password required for this device" }, { status: 401 });
            }
            const valid = await verifyPassword(password, device.secondary_password_hash);
            if (!valid) {
              return Response.json({ error: "Invalid password" }, { status: 403 });
            }
          }

          if (!resumes || !Array.isArray(resumes) || resumes.length === 0) {
            return Response.json({ error: "resumes array is required" }, { status: 400 });
          }

          const conflicts: Array<{
            resumeId: string;
            localVersion: number;
            serverVersion: number;
            resolution: "local" | "server" | "merge";
          }> = [];
          const updatedResumes: Array<{ id: string; newVersion: number; content: string }> = [];
          let synced = 0;

          const syncTransaction = db.transaction(() => {
            for (const resume of resumes) {
              let existingResume = db
                .prepare("SELECT * FROM resumes WHERE id = ?")
                .get(resume.id) as { id: string; current_version: number } | undefined;

              if (!existingResume) {
                db.prepare(
                  "INSERT INTO resumes (id, uuid, title, current_version) VALUES (?, ?, ?, ?)",
                ).run(resume.id, uuid, resume.title || "Untitled", resume.currentVersion);
                existingResume = { id: resume.id, current_version: 0 };
              }

              for (const localVer of resume.localVersions) {
                const serverVersion = db
                  .prepare("SELECT version FROM resume_versions WHERE resume_id = ? AND version = ?")
                  .get(resume.id, localVer.version) as { version: number } | undefined;

                if (serverVersion) {
                  conflicts.push({
                    resumeId: resume.id,
                    localVersion: localVer.version,
                    serverVersion: localVer.version,
                    resolution: "server",
                  });
                } else {
                  const id = generateId();
                  db.prepare(
                    "INSERT INTO resume_versions (id, resume_id, version, content, diff, created_by, change_summary) VALUES (?, ?, ?, ?, ?, ?, ?)",
                  ).run(id, resume.id, localVer.version, localVer.content, localVer.diff || null, uuid, localVer.changeSummary || "Synced from client");
                  synced++;
                }
              }

              const maxVersion = db
                .prepare("SELECT MAX(version) as max_ver FROM resume_versions WHERE resume_id = ?")
                .get(resume.id) as { max_ver: number | null };

              if (maxVersion.max_ver && maxVersion.max_ver > existingResume.current_version) {
                db.prepare(
                  "UPDATE resumes SET current_version = ?, updated_at = datetime('now') WHERE id = ?",
                ).run(maxVersion.max_ver, resume.id);

                const latestContent = db
                  .prepare("SELECT content FROM resume_versions WHERE resume_id = ? AND version = ?")
                  .get(resume.id, maxVersion.max_ver) as { content: string } | undefined;

                if (latestContent) {
                  updatedResumes.push({ id: resume.id, newVersion: maxVersion.max_ver, content: latestContent.content });
                }
              }

              db.prepare(
                "INSERT INTO sync_records (id, device_uuid, sync_type, entity_type, entity_id) VALUES (?, ?, 'push', 'resume', ?)",
              ).run(generateId(), uuid, resume.id);
            }
          });

          syncTransaction();

          return Response.json({ success: true, synced, conflicts, updatedResumes });
        } catch (error) {
          console.error("Resume sync error:", error);
          return Response.json({ error: "Internal server error" }, { status: 500 });
        }
      },

      /**
       * GET /api/resume/sync - 拉取服务端更新到客户端
       * 查询参数: uuid, sinceVersion (可选)
       */
      GET: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const { searchParams } = new URL(request.url);
          const uuid = searchParams.get("uuid");
          const sinceVersion = searchParams.get("sinceVersion");

          if (!uuid) {
            return Response.json({ error: "uuid is required" }, { status: 400 });
          }

          const resumes = db
            .prepare("SELECT id, title, current_version FROM resumes WHERE uuid = ? AND is_deleted = 0")
            .all(uuid) as Array<{ id: string; title: string | null; current_version: number }>;

          const result: Array<{
            id: string;
            title: string | null;
            currentVersion: number;
            versions: Array<{
              version: number;
              content: string;
              diff: string | null;
              changeSummary: string | null;
              createdAt: string;
            }>;
          }> = [];

          for (const resume of resumes) {
            let query = "SELECT version, content, diff, change_summary, created_at FROM resume_versions WHERE resume_id = ? AND is_deleted = 0";
            const params: (string | number)[] = [resume.id];

            if (sinceVersion) {
              query += " AND version > ?";
              params.push(parseInt(sinceVersion, 10));
            }

            query += " ORDER BY version ASC LIMIT 50";

            const versions = db.prepare(query).all(...params) as Array<{
              version: number;
              content: string;
              diff: string | null;
              change_summary: string | null;
              created_at: string;
            }>;

            if (versions.length > 0) {
              result.push({
                id: resume.id,
                title: resume.title,
                currentVersion: resume.current_version,
                versions: versions.map((v) => ({
                  version: v.version,
                  content: v.content,
                  diff: v.diff,
                  changeSummary: v.change_summary,
                  createdAt: v.created_at,
                })),
              });
            }
          }

          return Response.json({ success: true, resumes: result });
        } catch (error) {
          console.error("Resume sync GET error:", error);
          return Response.json({ error: "Internal server error" }, { status: 500 });
        }
      },
    },
  },
});
