import React from "react";
import { useResumeStore } from "@/store/useResumeStore";
import { cn } from "@/lib/utils";
import { getModuleIcon } from "@/components/shared/icons/ModuleIcons";
import BasicPanel from "./basic/BasicPanel";
import EducationPanel from "./education/EducationPanel";
import ProjectPanel from "./project/ProjectPanel";
import ExperiencePanel from "./experience/ExperiencePanel";
import CustomPanel from "./custom/CustomPanel";
import SkillPanel from "./skills/SkillPanel";
import SelfEvaluationPanel from "./self-evaluation/SelfEvaluationPanel";
import CertificatesPanel from "./certificates/CertificatesPanel";

export function EditPanel() {
  const { activeResume, updateMenuSections } = useResumeStore();
  if (!activeResume) return;
  const { activeSection = "", menuSections = [] } = activeResume || {};

  const renderFields = () => {
    switch (activeSection) {
      case "basic":
        return <BasicPanel />;

      case "projects":
        return <ProjectPanel />;
      case "education":
        return <EducationPanel />;
      case "experience":
        return <ExperiencePanel />;
      case "skills":
        return <SkillPanel />;
      case "selfEvaluation":
        return <SelfEvaluationPanel />;
      case "certificates":
        return <CertificatesPanel />;
      default:
        if (activeSection?.startsWith("custom")) {
          return <CustomPanel sectionId={activeSection} />;
        } else {
          return <BasicPanel />;
        }
    }
  };

  const currentSectionTitle =
    menuSections?.find((s) => s.id === activeSection)?.title || "";

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-y-auto",
        "bg-gradient-to-b from-background via-background to-muted/10"
      )}
    >
      {/* Sticky top: icon + title */}
      <div className="sticky top-0 z-10 px-5 pt-5 pb-4 bg-background/85 backdrop-blur-xl border-b border-border/40">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              "bg-gradient-to-br from-accent to-accent/40",
              "ring-1 ring-inset ring-border/50",
              "shadow-[inset_0_1px_0_0_hsl(var(--background)/0.6),0_2px_6px_-2px_hsl(var(--foreground)/0.08)]"
            )}
          >
            {(() => {
              const ModuleIcon = getModuleIcon(activeSection || "basic");
              return <ModuleIcon size={18} active />;
            })()}
          </span>

          {activeSection === "basic" ? (
            <span className="text-[22px] font-bold tracking-tight text-foreground leading-none">
              {currentSectionTitle}
            </span>
          ) : (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <input
                className={cn(
                  "flex-1 min-w-0 text-[22px] font-bold tracking-tight text-foreground",
                  "bg-transparent outline-none leading-none",
                  "border-b border-transparent hover:border-border/50 focus:border-foreground/30",
                  "transition-colors duration-200 pb-0.5"
                )}
                type="text"
                value={currentSectionTitle}
                onChange={(e) => {
                  const newMenuSections = menuSections.map((s) => {
                    if (s.id === activeSection) {
                      return { ...s, title: e.target.value };
                    }
                    return s;
                  });
                  updateMenuSections(newMenuSections);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div
          className={cn(
            "relative rounded-2xl",
            "border border-border/60 bg-gradient-to-br from-card to-muted/20",
            "shadow-[0_1px_0_0_hsl(var(--border)/0.5),0_4px_12px_-4px_hsl(var(--foreground)/0.04)]",
            "p-5"
          )}
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          {renderFields()}
        </div>
      </div>
    </div>
  );
}
