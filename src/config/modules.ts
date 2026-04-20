export interface ResumeModule {
  id: string;
  titleKey: string;
  /** Icon key used to look up SVG icon via getModuleIcon() */
  icon: string;
}

export const STANDARD_MODULES: Record<string, ResumeModule> = {
  skills: { id: "skills", titleKey: "skills", icon: "skills" },
  experience: { id: "experience", titleKey: "experience", icon: "experience" },
  projects: { id: "projects", titleKey: "projects", icon: "projects" },
  education: { id: "education", titleKey: "education", icon: "education" },
  selfEvaluation: { id: "selfEvaluation", titleKey: "selfEvaluation", icon: "selfEvaluation" },
  certificates: { id: "certificates", titleKey: "certificates", icon: "certificates" },
};
