import type { AIValidationContext } from "@/config/ai";

/**
 * 每次 Agent Tool 调用时传入的上下文，由前端从 store 组装并随请求发送。
 */
export interface AgentContext {
  resumeId: string;
  resumeContent: string;
  targetRole?: string;
  jdText?: string;
  rejectedSuggestions: string[];
  aiConfig: AIValidationContext;
}

/**
 * SSE 事件类型：
 * - step   → 工具执行阶段更新（如 "extracting" / "matching"）
 * - delta  → 流式文本增量（Copilot 场景）
 * - retry  → 低置信度触发单次重试
 * - done   → 工具执行完成，data 为最终结果
 * - error  → 执行失败，data 为错误信息
 */
export type SSEEventType = "step" | "delta" | "retry" | "done" | "error";

export interface SSEEvent<T = unknown> {
  type: SSEEventType;
  data: T;
}

/**
 * 所有 Agent Tool 的统一返回结构。
 * confidence 由 AI 在 Prompt 中自评（0-1），< 0.7 时 AgentToolBase.run() 触发单次重试。
 */
export interface ToolResult<T = unknown> {
  success: boolean;
  data: T;
  confidence: number;
  versionId?: string;
}
