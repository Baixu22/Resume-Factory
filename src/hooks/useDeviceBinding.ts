import { useState, useCallback } from "react";
import {
  getOrCreateDeviceUUID,
  getDeviceInfo,
  setSecondaryPassword,
  verifySecondaryPassword,
  hasSecondaryPassword,
  bindDevice,
} from "@/lib/database/client/device";
import type { DeviceInfo } from "@/lib/database/shared/types";

const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 20;

interface PasswordValidation {
  valid: boolean;
  errors: string[];
}

function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`密码长度不能少于 ${PASSWORD_MIN_LENGTH} 位`);
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push(`密码长度不能超过 ${PASSWORD_MAX_LENGTH} 位`);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("密码必须包含至少一个大写字母");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("密码必须包含至少一个小写字母");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("密码必须包含至少一个数字");
  }
  return { valid: errors.length === 0, errors };
}

export function useDeviceBinding() {
  const [deviceUuid] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return getOrCreateDeviceUUID();
    } catch {
      return null;
    }
  });

  const [deviceInfo] = useState<DeviceInfo | null>(() => {
    if (!deviceUuid) return null;
    try {
      return getDeviceInfo(deviceUuid);
    } catch {
      return null;
    }
  });

  const isBound = deviceInfo?.is_bound === 1;
  const hasPassword = hasSecondaryPassword(deviceUuid ?? "");

  const setPassword = useCallback(
    async (password: string): Promise<boolean> => {
      if (!deviceUuid) return false;
      try {
        return await setSecondaryPassword(deviceUuid, password);
      } catch {
        return false;
      }
    },
    [deviceUuid],
  );

  const verifyPassword = useCallback(
    async (password: string): Promise<boolean> => {
      if (!deviceUuid) return false;
      try {
        return await verifySecondaryPassword(deviceUuid, password);
      } catch {
        return false;
      }
    },
    [deviceUuid],
  );

  const checkHasPassword = useCallback((): boolean => {
    if (!deviceUuid) return false;
    return hasSecondaryPassword(deviceUuid);
  }, [deviceUuid]);

  const handleBindDevice = useCallback(async (): Promise<boolean> => {
    if (!deviceUuid) return false;
    try {
      bindDevice(deviceUuid);
      return true;
    } catch {
      return false;
    }
  }, [deviceUuid]);

  return {
    deviceUuid,
    deviceInfo,
    isBound,
    hasPassword,
    loading: false,
    error: null,
    setPassword,
    verifyPassword,
    checkHasPassword,
    validatePassword,
    bindDevice: handleBindDevice,
    refresh: () => {},
  };
}
