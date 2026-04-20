import { createFileRoute } from "@tanstack/react-router";
import { AI_MODEL_CONFIGS } from "@/config/ai";
import { formatGeminiErrorMessage, getGeminiModelInstance } from "@/lib/server/gemini";
import { parseBody, BulletEnhanceBodySchema } from "@/lib/agent/validation";
import { buildBulletEnhancePrompt } from "@/lib/ai/prompts/bullet-enhance";

const SYSTEM_PROMPT =
  "你是世界顶级简历写作专家，直接输出改写后的 Markdown 内容，不含任何解释或标题。";

export const Route = createFileRoute("/api/agent/bullet-enhance")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const raw = await request.json().catch(() => null);
          const parsed = parseBody(BulletEnhanceBodySchema, raw);
          if (!parsed.success) return parsed.response;

          const { content, mode, industry, apiKey, model, modelType, apiEndpoint } = parsed.data;

          const userPrompt = buildBulletEnhancePrompt({ content, mode, industry });
          const modelConfig = AI_MODEL_CONFIGS[modelType];
          if (!modelConfig) throw new Error("Invalid model type");

          const encoder = new TextEncoder();

          if (modelType === "gemini") {
            const modelInstance = getGeminiModelInstance({
              apiKey,
              model: model || "gemini-flash-latest",
              systemInstruction: SYSTEM_PROMPT,
              generationConfig: { temperature: 0.4 },
            });
            const stream = new ReadableStream({
              async start(controller) {
                try {
                  const result = await modelInstance.generateContentStream(userPrompt);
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
              headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
          }

          const aiResponse = await fetch(modelConfig.url(apiEndpoint), {
            method: "POST",
            headers: modelConfig.headers(apiKey),
            body: JSON.stringify({
              model: modelConfig.requiresModelId ? model : modelConfig.defaultModel,
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userPrompt },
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
                    } catch { /* ignore */ }
                  }
                }
              } catch (err) { controller.error(err); }
            },
          });

          return new Response(stream, {
            headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
          });
        } catch (error) {
          return Response.json({ error: formatGeminiErrorMessage(error) }, { status: 500 });
        }
      },
    },
  },
});
