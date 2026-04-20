import { createFileRoute } from "@tanstack/react-router";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { AISnapshotService } from "@/lib/services/AISnapshotService";

export const Route = createFileRoute("/api/resume/ai-snapshot")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          initServerDatabase();
          const db = getServerDatabase();

          const body = await request.json();
          const {
            resumeId,
            previousContent,
            currentContent,
            // AI 配置（可选，有则用 AI，无则用本地降级）
            apiKey,
            model,
            modelType,
            apiEndpoint,
          } = body as {
            resumeId: string;
            previousContent: string;
            currentContent: string;
            apiKey?: string;
            model?: string;
            modelType?: string;
            apiEndpoint?: string;
          };

          if (!resumeId || !currentContent) {
            return Response.json(
              { error: "resumeId and currentContent are required" },
              { status: 400 },
            );
          }
          const prevContent = previousContent ?? "";

          let summary;

          // 优先使用 AI 模式（需要 apiKey + modelType）
          if (apiKey && modelType) {
            try {
              summary = await AISnapshotService.generateAISnapshotSummary(
                prevContent,
                currentContent,
                apiKey,
                model || "gemini-flash-latest",
                modelType,
                apiEndpoint,
              );
            } catch (aiError) {
              console.error("[AI] AI snapshot failed, falling back to local:", aiError);
              summary = AISnapshotService.generateSnapshotSummary(
                prevContent,
                currentContent,
                resumeId,
              );
            }
          } else {
            // 无 AI 配置，使用本地降级模式
            summary = AISnapshotService.generateSnapshotSummary(
              prevContent,
              currentContent,
              resumeId,
            );
          }

          // 保存 AI 摘要到最新版本记录
          try {
            const latestVersion = db
              .prepare(
                "SELECT id, version FROM resume_versions WHERE resume_id = ? AND is_deleted = 0 ORDER BY version DESC LIMIT 1",
              )
              .get(resumeId) as { id: string; version: number } | undefined;

            if (latestVersion) {
              summary.version = latestVersion.version;
              db.prepare(
                "UPDATE resume_versions SET change_summary = ? WHERE id = ?",
              ).run(JSON.stringify(summary), latestVersion.id);
            }
          } catch (err) {
            console.error("[AI] Failed to save snapshot summary:", err);
          }

          return Response.json({
            success: true,
            data: summary,
          });
        } catch (error) {
          console.error("AI snapshot error:", error);
          return Response.json(
            { error: "Internal server error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
