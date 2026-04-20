/**
 * 设备信息状态 Store
 *
 * 管理设备 UUID、绑定状态、二级密码等。
 */

import { create } from "zustand";
import type { DeviceInfo } from "@/lib/database/shared/types";

interface DeviceState {
  uuid: string | null;
  deviceInfo: DeviceInfo | null;
  isBound: boolean;
  hasPassword: boolean;
  loading: boolean;

  setUuid: (uuid: string | null) => void;
  setDeviceInfo: (info: DeviceInfo | null) => void;
  setIsBound: (bound: boolean) => void;
  setHasPassword: (has: boolean) => void;
  setLoading: (loading: boolean) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  uuid: null,
  deviceInfo: null,
  isBound: false,
  hasPassword: false,
  loading: true,

  setUuid: (uuid) => set({ uuid }),
  setDeviceInfo: (info) =>
    set({
      deviceInfo: info,
      isBound: info?.is_bound === 1,
      hasPassword: info?.secondary_password_hash !== null,
    }),
  setIsBound: (bound) => set({ isBound: bound }),
  setHasPassword: (has) => set({ hasPassword: has }),
  setLoading: (loading) => set({ loading }),
}));
