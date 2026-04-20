/**
 * 统一错误响应工具
 *
 * 所有 Agent 路由使用这些函数返回标准化错误，避免各路由自行构造 Response。
 */

export interface ApiErrorBody {
  error: string;
  details?: string;
  code?: string;
}

export function badRequest(message: string, details?: string): Response {
  return Response.json(
    { error: message, details } satisfies ApiErrorBody,
    { status: 400 },
  );
}

export function internalError(err: unknown, context = "Agent"): Response {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${context}] Internal error:`, err);
  return Response.json(
    { error: "Internal server error", details: message } satisfies ApiErrorBody,
    { status: 500 },
  );
}

export function unauthorized(message = "Unauthorized"): Response {
  return Response.json(
    { error: message } satisfies ApiErrorBody,
    { status: 401 },
  );
}

/**
 * 包裹 async route handler，捕获未处理异常并返回 500
 */
export function withErrorHandler(
  context: string,
  handler: (request: Request) => Promise<Response>,
): (args: { request: Request }) => Promise<Response> {
  return async ({ request }) => {
    try {
      return await handler(request);
    } catch (err) {
      return internalError(err, context);
    }
  };
}
