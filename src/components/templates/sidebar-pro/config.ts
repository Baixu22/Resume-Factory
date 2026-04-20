import { ResumeTemplate } from "@/types/template";

export const sidebarProConfig: ResumeTemplate = {
  id: "sidebar-pro",
  name: "侧边栏模板",
  description: "专业侧边栏设计，左侧固定信息区，右侧内容区",
  thumbnail: "sidebar-pro",
  layout: "sidebar-pro",
  colorScheme: {
    primary: "#059669",
    secondary: "#10b981",
    background: "#ffffff",
    text: "#1f2937",
  },
  spacing: {
    sectionGap: 20,
    itemGap: 12,
    contentPadding: 20,
  },
  basic: {
    layout: "center",
  },
  availableSections: ["skills", "experience", "projects", "education", "selfEvaluation", "certificates"],
};