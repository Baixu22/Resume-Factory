import { createFileRoute } from "@tanstack/react-router";
import { createSSEResponse } from "@/lib/agent/sseStream";
import { parseBody, CompareVersionsBodySchema } from "@/lib/agent/validation";
import { internalError } from "@/lib/agent/apiError";
import { callAIForJSON } from "@/lib/agent/callAI";
import { buildCompareVersionsPrompt } from "@/lib/ai/prompts/compare-versions";

const SYSTEM_PROMPT =
  "你是世界顶级简历评审专家，只返回严格 JSON 格式的数据，不包含任何 markdown 标记。";

export const Route = createFileRoute("/api/agent/compare-versions")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.json().catch(() => null);
        const parsed = parseBody(CompareVersionsBodySchema, raw);
        if (!parsed.success) return parsed.response;

        const { versionA, versionB, context, selectedModel, aiConfig } = parsed.data;

        try {
          return createSSEResponse(async (emit) => {
            emit({ type: "step", data: { message: "正在对比两个版本...", progress: 30 } });

            const result = await callAIForJSON({
              prompt: buildCompareVersionsPrompt({ versionA, versionB, context }),
              systemPrompt: SYSTEM_PROMPT,
              aiConfig,
              selectedModel,
              temperature: 0.2,
            });

            emit({ type: "step", data: { message: "分析完成，生成报告...", progress: 90 } });
            emit({ type: "done", data: JSON.parse(result) });
          });
        } catch (err) {
          return internalError(err, "CompareVersions");
        }
      },
    },
  },
});
