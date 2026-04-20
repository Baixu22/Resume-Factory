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


interface SidebarProTemplateProps {
    data: ResumeData;
    template: ResumeTemplate;
}

const SidebarProTemplate: React.FC<SidebarProTemplateProps> = ({ data, template }) => {
    const { colorScheme } = template;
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
        <div className="flex w-full min-h-screen" style={{ backgroundColor: colorScheme.background, color: colorScheme.text }}>
            {/* Left Sidebar */}
            <div
                className="w-72 flex-shrink-0 p-6"
                style={{ backgroundColor: data.globalSettings?.themeColor || colorScheme.primary }}
            >
                <BaseInfo basic={data.basic} globalSettings={data.globalSettings} template={template} isSidebar={true} />
                {/* Sidebar Skills */}
                <div className="mt-8">
                    <SkillSection skill={data.skillContent} globalSettings={data.globalSettings} isSidebar={true} />
                </div>
            </div>

            {/* Right Content */}
            <div className="flex-1 p-8">
                {enabledSections.filter(s => s.id !== "basic" && s.id !== "skills").map((section) => (
                    <div key={section.id}>{renderSection(section.id)}</div>
                ))}
            </div>
        </div>
    );
};

export default SidebarProTemplate;