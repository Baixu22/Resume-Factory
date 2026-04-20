export function buildCompareVersionsPrompt(params: {
  versionA: string;
  versionB: string;
  context?: string;
}): string {
  const { versionA, versionB, context } = params;
  return `你是世界顶级简历评审专家。请对以下两个版本的简历内容进行逐维度对比分析。

## 版本 A
${versionA}

## 版本 B
${versionB}

${context ? `## 背景\n${context}\n` : ""}
## 分析维度

1. **冲击力** — bullet 动词强度、量化程度
2. **精炼度** — 信息密度、冗余程度
3. **匹配度** — 与目标岗位的关键词匹配
4. **格式一致性** — 结构、标点、时态一致性
5. **整体评分** — 综合评估

## 输出格式（严格 JSON）

{
  "winner": "A" | "B" | "tie",
  "dimensions": [
    {
      "name": "冲击力",
      "scoreA": 72,
      "scoreB": 85,
      "analysis": "版本 B 使用更多量化数据...",
      "recommendation": "采纳 B 的写法：..."
    }
  ],
  "overallA": 74,
  "overallB": 82,
  "summary": "版本 B 在冲击力和精炼度上均优于 A...",
  "keyDifferences": ["差异点1", "差异点2", "差异点3"]
}

只返回合法 JSON，不含 markdown。`;
}
