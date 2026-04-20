/**
 * 设备绑定服务
 *
 * 负责设备 UUID 管理、二级密码设置与验证。
 * 客户端：委托给 client/device.ts 的底层函数
 * 服务端：通过 API 路由与后端交互
 */

import {
  getOrCreateDeviceUUID as clientGetOrCreateDeviceUUID,
  getDeviceInfo as clientGetDeviceInfo,
  setSecondaryPassword as clientSetSecondaryPassword,
  verifySecondaryPassword as clientVerifySecondaryPassword,
  updateLastLogin as clientUpdateLastLogin,
  hasSecondaryPassword as clientHasSecondaryPassword,
  bindDevice as clientBindDevice,
} from "../database/client/device";
import { validatePasswordStrength } from "../crypto/password";
import type { DeviceInfo } from "../database/shared/types";

export class DeviceService {
  /**
   * 客户端: 获取或创建设备 UUID
   */
  static getOrCreateDeviceUUID(): string {
    return clientGetOrCreateDeviceUUID();
  }

  /**
   * 客户端: 获取设备信息
   */
  static getDeviceInfo(uuid: string): DeviceInfo | null {
    return clientGetDeviceInfo(uuid);
  }

  /**
   * 客户端: 设置二级密码
   *
   * 先做本地强度校验，再调用 API 设置（服务端 bcrypt 加密存储），
   * 最后更新本地标记。
   */
  static async setSecondaryPassword(
    uuid: string,
    password: string,
  ): Promise<{ success: boolean; errors?: string[] }> {
    // 密码强度校验
    const validation = validatePasswordStrength(password);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const result = await clientSetSecondaryPassword(uuid, password);
    return { success: result };
  }

  /**
   * 客户端: 验证二级密码（通过 API 调用服务端验证）
   */
  static async verifySecondaryPassword(
    uuid: string,
    password: string,
  ): Promise<boolean> {
    return clientVerifySecondaryPassword(uuid, password);
  }

  /**
   * 客户端: 更新最后登录时间
   */
  static updateLastLogin(uuid: string): void {
    clientUpdateLastLogin(uuid);
  }

  /**
   * 客户端: 检查是否已设置二级密码
   */
  static hasSecondaryPassword(uuid: string): boolean {
    return clientHasSecondaryPassword(uuid);
  }

  /**
   * 客户端: 标记设备为已绑定
   */
  static bindDevice(uuid: string): void {
    clientBindDevice(uuid);
  }

  /**
   * 客户端 -> 服务端: 绑定设备到服务端
   */
  static async bindDeviceToServer(
    uuid: string,
    password?: string,
  ): Promise<{
    success: boolean;
    hasPassword: boolean;
    error?: string;
  }> {
    try {
      const response = await fetch("/api/device/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // 同步更新本地标记
        clientBindDevice(uuid);
        return { success: true, hasPassword: !!password };
      }

      return {
        success: false,
        hasPassword: false,
        error: data.error || `Server returned ${response.status}`,
      };
    } catch (err) {
      return {
        success: false,
        hasPassword: false,
        error: err instanceof Error ? err.message : "Network error",
      };
    }
  }

  /**
   * 客户端 -> 服务端: 查询设备绑定状态
   */
  static async getDeviceBindingStatus(uuid: string): Promise<{
    bound: boolean;
    hasPassword: boolean;
    isActive: boolean;
    createdAt?: string;
    lastLoginAt?: string;
  } | null> {
    try {
      const response = await fetch(
        `/api/device/bind?uuid=${encodeURIComponent(uuid)}`,
      );
      if (!response.ok) {
        if (response.status === 404) {
          return { bound: false, hasPassword: false, isActive: false };
        }
        return null;
      }

      const data = await response.json();
      return {
        bound: true,
        hasPassword: data.hasPassword,
        isActive: data.isActive,
        createdAt: data.createdAt,
        lastLoginAt: data.lastLoginAt,
      };
    } catch {
      return null;
    }
  }
}
