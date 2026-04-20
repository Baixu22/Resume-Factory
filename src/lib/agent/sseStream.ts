import type { SSEEvent } from "./types";

/**
 * 构造标准 SSE Response。
 *
 * 用法示例：
 * ```ts
 * return createSSEResponse(async (emit) => {
 *   emit({ type: "step", data: { message: "开始处理" } });
 *   const result = await someAICall();
 *   emit({ type: "done", data: result });
 * });
 * ```
 *
 * handler 抛出的任何异常都会被捕获并作为 error 事件推送，流随后关闭。
 */
export function createSSEResponse(
  handler: (emit: (event: SSEEvent) => void) => Promise<void>
): Response {
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      const emit = (event: SSEEvent) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
        );
      };

      try {
        await handler(emit);
      } catch (err) {
        emit({
          type: "error",
          data: {
            message: err instanceof Error ? err.message : String(err),
          },
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}

/**
 * 将单个 SSEEvent 序列化为 SSE 行。
 * 供测试或手动拼接场景使用。
 */
export function serializeSSEEvent(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}
