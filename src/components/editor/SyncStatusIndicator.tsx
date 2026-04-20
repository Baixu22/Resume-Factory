"use client";

import { useTranslations } from "@/i18n/compat/client";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Cloud,
  CloudOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SyncPhase } from "@/lib/sync";

interface SyncStatusIndicatorProps {
  phase: SyncPhase;
  syncing: boolean;
  online: boolean;
  pendingCount: number;
  error: string | null;
  lastSyncAt: string | null;
  onRetry?: () => void;
}

export function SyncStatusIndicator({
  phase,
  syncing,
  online,
  pendingCount,
  error,
  lastSyncAt,
  onRetry,
}: SyncStatusIndicatorProps) {
  const t = useTranslations("sync");

  const getStatusConfig = () => {
    if (!online) {
      return {
        icon: CloudOff,
        color: "text-muted-foreground",
        label: t("offline"),
        description: t("offlineDesc"),
      };
    }

    if (error) {
      return {
        icon: AlertCircle,
        color: "text-red-500",
        label: t("syncError"),
        description: error,
        action: onRetry ? { label: t("retry"), onClick: onRetry } : undefined,
      };
    }

    if (syncing) {
      const labels: Record<SyncPhase, string> = {
        idle: t("idle"),
        pushing: t("pushing"),
        pulling: t("pulling"),
        resolving: t("resolving"),
        completed: t("completed"),
        error: t("syncError"),
      };
      return {
        icon: Loader2,
        color: "text-blue-500",
        label: labels[phase] || t("syncing"),
        description: t("syncingDesc"),
        spinning: true,
      };
    }

    if (pendingCount > 0) {
      return {
        icon: RefreshCw,
        color: "text-amber-500",
        label: t("pending"),
        description: t("pendingCount", { count: pendingCount }),
      };
    }

    return {
      icon: CheckCircle2,
      color: "text-green-500",
      label: t("synced"),
      description: lastSyncAt
        ? t("lastSync", { time: formatTimeAgo(lastSyncAt, t) })
        : t("syncedDesc"),
    };
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs",
              "hover:bg-accent transition-colors",
              config.color,
            )}
            onClick={config.action?.onClick}
          >
            <Icon
              className={cn("h-3.5 w-3.5", config.spinning && "animate-spin")}
            />
            <span className="hidden sm:inline">{config.label}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          <p>{config.description}</p>
          {config.action && (
            <button
              onClick={config.action.onClick}
              className="text-primary underline mt-1"
            >
              {config.action.label}
            </button>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function formatTimeAgo(
  isoString: string,
  t: ReturnType<typeof useTranslations>,
): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return t("justNow");
    if (diffMins < 60) return t("minutesAgo", { count: diffMins });
    if (diffHours < 24) return t("hoursAgo", { count: diffHours });
    return date.toLocaleDateString();
  } catch {
    return isoString;
  }
}
