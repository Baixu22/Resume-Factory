import { useState, useEffect, useCallback } from "react";
import { getUsageSummary, clearUsageHistory, type AIUsageSummary } from "@/lib/agent/usageTracking";

export function useAIUsage(days = 30) {
  const [summary, setSummary] = useState<AIUsageSummary | null>(null);

  const refresh = useCallback(() => {
    setSummary(getUsageSummary(days));
  }, [days]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const clear = useCallback(() => {
    clearUsageHistory();
    refresh();
  }, [refresh]);

  return { summary, refresh, clear };
}
