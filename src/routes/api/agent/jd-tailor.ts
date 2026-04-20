import { createFileRoute } from "@tanstack/react-router";
import { v4 as uuidv4 } from "uuid";
import { createSSEResponse } from "@/lib/agent/sseStream";
import { JDTailorService } from "@/lib/services/JDTailorService";
import { initServerDatabase, getServerDatabase } from "@/lib/database/server/init";
import { parseBody, JDTailorBodySchema } from "@/lib/agent/validation";
import { internalError } from "@/lib/agent/apiError";

export const Route = createFileRoute("/api/agent/jd-tailor")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.json().catch(() => null);
        const parsed = parseBody(JDTailorBodySchema, raw);
        if (!parsed.success) return parsed.response;

        const { jdText, resumeId, resumeContent, selectedModel, aiConfig } = parsed.data;

        return createSSEResponse(async (emit) => {
          emit({ type: "step", data: { message: "正在解析职位要求...", progress: 10 } });

          const jdRequirements = await JDTailorService.extractJDRequirements(
            jdText,
            selectedModel,
            aiConfig,
          );

          emit({
            type: "step",
            data: {
              message: `识别到 ${jdRequirements.hardSkills.length} 项技术要求，${jdRequirements.keywords.length} 个关键词`,
              progress: 35,
            },
          });

          const matchResult = await JDTailorService.matchResumeToJD(
            resumeContent,
            jdRequirements,
            selectedModel,
            aiConfig,
          );

          emit({
            type: "step",
            data: {
              message: `匹配分析完成，当前匹配度 ${matchResult.matchScore}%`,
              progress: 65,
            },
          });

          emit({ type: "step", data: { message: "正在优化简历内容...", progress: 70 } });

          const tailoredResult = await JDTailorService.tailorSections(
            resumeContent,
            matchResult,
            jdRequirements,
            selectedModel,
            aiConfig,
          );

          emit({ type: "step", data: { message: "内容优化完成，正在保存...", progress: 95 } });

          let jdMatchId: string | null = null;
          try {
            initServerDatabase();
            const db = getServerDatabase();
            jdMatchId = uuidv4();
            db.prepare(
              `INSERT INTO jd_matches (id, resume_id, jd_text, match_score, gap_analysis, tailored_content, created_at)
               VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
            ).run(
              jdMatchId,
              resumeId,
              jdText,
              matchResult.matchScore,
              JSON.stringify(matchResult.gaps),
              JSON.stringify(tailoredResult),
            );
          } catch (dbErr) {
            console.error("[JDTailor] DB save failed (non-fatal):", dbErr);
          }

          emit({
            type: "done",
            data: { jdMatchId, jdRequirements, matchResult, tailoredResult },
          });
        });
      },
    },
  },
});
