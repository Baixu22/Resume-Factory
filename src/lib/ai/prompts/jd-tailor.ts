export function buildExtractJDRequirementsPrompt(jdText: string): string {
  return `你是一位资深 HR 和简历顾问。请深度解析以下职位描述，提取核心招聘要求。

## 职位描述
${jdText}

## 输出格式（严格 JSON，不含 markdown 代码块）

{
  "hardSkills": ["技术栈1", "技术栈2"],
  "softSkills": ["软技能1", "软技能2"],
  "experience": ["经验要求1"],
  "hidden": ["隐性要求1"],
  "keywords": ["关键词1", "关键词2"],
  "role": "职位名称",
  "level": "初级|中级|高级|专家",
  "confidence": 0.9
}

注意：只返回合法 JSON，不要包含任何 markdown 标记或解释文字。`;
}

export function buildMatchResumeToJDPrompt(
  resumeContent: string,
  jdRequirementsJson: string,
): string {
  return `你是一位专业的简历匹配专家。请对比候选人简历与职位要求，给出精确的匹配分析。

## 候选人简历
${resumeContent}

## 职位要求
${jdRequirementsJson}

## 输出格式（严格 JSON）

{
  "matchScore": 75,
  "strengths": ["已有优势1", "已有优势2"],
  "gaps": [
    {
      "type": "skill|experience|keyword",
      "item": "缺少的内容",
      "suggestion": "如何弥补或改写现有内容",
      "resumeSection": "experience|projects|skills|about"
    }
  ],
  "hiddenMatches": ["可以强化的隐性匹配点1"],
  "confidence": 0.85
}

注意：只返回合法 JSON，不要包含任何 markdown 标记。`;
}

export function buildTailorSectionsPrompt(
  resumeContent: string,
  matchResultJson: string,
  jdRequirementsJson: string,
): string {
  return `你是一位世界顶级简历写作顾问。请根据职位要求和匹配分析，对简历进行针对性优化改写。

## 原始简历（JSON 格式）
${resumeContent}

## 职位要求
${jdRequirementsJson}

## 匹配分析（差距与建议）
${matchResultJson}

## 改写规则

1. 仅修改 experience、projects、about、skills 模块
2. 不虚构任何经历、公司、学历
3. 通过重新表述、强调不同侧面来凸显与 JD 的匹配性
4. 为 bullet points 添加量化数据时，若为推断请标注 [推断]
5. 保持专业口吻，去除 AI 腔

## 输出格式（严格 JSON）

返回与原始简历相同结构的 JSON，只包含发生改变的字段：

{
  "about": "改写后的自我介绍（若无变化则省略此字段）",
  "experience": [...若有变化则返回完整数组...],
  "projects": [...若有变化则返回完整数组...],
  "skills": [...若有变化则返回完整数组...],
  "changedSections": ["about", "experience"],
  "changeSummary": "本次优化要点简述（不超过 60 字）",
  "confidence": 0.82
}

注意：只返回合法 JSON，不含 markdown。`;
}
