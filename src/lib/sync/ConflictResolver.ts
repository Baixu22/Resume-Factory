/**
 * 冲突解决器
 *
 * 当客户端和服务端都修改了同一份简历时，需要解决版本冲突。
 *
 * 三种策略：
 * 1. local-wins  - 本地优先：使用本地版本覆盖服务端（适用于单设备用户）
 * 2. server-wins - 服务端优先：保留服务端版本，丢弃本地变更（安全策略）
 * 3. merge       - 合并：将本地变更和服务端变更合并（智能策略）
 *
 * 默认策略：local-wins（对个人简历工具最合理）
 */

import type { ResumeVersion } from "../database/shared/types";

export type ConflictStrategy = "local-wins" | "server-wins" | "merge";

export interface ConflictInfo {
  resumeId: string;
  localVersion: number;
  serverVersion: number;
  localContent: string;
  serverContent: string;
  localUpdatedAt: string;
  serverUpdatedAt: string;
}

export interface ConflictResolution {
  resumeId: string;
  strategy: ConflictStrategy;
  winner: "local" | "server" | "merged";
  content: string;
  version: number; // 合并后的版本号
  description: string;
}

export class ConflictResolver {
  private defaultStrategy: ConflictStrategy;

  constructor(strategy: ConflictStrategy = "local-wins") {
    this.defaultStrategy = strategy;
  }

  /**
   * 检测是否存在冲突
   */
  detectConflict(
    localVersion: number,
    serverVersion: number,
    localContent: string,
    serverContent: string,
  ): boolean {
    // 版本号相同但内容不同 → 冲突
    if (localVersion === serverVersion && localContent !== serverContent) {
      return true;
    }
    // 服务端版本比本地新 → 需要合并
    if (serverVersion > localVersion) {
      return true;
    }
    return false;
  }

  /**
   * 解决冲突
   */
  resolve(conflict: ConflictInfo, strategy?: ConflictStrategy): ConflictResolution {
    const effectiveStrategy = strategy || this.defaultStrategy;

    switch (effectiveStrategy) {
      case "local-wins":
        return this.resolveLocalWins(conflict);
      case "server-wins":
        return this.resolveServerWins(conflict);
      case "merge":
        return this.resolveMerge(conflict);
      default:
        return this.resolveLocalWins(conflict);
    }
  }

  /**
   * 批量解决冲突
   */
  resolveAll(
    conflicts: ConflictInfo[],
    strategy?: ConflictStrategy,
  ): ConflictResolution[] {
    return conflicts.map((c) => this.resolve(c, strategy));
  }

  /**
   * 本地优先策略
   * 保留本地内容，版本号取 max + 1
   */
  private resolveLocalWins(conflict: ConflictInfo): ConflictResolution {
    const newVersion = Math.max(conflict.localVersion, conflict.serverVersion) + 1;

    return {
      resumeId: conflict.resumeId,
      strategy: "local-wins",
      winner: "local",
      content: conflict.localContent,
      version: newVersion,
      description: `本地版本优先（v${conflict.localVersion} → v${newVersion}）`,
    };
  }

  /**
   * 服务端优先策略
   * 使用服务端内容，本地变更丢失
   */
  private resolveServerWins(conflict: ConflictInfo): ConflictResolution {
    return {
      resumeId: conflict.resumeId,
      strategy: "server-wins",
      winner: "server",
      content: conflict.serverContent,
      version: conflict.serverVersion,
      description: `服务端版本优先（v${conflict.serverVersion}）`,
    };
  }

  /**
   * 合并策略
   * 尝试智能合并两端的变更
   *
   * 合并规则：
   * 1. 解析两个版本的 JSON
   * 2. 对各模块分别比较
   * 3. 如果模块只在一端修改，保留修改端
   * 4. 如果两端都修改了同一模块，按 local-wins 处理
   */
  private resolveMerge(conflict: ConflictInfo): ConflictResolution {
    const newVersion = Math.max(conflict.localVersion, conflict.serverVersion) + 1;

    try {
      const localJson = JSON.parse(conflict.localContent);
      const serverJson = JSON.parse(conflict.serverContent);

      // 获取模块列表
      const localModules = this.getModuleKeys(localJson);
      const serverModules = this.getModuleKeys(serverJson);

      const merged: Record<string, unknown> = { ...serverJson };

      // 合并各模块
      for (const key of new Set([...localModules, ...serverModules])) {
        const localVal = localJson[key];
        const serverVal = serverJson[key];

        if (localVal === undefined && serverVal !== undefined) {
          // 只有服务端有
          merged[key] = serverVal;
        } else if (localVal !== undefined && serverVal === undefined) {
          // 只有本地有
          merged[key] = localVal;
        } else if (JSON.stringify(localVal) !== JSON.stringify(serverVal)) {
          // 两端都有但不同 → 本地优先（对用户最安全）
          merged[key] = localVal;
        }
        // 相同则不需要处理
      }

      // 确保 id 和元数据正确
      merged.id = conflict.resumeId;

      return {
        resumeId: conflict.resumeId,
        strategy: "merge",
        winner: "merged",
        content: JSON.stringify(merged),
        version: newVersion,
        description: `智能合并（v${conflict.localVersion} + v${conflict.serverVersion} → v${newVersion}）`,
      };
    } catch {
      // JSON 解析失败，降级为本地优先
      return this.resolveLocalWins(conflict);
    }
  }

  /**
   * 获取简历 JSON 中的模块键名
   */
  private getModuleKeys(json: Record<string, unknown>): string[] {
    // 排除元数据字段
    const metadataKeys = new Set(["id", "createdAt", "updatedAt", "templateId", "title"]);
    return Object.keys(json).filter((k) => !metadataKeys.has(k));
  }
}
