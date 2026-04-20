/**
 * 同步状态 Store
 *
 * 管理数据同步的状态：是否正在同步、上次同步时间、待同步数量等。
 */

import { create } from "zustand";

interface SyncState {
  syncing: boolean;
  lastSyncAt: string | null;
  pendingCount: number;
  syncError: string | null;

  setSyncing: (syncing: boolean) => void;
  setLastSyncAt: (time: string) => void;
  setPendingCount: (count: number) => void;
  setSyncError: (error: string | null) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  syncing: false,
  lastSyncAt: null,
  pendingCount: 0,
  syncError: null,

  setSyncing: (syncing) => set({ syncing }),
  setLastSyncAt: (time) => set({ lastSyncAt: time }),
  setPendingCount: (count) => set({ pendingCount: count }),
  setSyncError: (error) => set({ syncError: error }),
}));
