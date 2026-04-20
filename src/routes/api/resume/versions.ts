import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { mapResumeVersion } from "@/lib/database/shared/utils";

export const Route = createFileRoute("/api/resume/versions")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const { searchParams } = new URL(request.url);
          const resumeId = searchParams.get("resumeId");
          const limit = parseInt(searchParams.get("limit") || "20", 10);
          const offset = parseInt(searchParams.get("offset") || "0", 10);

          if (!resumeId) {
            return Response.json(
              { error: "resumeId parameter is required" },
              { status: 400 },
            );
          }

          // 获取总数
          const totalResult = db
            .prepare("SELECT COUNT(*) as total FROM resume_versions WHERE resume_id = ? AND is_deleted = 0")
            .get(resumeId) as { total: number };

          // 获取版本列表
          const versions = db
            .prepare(
              "SELECT * FROM resume_versions WHERE resume_id = ? AND is_deleted = 0 ORDER BY version DESC LIMIT ? OFFSET ?",
            )
            .all(resumeId, limit, offset) as Record<string, unknown>[];

          return Response.json({
            success: true,
            data: {
              versions: versions.map(mapResumeVersion),
              total: totalResult.total,
            },
          });
        } catch (error) {
          console.error("Resume versions error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
