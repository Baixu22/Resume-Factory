/**
 * 数据库连接状态 Store
 *
 * 管理客户端/服务端数据库的连接状态和初始化信息。
 */

import { create } from "zustand";

interface DatabaseState {
  clientReady: boolean;
  serverReady: boolean;
  error: string | null;
  initStartTime: number | null;
  initEndTime: number | null;

  setClientReady: (ready: boolean) => void;
  setServerReady: (ready: boolean) => void;
  setError: (error: string | null) => void;
  setInitStartTime: (time: number) => void;
  setInitEndTime: (time: number) => void;
}

export const useDatabaseStore = create<DatabaseState>((set) => ({
  clientReady: false,
  serverReady: false,
  error: null,
  initStartTime: null,
  initEndTime: null,

  setClientReady: (ready) => set({ clientReady: ready }),
  setServerReady: (ready) => set({ serverReady: ready }),
  setError: (error) => set({ error }),
  setInitStartTime: (time) => set({ initStartTime: time }),
  setInitEndTime: (time) => set({ initEndTime: time }),
}));
