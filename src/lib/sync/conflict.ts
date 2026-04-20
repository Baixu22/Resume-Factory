/**
 * 冲突解决策略
 *
 * 当客户端和服务端的数据发生冲突时，决定如何合并。
 */

export type ConflictResolution = "local" | "server" | "merge" | "ask_user";

export interface ConflictInfo {
  resumeId: string;
  entityType: "resume" | "visit_log";
  localVersion: number;
  serverVersion: number;
  localContent: string;
  serverContent: string;
  conflictType: "edit_edit" | "edit_delete" | "delete_edit";
}

export class ConflictResolver {
  /**
   * 解决冲突
   */
  static resolve(
    conflict: ConflictInfo,
    preferredResolution: ConflictResolution,
  ): { resolvedContent: string; newVersion: number } {
    switch (preferredResolution) {
      case "local":
        return {
          resolvedContent: conflict.localContent,
          newVersion: conflict.serverVersion + 1,
        };

      case "server":
        return {
          resolvedContent: conflict.serverContent,
          newVersion: conflict.serverVersion,
        };

      case "merge":
        return this.mergeContent(conflict);

      case "ask_user":
      default:
        throw new Error("Conflict resolution requires user decision");
    }
  }

  /**
   * 简单合并策略
   */
  private static mergeContent(conflict: ConflictInfo): {
    resolvedContent: string;
    newVersion: number;
  } {
    // 简单的三向合并策略
    // 实际实现中可以使用更复杂的 diff3 算法
    return {
      resolvedContent:
        conflict.serverContent + "\n" + conflict.localContent,
      newVersion:
        Math.max(conflict.localVersion, conflict.serverVersion) + 1,
    };
  }
}
