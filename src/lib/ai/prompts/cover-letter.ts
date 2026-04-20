export type CoverLetterTone = "formal" | "confident" | "enthusiastic";
export type CoverLetterLength = "short" | "standard" | "detailed";

const TONE_INSTRUCTIONS: Record<CoverLetterTone, string> = {
  formal: "语气正式、专业，适合传统行业（金融、法律、政府）",
  confident: "语气自信、简洁有力，适合互联网、科技公司",
  enthusiastic: "语气热情、有感染力，适合创业公司、创意行业",
};

const LENGTH_INSTRUCTIONS: Record<CoverLetterLength, string> = {
  short: "简洁版（3 段，约 200 字）",
  standard: "标准版（4-5 段，约 350 字）",
  detailed: "详细版（5-6 段，约 500 字）",
};

export function buildCoverLetterPrompt(params: {
  resumeContent: string;
  targetRole: string;
  jdText?: string;
  customInstructions?: string;
  tone: CoverLetterTone;
  length: CoverLetterLength;
}): string {
  const { resumeContent, targetRole, jdText, customInstructions, tone, length } = params;

  return `你是世界顶级求职信写作专家。请根据以下简历和目标职位，生成一封专业的求职信。

## 候选人简历（JSON）
${resumeContent}

## 目标职位
${targetRole}

${jdText ? `## 职位描述（JD）\n${jdText}\n` : ""}
## 写作要求

- **语气风格**：${TONE_INSTRUCTIONS[tone]}
- **篇幅**：${LENGTH_INSTRUCTIONS[length]}
- **结构**：开头引人入胜 → 匹配度说明 → 核心成就展示 → 对公司/岗位的热情 → 行动呼吁
- **个性化**：从简历中提取 2-3 个最相关的具体成就，用数据说话
- **避免**：空洞套话、过度自夸、复制 JD 语言

${customInstructions ? `## 额外要求\n${customInstructions}\n` : ""}
## 输出格式

直接输出求职信正文（Markdown 格式），不含解释或标题。
以"尊敬的招聘负责人"开头（若 JD 中有 HR 姓名则使用），以姓名/联系方式结尾。`;
}
