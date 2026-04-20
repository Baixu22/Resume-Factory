export type BulletMode = "impact" | "quantify" | "star";

export const INDUSTRY_OPTIONS = [
  { key: "internet",  label: "互联网 / 软件" },
  { key: "finance",   label: "金融 / 投资" },
  { key: "consulting",label: "咨询 / 管理" },
  { key: "marketing", label: "市场 / 运营" },
  { key: "hardware",  label: "硬件 / 制造" },
  { key: "medical",   label: "医疗 / 生物" },
  { key: "education", label: "教育 / 培训" },
  { key: "general",   label: "通用" },
] as const;

export type IndustryKey = typeof INDUSTRY_OPTIONS[number]["key"];

const MODE_INSTRUCTIONS: Record<BulletMode, string> = {
  impact:   "用强力动词开头，突出结果和影响，去除「负责」「参与」等模糊词",
  quantify: "添加数字指标（提升幅度、规模、金额、时间），推断数据用 [推断] 标注",
  star:     "按 STAR 格式（情境-任务-行动-结果）改写，每条 bullet 2 句内",
};

const INDUSTRY_KEYWORDS: Record<IndustryKey, string> = {
  internet:   "使用技术术语（微服务、CI/CD、A/B 测试、DAU、转化率等）",
  finance:    "使用金融术语（AUM、ROI、风控、头寸、Alpha 等）",
  consulting: "使用咨询术语（战略规划、利益相关方、KPI、PMO 等）",
  marketing:  "使用增长术语（获客成本、LTV、GMV、复购率、ROI 等）",
  hardware:   "使用工程术语（良率、产能、BOM、质量管控、供应链等）",
  medical:    "使用医疗术语（临床数据、审批流程、合规、研究设计等）",
  education:  "使用教育术语（学习效果、覆盖率、课程设计、教育产品等）",
  general:    "使用通用专业词汇，避免行业黑话",
};

export function buildBulletEnhancePrompt(params: {
  content: string;
  mode: BulletMode;
  industry: IndustryKey;
}): string {
  const { content, mode, industry } = params;
  const industryLabel = INDUSTRY_OPTIONS.find((o) => o.key === industry)?.label ?? "通用";

  return `你是${industryLabel}行业的世界顶级简历写作专家。请对以下简历 bullet 内容进行增强改写。

## 改写原则
- **模式**：${MODE_INSTRUCTIONS[mode]}
- **行业风格**：${INDUSTRY_KEYWORDS[industry]}
- 保留原有 Markdown 格式（列表结构、加粗等）
- 每条 bullet 必须以动词开头
- 只返回改写后的 Markdown，不含解释或标题

## 原文内容
${content}`;
}
