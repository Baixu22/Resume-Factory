import React from "react";
import { ResumeData } from "@/types/resume";
import { ResumeTemplate } from "@/types/template";
import BaseInfo from "./sections/BaseInfo";
import ExperienceSection from "./sections/ExperienceSection";
import EducationSection from "./sections/EducationSection";
import ProjectSection from "./sections/ProjectSection";
import SkillSection from "./sections/SkillSection";
import SelfEvaluationSection from "./sections/SelfEvaluationSection";
import CustomSection from "./sections/CustomSection";
import SectionTitle from "./sections/SectionTitle";
import { renderCertificatesSection, renderCustomSection } from "../shared/renderSectionHelpers";


interface InfographicTemplateProps {
    data: ResumeData;
    template: ResumeTemplate;
}

const InfographicTemplate: React.FC<InfographicTemplateProps> = ({ data, template }) => {
    const { colorScheme } = template;
    const themeColor = data.globalSettings?.themeColor || colorScheme.primary;
    const enabledSections = data.menuSections.filter((s) => s.enabled).sort((a, b) => a.order - b.order);

    const renderSection = (sectionId: string) => {
        switch (sectionId) {
            case "basic":
                return <BaseInfo basic={data.basic} globalSettings={data.globalSettings} template={template} />;
            case "experience":
                return <ExperienceSection experiences={data.experience} globalSettings={data.globalSettings} />;
            case "education":
                return <EducationSection education={data.education} globalSettings={data.globalSettings} />;
            case "skills":
                return <SkillSection skill={data.skillContent} globalSettings={data.globalSettings} />;
            case "projects":
                return <ProjectSection projects={data.projects} globalSettings={data.globalSettings} />;
            case "certificates":
                return renderCertificatesSection(data, SectionTitle);
            case "selfEvaluation":
                return <SelfEvaluationSection content={data.selfEvaluationContent} globalSettings={data.globalSettings} />;
            default:
                return renderCustomSection(sectionId, data, CustomSection);
        }
    };

    return (
        <div className="flex flex-col w-full min-h-screen" style={{ backgroundColor: colorScheme.background, color: colorScheme.text }}>
            {/* Header with colored accent */}
            <div
                className="w-full"
                style={{
                    background: `linear-gradient(135deg, ${themeColor} 0%, ${colorScheme.secondary} 100%)`,
                    padding: `${data.globalSettings?.contentPadding || 32}px`,
                }}
            >
                <BaseInfo basic={data.basic} globalSettings={data.globalSettings} template={template} isHeader={true} />
            </div>

            {/* Content with card sections */}
            <div className="px-6 py-8">
                {enabledSections.filter(s => s.id !== "basic").map((section) => (
                    <div key={section.id}>{renderSection(section.id)}</div>
                ))}
            </div>
        </div>
    );
};

export default InfographicTemplate;