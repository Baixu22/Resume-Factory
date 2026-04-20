/**
 * AI 版本摘要生成
 *
 * 调用 Gemini AI 生成简历版本变更的语义级摘要。
 * 依赖 diff-match-patch 计算基础差异，AI 生成人类可读的变更摘要。
 */

import { getServerDatabase } from "../database/server";
import { AISnapshotService } from "../services/AISnapshotService";
import type { ChangeSummary } from "../database/shared/types";

export { AISnapshotService } from "../services/AISnapshotService";
export { buildSnapshotSummaryPrompt, buildExtractModuleChangesPrompt } from "./prompts";

/**
 * AI 摘要生成 Prompt 模板（保留向后兼容）
 */
export const SNAPSHOT_SUMMARY_PROMPT = `你是一个专业的简历优化顾问。请分析以下简历版本变更，生成简洁明了的变更摘要。

## 版本变更详情

变更的类型包括：新增(added)、修改(modified)、删除(deleted)、格式变化(format)

变更内容：
{changes}

## 要求

1. **整体摘要**：用一句话概括本次更新的核心内容（不超过 50 字）
2. **变更列表**：按模块分类，列出具体的增删改内容
3. **亮点提取**：识别并突出显示可能对求职有重要价值的变更
4. **优化建议**：基于本次变更，给出 1-2 条专业简历优化建议

## 输出格式（JSON）

{
  "summary": "整体摘要",
  "changes": [
    {
      "type": "added|modified|deleted|format",
      "module": "模块名",
      "content": "具体内容描述"
    }
  ],
  "highlights": ["重要亮点1", "重要亮点2"],
  "aiSuggestions": ["建议1", "建议2"]
}
`;

/**
 * 生成并保存 AI 版本摘要（本地降级模式）
 */
export async function generateAndSaveSnapshot(
  resumeId: string,
  previousContent: string,
  currentContent: string,
): Promise<ChangeSummary> {
  const summary = AISnapshotService.generateSnapshotSummary(
    previousContent,
    currentContent,
    resumeId,
  );

  // 保存 AI 摘要到版本记录
  try {
    const db = getServerDatabase();
    const latestVersion = db
      .prepare(
        "SELECT id FROM resume_versions WHERE resume_id = ? ORDER BY version DESC LIMIT 1",
      )
      .get(resumeId) as { id: string } | undefined;

    if (latestVersion) {
      db.prepare("UPDATE resume_versions SET change_summary = ? WHERE id = ?").run(
        JSON.stringify(summary),
        latestVersion.id,
      );
    }
  } catch (error) {
    console.error("[AI] Failed to save snapshot summary:", error);
  }

  return summary;
}
