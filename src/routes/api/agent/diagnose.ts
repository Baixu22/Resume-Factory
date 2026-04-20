import { createFileRoute } from "@tanstack/react-router";
import { createSSEResponse } from "@/lib/agent/sseStream";
import { ResumeDiagnoseService } from "@/lib/services/ResumeDiagnoseService";
import { parseBody, DiagnoseBodySchema } from "@/lib/agent/validation";
import { internalError } from "@/lib/agent/apiError";

export const Route = createFileRoute("/api/agent/diagnose")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.json().catch(() => null);
        const parsed = parseBody(DiagnoseBodySchema, raw);
        if (!parsed.success) return parsed.response;

        const { resumeContent, selectedModel, aiConfig } = parsed.data;

        try {
          return createSSEResponse(async (emit) => {
            emit({ type: "step", data: { message: "正在分析简历结构...", progress: 20 } });

            const report = await ResumeDiagnoseService.diagnose(
              resumeContent,
              selectedModel,
              aiConfig,
            );

            emit({ type: "step", data: { message: "诊断完成，生成报告...", progress: 90 } });
            emit({ type: "done", data: report });
          });
        } catch (err) {
          return internalError(err, "Diagnose");
        }
      },
    },
  },
});
