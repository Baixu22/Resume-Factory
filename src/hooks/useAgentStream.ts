import { useState, useCallback, useRef } from "react";
import type { SSEEvent, SSEEventType } from "@/lib/agent/types";

export type AgentStreamStatus = "idle" | "running" | "done" | "error";

export interface AgentStreamState {
  status: AgentStreamStatus;
  currentStep: string;
  partialOutput: string;
  finalResult: unknown | null;
  error: string | null;
}

const INITIAL_STATE: AgentStreamState = {
  status: "idle",
  currentStep: "",
  partialOutput: "",
  finalResult: null,
  error: null,
};

export interface AgentRunParams {
  url: string;
  body: Record<string, unknown>;
}

/**
 * 通用 SSE 流 Hook，供所有 Agent Tool 的前端调用共享。
 *
 * 用法：
 * ```ts
 * const { status, currentStep, partialOutput, finalResult, error, run, cancel } = useAgentStream();
 *
 * await run({
 *   url: "/api/agent/copilot",
 *   body: { selection, instruction, resumeId, aiConfig },
 * });
 * ```
 */
export function useAgentStream() {
  const [state, setState] = useState<AgentStreamState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ ...prev, status: "idle" }));
  }, []);

  const run = useCallback(async (params: AgentRunParams) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({
      status: "running",
      currentStep: "initializing",
      partialOutput: "",
      finalResult: null,
      error: null,
    });

    try {
      const response = await fetch(params.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params.body),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          let event: SSEEvent;
          try {
            event = JSON.parse(line.slice(6)) as SSEEvent;
          } catch {
            continue;
          }
          handleEvent(event, setState);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setState((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : String(err),
      }));
    }
  }, []);

  return { ...state, run, cancel };
}

function handleEvent(
  event: SSEEvent,
  setState: React.Dispatch<React.SetStateAction<AgentStreamState>>
) {
  const type = event.type as SSEEventType;

  switch (type) {
    case "step":
      setState((prev) => ({
        ...prev,
        currentStep: String((event.data as Record<string, unknown>)?.message ?? ""),
      }));
      break;

    case "delta":
      setState((prev) => ({
        ...prev,
        partialOutput: prev.partialOutput + String((event.data as Record<string, unknown>)?.text ?? ""),
      }));
      break;

    case "retry":
      setState((prev) => ({
        ...prev,
        currentStep: `retrying (${(event.data as Record<string, unknown>)?.reason ?? ""})`,
      }));
      break;

    case "done":
      setState((prev) => ({
        ...prev,
        status: "done",
        currentStep: "done",
        finalResult: event.data,
      }));
      break;

    case "error":
      setState((prev) => ({
        ...prev,
        status: "error",
        error: String((event.data as Record<string, unknown>)?.message ?? "Unknown error"),
      }));
      break;

    default:
      break;
  }
}
