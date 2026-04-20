/**
 * AI 快照 Prompt 模板
 *
 * 包含 generateSnapshotSummary 和 extractModuleChanges 的 prompt 定义。
 * 所有 prompt 均要求返回严格 JSON 格式，便于下游解析。
 */

/**
 * 生成版本变更摘要的 Prompt
 *
 * 输入：diff-match-patch 产出的结构化变更列表
 * 输出：ChangeSummary JSON
 */
export function buildSnapshotSummaryPrompt(changesJson: string): string {
  return `你是一个专业的简历优化顾问。请分析以下简历版本变更，生成简洁明了的变更摘要。

## 版本变更详情

变更的类型包括：新增(added)、修改(modified)、删除(deleted)、格式变化(format)

变更内容：
${changesJson}

## 要求

1. **整体摘要**：用一句话概括本次更新的核心内容（不超过 50 字）
2. **变更列表**：按模块分类，列出具体的增删改内容，每条不超过 30 字
3. **亮点提取**：识别并突出显示可能对求职有重要价值的变更（如新增加的知名公司经历、重要项目等）
4. **优化建议**：基于本次变更，给出 1-2 条专业简历优化建议

## 输出格式（严格 JSON）

{
  "summary": "整体摘要（一句话）",
  "changes": [
    {
      "type": "added|modified|deleted|format",
      "module": "experience|education|project|skill|about|basic|certificates|custom|content",
      "content": "具体内容描述"
    }
  ],
  "highlights": ["重要亮点1", "重要亮点2"],
  "aiSuggestions": ["建议1", "建议2"]
}

注意：
- 必须返回合法 JSON，不要包含任何 markdown 标记
- summary 字段不超过 50 字
- changes 列表每条的 content 不超过 30 字
- highlights 和 aiSuggestions 最多各 3 条
- 如果没有实际变更，summary 为 "无实质变更"，changes/highlights/aiSuggestions 均为空数组`;
}

/**
 * 提取模块级变化的 Prompt
 *
 * 输入：前后两份简历的 JSON 数据
 * 输出：按模块分类的变更列表
 */
export function buildExtractModuleChangesPrompt(
  previousJson: string,
  currentJson: string,
): string {
  return `你是一个简历数据对比专家。请对比以下两份简历数据，提取各模块的变更。

## 修改前简历数据
${previousJson}

## 修改后简历数据
${currentJson}

## 要求

对比以下模块，识别每个模块的变更类型和内容：
- basic: 基本信息（姓名、联系方式等）
- experience: 工作经历
- education: 教育背景
- project: 项目经历
- skill: 专业技能
- about: 自我评价
- certificates: 证书
- custom: 自定义模块

## 输出格式（严格 JSON）

{
  "changes": [
    {
      "type": "added|modified|deleted|format",
      "module": "模块名",
      "content": "变更描述（不超过 30 字）"
    }
  ]
}

注意：
- 必须返回合法 JSON，不要包含任何 markdown 标记
- 只输出有变更的模块
- type 为 added 表示新增，modified 表示修改，deleted 表示删除，format 表示格式变化
- content 需要简洁具体，例如："新增字节跳动前端工程师经历"、"项目 Resume Factory 技术栈更新为 React18"`;
}
