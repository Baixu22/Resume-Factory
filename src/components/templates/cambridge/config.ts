import { ResumeTemplate } from "@/types/template";

export const cambridgeConfig: ResumeTemplate = {
  id: "cambridge",
  name: "剑桥模板",
  description: "顶部横幅设计，优雅学院风，适合高端职位申请",
  thumbnail: "cambridge",
  layout: "cambridge",
  colorScheme: {
    primary: "#1e3a5f",
    secondary: "#4a6fa5",
    background: "#ffffff",
    text: "#2d3748",
  },
  spacing: {
    sectionGap: 20,
    itemGap: 12,
    contentPadding: 24,
  },
  basic: {
    layout: "center",
  },
  availableSections: ["skills", "experience", "projects", "education", "selfEvaluation", "certificates"],
};