"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useDatabase } from "@/components/DatabaseProvider";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import { VisitService } from "@/lib/services/VisitService";
import { SyncService } from "@/lib/services/SyncService";
import { saveClientDatabase, scheduleSave } from "@/lib/database/client/init";
import type { ResumeVersion } from "@/lib/database/shared/types";
import type { FullSyncResult, SyncPhase } from "@/lib/sync";
import { createEmptySyncResult } from "@/lib/sync";

const SYNC_INTERVAL = 5 * 60 * 1000; // 5 分钟
const BEACON_SYNC_THRESHOLD = 10; // 未同步版本超过此数才 sendBeacon

interface UseResumeSyncReturn {
  /** 当前同步阶段 */
  phase: SyncPhase;
  /** 是否正在同步 */
  syncing: boolean;
  /** 上次同步时间 */
  lastSyncAt: string | null;
  /** 待同步数量 */
  pendingCount: number;
  /** 上次同步结果 */
  lastResult: FullSyncResult | null;
  /** 错误信息 */
  error: string | null;
  /** 是否在线 */
  online: boolean;
  /** 手动触发完整同步 */
  sync: () => Promise<FullSyncResult>;
  /** 创建新版本 */
  createVersion: (
    resumeId: string,
    content: string,
    previousContent?: string,
    changeSummary?: string,
  ) => ResumeVersion | null;
  /** 获取版本历史 */
  getVersionHistory: (resumeId: string, limit?: number) => ResumeVersion[];
  /** 获取未同步数量 */
  getUnsyncedCount: () => number;
  /** 重试失败的同步 */
  retryFailed: () => void;
}

export function useResumeSync(): UseResumeSyncReturn {
  const { dbReady, deviceUuid } = useDatabase();
  const activeResume = useResumeStore((s) => s.activeResume);

  const [phase, setPhase] = useState<SyncPhase>("idle");
  const [syncing, setSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastResult, setLastResult] = useState<FullSyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);

  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const syncingRef = useRef(false);
  const previousContentRef = useRef<string>("");

  // ---- 网络状态监听 ----

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      // 网络恢复时自动同步
      if (dbReady && deviceUuid && !syncingRef.current) {
        sync();
      }
    };
    const handleOffline = () => {
      setOnline(false);
    };

    setOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [dbReady, deviceUuid]);

  // ---- 核心同步方法 ----

  const sync = useCallback(async (): Promise<FullSyncResult> => {
    if (!dbReady || !deviceUuid || syncingRef.current) {
      return createEmptySyncResult();
    }

    syncingRef.current = true;
    setSyncing(true);
    setPhase("pushing");
    setError(null);

    try {
      const result = await SyncService.fullSync(deviceUuid);
      setPhase(result.phase);
      setLastResult(result);
      setLastSyncAt(new Date().toISOString());
      setPendingCount(0);

      if (result.errors.length > 0) {
        setError(result.errors.join("; "));
      }

      return result;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Sync failed";
      setError(errMsg);
      setPhase("error");
      return { ...createEmptySyncResult(), phase: "error", errors: [errMsg] };
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [dbReady, deviceUuid]);

  // ---- 版本操作 ----

  const createVersion = useCallback(
    (
      resumeId: string,
      content: string,
      previousContent?: string,
      changeSummary?: string,
    ): ResumeVersion | null => {
      if (!dbReady) return null;
      try {
        const version = ResumeVersionService.createVersion(
          resumeId,
          content,
          previousContent,
          changeSummary,
        );
        scheduleSave();
        setPendingCount((prev) => prev + 1);

        // 将同步操作入队
        SyncService.getQueue().enqueue("push_version", {
          uuid: deviceUuid,
          resumeId,
          password: undefined,
        });

        return version;
      } catch (err) {
        console.error("[useResumeSync] Failed to create version:", err);
        return null;
      }
    },
    [dbReady, deviceUuid],
  );

  const getVersionHistory = useCallback(
    (resumeId: string, limit: number = 20): ResumeVersion[] => {
      if (!dbReady) return [];
      try {
        return ResumeVersionService.getVersionHistory(resumeId, limit);
      } catch (err) {
        console.error("[useResumeSync] Failed to get version history:", err);
        return [];
      }
    },
    [dbReady],
  );

  const getUnsyncedCount = useCallback((): number => {
    if (!dbReady) return 0;
    try {
      return ResumeVersionService.getUnsyncedVersions().length;
    } catch {
      return 0;
    }
  }, [dbReady]);

  const retryFailed = useCallback(() => {
    SyncService.getQueue().retryAll();
  }, []);

  // ---- 自动同步 ----

  useEffect(() => {
    if (!dbReady) return;
    setPendingCount(getUnsyncedCount());
  }, [dbReady, getUnsyncedCount]);

  // 定时同步
  useEffect(() => {
    if (!dbReady || !deviceUuid) return;

    timerRef.current = setInterval(() => {
      if (!syncingRef.current && navigator.onLine) {
        sync();
      }
    }, SYNC_INTERVAL);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [dbReady, deviceUuid, sync]);

  // ---- 页面关闭时同步 ----

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!dbReady || !deviceUuid || syncingRef.current) return;

      try {
        const unsyncedVersions = ResumeVersionService.getUnsyncedVersions();
        if (unsyncedVersions.length >= BEACON_SYNC_THRESHOLD && deviceUuid) {
          const resumeMap = new Map<string, ResumeVersion[]>();
          for (const ver of unsyncedVersions) {
            const list = resumeMap.get(ver.resume_id) || [];
            list.push(ver);
            resumeMap.set(ver.resume_id, list);
          }

          const storeResumes = useResumeStore.getState().resumes;

          const resumes = Array.from(resumeMap.entries()).map(([id, versions]) => ({
            id,
            title: storeResumes[id]?.title || "Untitled",
            currentVersion: Math.max(...versions.map((v) => v.version)),
            localVersions: versions.map((v) => ({
              version: v.version,
              content: v.content,
              diff: v.diff || undefined,
              changeSummary: v.change_summary || undefined,
              createdAt: v.created_at,
            })),
          }));

          const blob = new Blob(
            [JSON.stringify({ uuid: deviceUuid, resumes })],
            { type: "application/json" },
          );
          navigator.sendBeacon("/api/resume/sync", blob);
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dbReady, deviceUuid]);

  // ---- Zustand 镜像层：简历变更时自动创建版本 ----

  useEffect(() => {
    if (!activeResume || !dbReady || !deviceUuid) return;

    const currentContent = JSON.stringify(activeResume);
    const previousContent = previousContentRef.current;

    // 首次加载或内容没变化时不创建版本
    if (!previousContent || previousContent === currentContent) {
      previousContentRef.current = currentContent;
      return;
    }

    // 防抖：只在内容变化超过 5 秒后才创建版本
    const debounceTimer = setTimeout(() => {
      const nowContent = JSON.stringify(useResumeStore.getState().activeResume || {});
      if (nowContent !== previousContentRef.current) {
        // 内容仍在变化中，创建版本
        try {
          ResumeVersionService.createVersion(
            activeResume.id,
            nowContent,
            previousContentRef.current,
            "自动保存",
          );
          saveClientDatabase();
          previousContentRef.current = nowContent;
          setPendingCount((prev) => prev + 1);
        } catch (err) {
          console.error("[useResumeSync] Auto version failed:", err);
        }
      }
    }, 5000);

    return () => clearTimeout(debounceTimer);
  }, [activeResume, dbReady, deviceUuid]);

  return {
    phase,
    syncing,
    lastSyncAt,
    pendingCount,
    lastResult,
    error,
    online,
    sync,
    createVersion,
    getVersionHistory,
    getUnsyncedCount,
    retryFailed,
  };
}
