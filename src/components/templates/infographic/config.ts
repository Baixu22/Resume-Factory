import { ResumeTemplate } from "@/types/template";

export const infographicConfig: ResumeTemplate = {
  id: "infographic",
  name: "信息图模板",
  description: "现代信息图风格，图标色块设计，视觉冲击力强",
  thumbnail: "infographic",
  layout: "infographic",
  colorScheme: {
    primary: "#6366f1",
    secondary: "#8b5cf6",
    background: "#f8fafc",
    text: "#1e293b",
  },
  spacing: {
    sectionGap: 24,
    itemGap: 16,
    contentPadding: 20,
  },
  basic: {
    layout: "left",
  },
  availableSections: ["skills", "experience", "projects", "education", "selfEvaluation", "certificates"],
};