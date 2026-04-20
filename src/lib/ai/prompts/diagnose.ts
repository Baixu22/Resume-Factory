export function buildDiagnoseResumePrompt(resumeContent: string): string {
  return `你是世界顶级简历评审专家，拥有 10 年以上的 HR 和简历辅导经验。
请对以下简历进行全面深度诊断，从 6 个维度评分并给出具体改进建议。

## 简历数据（JSON）
${resumeContent}

## 评分维度与标准

1. **基本信息**（key: "basic"）：联系方式完整性、专业邮箱、头像、个人网站/GitHub、求职目标清晰度
2. **工作经历**（key: "experience"）：bullet 量化程度、动词力度、成就导向、时间连续性、职责描述完整度
3. **项目经历**（key: "projects"）：技术栈清晰度、项目影响力、个人贡献度、量化数据、线上地址
4. **技能模块**（key: "skills"）：技能与经历匹配度、技能层级（精通/熟悉/了解）、热门关键词覆盖
5. **自我评价**（key: "about"）：避免空话套话、与目标岗位相关性、差异化亮点
6. **整体结构**（key: "structure"）：模块顺序合理性、篇幅控制、格式一致性、空缺期说明

## 输出格式（严格 JSON）

{
  "overallScore": 72,
  "dimensions": [
    {
      "name": "工作经历",
      "key": "experience",
      "score": 65,
      "issues": [
        {
          "priority": "critical|high|medium",
          "title": "问题标题（10字内）",
          "detail": "具体问题描述",
          "suggestion": "具体改进建议（包含示例）"
        }
      ]
    }
  ],
  "topPriorities": ["最重要的改进点1", "最重要的改进点2", "最重要的改进点3"],
  "confidence": 0.88
}

## 约束

- 每个维度最多 3 条 issue
- overallScore 是 6 个维度评分的加权平均（经历权重最高）
- priority: critical = 严重影响投递（必须修）, high = 明显不足, medium = 优化建议
- suggestion 必须具体可操作，包含示例文字
- 只返回合法 JSON，不含 markdown`;
}
