"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useDatabase } from "@/components/DatabaseProvider";
import { useResumeStore } from "@/store/useResumeStore";
import { ResumeVersionService } from "@/lib/services/ResumeVersionService";
import { saveClientDatabase, scheduleSave } from "@/lib/database/client/init";
import type { ChangeSummary } from "@/lib/database/shared/types";

/**
 * 自动定时快照 Hook
 *
 * 功能：
 * 1. 定时自动创建版本快照（默认 10 分钟）
 * 2. 简历内容变化时自动记录前一次内容用于 diff
 * 3. 手动触发快照
 * 4. 返回快照状态和操作方法
 */

interface UseAutoSnapshotReturn {
  /** 上次自动快照时间 */
  lastSnapshotAt: string | null;
  /** 自动快照是否启用 */
  autoSnapshotEnabled: boolean;
  /** 切换自动快照启用状态 */
  toggleAutoSnapshot: () => void;
  /** 手动创建快照 */
  manualSnapshot: () => void;
  /** 自动快照间隔（分钟） */
  snapshotIntervalMinutes: number;
  /** 设置自动快照间隔 */
  setSnapshotInterval: (minutes: number) => void;
}

const DEFAULT_INTERVAL_MINUTES = 10;
const STORAGE_KEY_PREFIX = "auto-snapshot-config-";

export function useAutoSnapshot(resumeId: string): UseAutoSnapshotReturn {
  const { dbReady } = useDatabase();
  const { activeResume } = useResumeStore();

  const [lastSnapshotAt, setLastSnapshotAt] = useState<string | null>(null);
  const [autoSnapshotEnabled, setAutoSnapshotEnabled] = useState(true);
  const [snapshotIntervalMinutes, setSnapshotIntervalMinutes] = useState(DEFAULT_INTERVAL_MINUTES);

  // 前一次内容的引用（用于 diff）
  const previousContentRef = useRef<string>("");
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const lastSnapshotTimeRef = useRef<number>(Date.now());

  // 从 localStorage 加载配置
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${resumeId}`);
      if (stored) {
        const config = JSON.parse(stored);
        setAutoSnapshotEnabled(config.enabled ?? true);
        setSnapshotIntervalMinutes(config.intervalMinutes ?? DEFAULT_INTERVAL_MINUTES);
      }
    } catch {
      // ignore
    }
  }, [resumeId]);

  // 保存配置到 localStorage
  const saveConfig = useCallback(() => {
    try {
      localStorage.setItem(
        `${STORAGE_KEY_PREFIX}${resumeId}`,
        JSON.stringify({
          enabled: autoSnapshotEnabled,
          intervalMinutes: snapshotIntervalMinutes,
        }),
      );
    } catch {
      // ignore
    }
  }, [resumeId, autoSnapshotEnabled, snapshotIntervalMinutes]);

  // 手动创建快照
  const manualSnapshot = useCallback(() => {
    if (!dbReady || !resumeId || !activeResume) return;

    try {
      const currentContent = JSON.stringify(activeResume);
      ResumeVersionService.createVersion(
        resumeId,
        currentContent,
        previousContentRef.current || undefined,
        "手动快照",
      );
      saveClientDatabase();

      previousContentRef.current = currentContent;
      lastSnapshotTimeRef.current = Date.now();
      setLastSnapshotAt(new Date().toISOString());
    } catch (err) {
      console.error("[useAutoSnapshot] Manual snapshot failed:", err);
    }
  }, [dbReady, resumeId, activeResume]);

  // 自动快照检查
  const checkAndSnapshot = useCallback(() => {
    if (!dbReady || !resumeId || !activeResume || !autoSnapshotEnabled) return;

    const currentContent = JSON.stringify(activeResume);
    const hasChanged = previousContentRef.current && previousContentRef.current !== currentContent;

    if (hasChanged) {
      try {
        // 对比 DB 最新版本内容，防止与 useResumeSync 的防抖快照重复创建
        const latestVersions = ResumeVersionService.getVersionHistory(resumeId, 1);
        if (latestVersions.length > 0 && latestVersions[0].content === currentContent) {
          previousContentRef.current = currentContent;
          return;
        }

        ResumeVersionService.createVersion(
          resumeId,
          currentContent,
          previousContentRef.current || undefined,
          "自动快照",
        );
        scheduleSave();

        previousContentRef.current = currentContent;
        lastSnapshotTimeRef.current = Date.now();
        setLastSnapshotAt(new Date().toISOString());
      } catch (err) {
        console.error("[useAutoSnapshot] Auto snapshot failed:", err);
      }
    }
  }, [dbReady, resumeId, activeResume, autoSnapshotEnabled]);

  // 定时器
  useEffect(() => {
    if (!autoSnapshotEnabled || !dbReady) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = undefined;
      }
      return;
    }

    const intervalMs = snapshotIntervalMinutes * 60 * 1000;
    timerRef.current = setInterval(checkAndSnapshot, intervalMs);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [autoSnapshotEnabled, dbReady, snapshotIntervalMinutes, checkAndSnapshot]);

  // 更新 previousContent 引用
  useEffect(() => {
    if (activeResume) {
      const content = JSON.stringify(activeResume);
      // 如果之前没有记录，初始化
      if (!previousContentRef.current) {
        previousContentRef.current = content;
      }
    }
  }, [activeResume]);

  // 保存配置变更
  useEffect(() => {
    saveConfig();
  }, [saveConfig]);

  const toggleAutoSnapshot = useCallback(() => {
    setAutoSnapshotEnabled((prev) => !prev);
  }, []);

  const setSnapshotInterval = useCallback((minutes: number) => {
    setSnapshotIntervalMinutes(minutes);
  }, []);

  return {
    lastSnapshotAt,
    autoSnapshotEnabled,
    toggleAutoSnapshot,
    manualSnapshot,
    snapshotIntervalMinutes,
    setSnapshotInterval,
  };
}
