import type { AgentContext, SSEEvent, ToolResult } from "./types";

/**
 * 所有 AI Agent Tool 的抽象基类。
 *
 * 子类只需实现：
 *   - name        → Tool 唯一标识（用于日志 / SSE retry 事件）
 *   - timeoutMs   → 单次执行超时时间
 *   - validate()  → 用 zod 解析原始输入，类型不合法时直接抛出
 *   - execute()   → 实际 AI 调用逻辑，通过 emit 推送 SSE 事件
 *
 * run() 负责编排：validate → execute → 单次重试（confidence < 0.7）
 */
export abstract class AgentToolBase<TInput, TOutput> {
  abstract readonly name: string;
  abstract readonly timeoutMs: number;

  abstract validate(input: unknown): TInput;

  abstract execute(
    input: TInput,
    ctx: AgentContext,
    emit: (event: SSEEvent) => void
  ): Promise<ToolResult<TOutput>>;

  async run(
    rawInput: unknown,
    ctx: AgentContext,
    emit: (event: SSEEvent) => void
  ): Promise<ToolResult<TOutput>> {
    const input = this.validate(rawInput);

    let result = await this.executeWithTimeout(input, ctx, emit);

    if (!result.success || result.confidence < 0.7) {
      emit({
        type: "retry",
        data: {
          tool: this.name,
          reason: "low_confidence",
          confidence: result.confidence,
        },
      });
      result = await this.executeWithTimeout(input, ctx, emit);
    }

    return result;
  }

  private executeWithTimeout(
    input: TInput,
    ctx: AgentContext,
    emit: (event: SSEEvent) => void
  ): Promise<ToolResult<TOutput>> {
    return Promise.race([
      this.execute(input, ctx, emit),
      new Promise<ToolResult<TOutput>>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Tool "${this.name}" timed out after ${this.timeoutMs}ms`)),
          this.timeoutMs
        )
      ),
    ]);
  }
}
