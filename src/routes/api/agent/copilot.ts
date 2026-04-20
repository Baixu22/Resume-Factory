import { createFileRoute } from "@tanstack/react-router";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { formatGeminiErrorMessage, getGeminiModelInstance } from "@/lib/server/gemini";
import { parseBody, CopilotBodySchema } from "@/lib/agent/validation";

type CopilotCommand = "impact" | "quantify" | "star" | "remove-ai" | "ats" | "custom";

const COMMAND_PROMPTS: Record<CopilotCommand, string> = {
  impact: `你是世界顶级简历写作顾问。请将以下简历内容改写得更有冲击力：
1. 用强力动词开头每个 bullet（如「主导」「推动」「构建」「优化」）
2. 突出结果和影响，而非职责描述
3. 去除模糊词（「负责」「参与」「协助」），改为具体行动
4. 保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,

  quantify: `你是世界顶级简历写作顾问。请将以下简历内容量化：
1. 为每条经历添加可信的数字指标（提升幅度、规模、时间、金额）
2. 若原文有数据基础可推断，请加上；无法推断的不要捏造
3. 推断数据须在结尾标注 [推断]
4. 保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,

  star: `你是世界顶级简历写作顾问。请将以下简历内容改写为 STAR 格式（情境-任务-行动-结果）：
1. Situation：简短描述背景/挑战
2. Task：你承担的任务/职责
3. Action：你采取的具体行动
4. Result：量化的结果
5. 每条 bullet 压缩在 2 句以内
6. 保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,

  "remove-ai": `你是世界顶级简历写作顾问。请将以下简历内容去除 AI 腔：
1. 去除过度堆砌的形容词（「卓越」「高效」「深度」「全面」等）
2. 去除空洞的总结句（「致力于」「具有强烈的」「热衷于」等）
3. 去除套话和官腔，改为具体、直接的陈述
4. 保持专业简洁的口吻
5. 保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,

  ats: `你是世界顶级简历写作顾问。请将以下简历内容优化为 ATS 友好格式：
1. 使用行业标准关键词和术语
2. 避免表格、特殊符号、图形描述
3. 技能和经验用清晰的关键词短语列举
4. 确保职位相关关键词自然出现
5. 保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,

  custom: `你是世界顶级简历写作顾问。请按照用户的自定义要求对以下简历内容进行改写。
保留原有 Markdown 格式结构。只返回改写后的 Markdown，不含解释。`,
};

export const Route = createFileRoute("/api/agent/copilot")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const raw = await request.json().catch(() => null);
          const parsed = parseBody(CopilotBodySchema, raw);
          if (!parsed.success) return parsed.response;

          const { content, command, customInstructions, apiKey, model, modelType, apiEndpoint } = parsed.data;

          const modelConfig = AI_MODEL_CONFIGS[modelType];
          if (!modelConfig) throw new Error("Invalid model type");

          let systemPrompt = COMMAND_PROMPTS[command] ?? COMMAND_PROMPTS.impact;
          if (command === "custom" && customInstructions?.trim()) {
            systemPrompt += `\n\n用户要求：${customInstructions.trim()}`;
          }

          const encoder = new TextEncoder();

          if (modelType === "gemini") {
            const modelInstance = getGeminiModelInstance({
              apiKey,
              model: model || "gemini-flash-latest",
              systemInstruction: systemPrompt,
              generationConfig: { temperature: 0.4 },
            });

            const stream = new ReadableStream({
              async start(controller) {
                try {
                  const result = await modelInstance.generateContentStream(content);
                  for await (const chunk of result.stream) {
                    const text = chunk.text();
                    if (text) controller.enqueue(encoder.encode(text));
                  }
                } catch (err) {
                  controller.error(err);
                  return;
                }
                controller.close();
              },
            });

            return new Response(stream, {
              headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                Connection: "keep-alive",
              },
            });
          }

          const aiResponse = await fetch(modelConfig.url(apiEndpoint), {
            method: "POST",
            headers: modelConfig.headers(apiKey),
            body: JSON.stringify({
              model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content },
              ],
              stream: true,
            }),
          });

          const stream = new ReadableStream({
            async start(controller) {
              if (!aiResponse.body) { controller.close(); return; }
              const reader = aiResponse.body.getReader();
              const decoder = new TextDecoder();
              try {
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) { controller.close(); break; }
                  const lines = decoder.decode(value).split("\n").filter((l) => l.trim());
                  for (const line of lines) {
                    if (line.includes("[DONE]") || !line.startsWith("data:")) continue;
                    try {
                      const delta = JSON.parse(line.slice(5)).choices?.[0]?.delta?.content;
                      if (delta) controller.enqueue(encoder.encode(delta));
                    } catch { /* ignore parse errors */ }
                  }
                }
              } catch (err) {
                controller.error(err);
              }
            },
          });

          return new Response(stream, {
            headers: {
              "Content-Type": "text/event-stream",
              "Cache-Control": "no-cache",
              Connection: "keep-alive",
            },
          });
        } catch (error) {
          return Response.json(
            { error: formatGeminiErrorMessage(error) },
            { status: 500 },
          );
        }
      },
    },
  },
});
