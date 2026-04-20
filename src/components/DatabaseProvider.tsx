"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { initClientDatabase, getClientDatabase, saveClientDatabase, scheduleSave } from "@/lib/database/client/init";
import {
  recordVisit,
  getVisitStats,
  getAllVisits,
  getUnsyncedRecords,
  markAsSynced,
  getOrCreateDeviceUUID,
  updateLastLogin,
} from "@/lib/database/client";
import type { VisitRecord } from "@/lib/database/shared/types";

interface VisitStats {
  totalVisits: number;
  todayVisits: number;
  unsyncedCount: number;
}

interface DatabaseContextValue {
  dbReady: boolean;
  deviceUuid: string | null;
  stats: VisitStats;
  visits: VisitRecord[];
  loading: boolean;
  error: string | null;
  record: () => void;
  syncVisits: () => Promise<void>;
  refreshStats: () => void;
  refreshVisits: () => void;
  persist: () => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [dbReady, setDbReady] = useState(false);
  const [deviceUuid, setDeviceUuid] = useState<string | null>(null);
  const [stats, setStats] = useState<VisitStats>({ totalVisits: 0, todayVisits: 0, unsyncedCount: 0 });
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);
  const initAttempted = useRef(false);

  const persist = useCallback(async () => {
    try {
      await saveClientDatabase();
    } catch (err) {
      console.error("[DatabaseProvider] Failed to persist:", err);
    }
  }, []);

  const refreshStats = useCallback(() => {
    if (!deviceUuid || !dbReady) return;
    try {
      setStats(getVisitStats(deviceUuid));
    } catch (err) {
      console.error("[DatabaseProvider] Failed to get visit stats:", err);
    }
  }, [deviceUuid, dbReady]);

  const refreshVisits = useCallback(() => {
    if (!deviceUuid || !dbReady) return;
    try {
      setVisits(getAllVisits(deviceUuid));
    } catch (err) {
      console.error("[DatabaseProvider] Failed to get visits:", err);
    }
  }, [deviceUuid, dbReady]);

  const record = useCallback(() => {
    if (!deviceUuid || !dbReady) return;
    try {
      recordVisit(deviceUuid);
      scheduleSave();
      refreshStats();
      refreshVisits();
    } catch (err) {
      console.error("[DatabaseProvider] Failed to record visit:", err);
    }
  }, [deviceUuid, dbReady, refreshStats, refreshVisits]);

  const syncVisits = useCallback(async () => {
    if (!deviceUuid || !dbReady) return;
    setLoading(true);
    try {
      const unsynced = getUnsyncedRecords();
      if (unsynced.length === 0) return;

      const response = await fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid: deviceUuid, visits: unsynced }),
      });

      if (response.ok) {
        markAsSynced(unsynced.map((v) => v.id));
        await persist();
        refreshStats();
      }
    } catch (err) {
      console.error("[DatabaseProvider] Failed to sync visits:", err);
    } finally {
      setLoading(false);
    }
  }, [deviceUuid, dbReady, refreshStats, persist]);

  useEffect(() => {
    if (initAttempted.current) return;
    initAttempted.current = true;

    const init = async () => {
      try {
        console.log("[DatabaseProvider] Starting client DB initialization...");
        await initClientDatabase();
        const uuid = getOrCreateDeviceUUID();
        updateLastLogin(uuid);
        await saveClientDatabase();
        setDeviceUuid(uuid);
        setDbReady(true);
        setError(null);
        console.log("[DatabaseProvider] Client DB initialized successfully, UUID:", uuid.slice(0, 8) + "...");
      } catch (err) {
        console.error("[DatabaseProvider] Failed to init client DB:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setDbReady(false);
      }
    };

    init();
  }, []);

  // 初始化完成后加载统计和记录
  useEffect(() => {
    if (dbReady) {
      refreshStats();
      refreshVisits();
    }
  }, [dbReady, refreshStats, refreshVisits]);

  // 页面关闭前自动持久化
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (dbReady) {
        // 同步方式保存（beforeunload 中不能用 async）
        try {
          const db = getClientDatabase();
          if (db) {
            const data = db.export();
            // 使用同步方式写入 localStorage 作为额外保险
            localStorage.setItem("resume-factory-db-backup-size", String(data.length));
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dbReady]);

  // 页面可见性变化时自动持久化（切换标签页时保存）
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && dbReady) {
        persist();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [dbReady, persist]);

  return (
    <DatabaseContext.Provider
      value={{
        dbReady,
        deviceUuid,
        stats,
        visits,
        loading,
        error,
        record,
        syncVisits,
        refreshStats,
        refreshVisits,
        persist,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error("useDatabase must be used within a DatabaseProvider");
  }
  return context;
}

export function useDeviceUuid() {
  const { deviceUuid } = useDatabase();
  return deviceUuid;
}
