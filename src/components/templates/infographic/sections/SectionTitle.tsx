import { useMemo } from "react";
import { GlobalSettings } from "@/types/resume";
import { useTemplateContext } from "../../TemplateContext";
import { useResumeStore } from "@/store/useResumeStore";

interface SectionTitleProps {
    globalSettings?: GlobalSettings;
    type: string;
    title?: string;
    showTitle?: boolean;
}

const SectionTitle = ({ type, title, globalSettings, showTitle = true }: SectionTitleProps) => {
    const { activeResume } = useResumeStore();
    const templateContext = useTemplateContext();
    const menuSections = templateContext?.menuSections ?? activeResume?.menuSections ?? [];

    const renderTitle = useMemo(() => {
        if (type === "custom") return title;
        return menuSections.find((s) => s.id === type)?.title;
    }, [menuSections, type, title]);

    const themeColor = globalSettings?.themeColor;

    if (!showTitle) return null;

    return (
        <div className="flex items-center gap-3 mb-4">
            <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: themeColor }}
            >
                <span className="w-3 h-3 bg-white rounded-full opacity-80" />
            </div>
            <h3
                className="font-bold"
                style={{
                    fontSize: `${globalSettings?.headerSize || 18}px`,
                    color: themeColor,
                    textTransform: globalSettings?.sectionTitleStyle,
                }}
            >
                {renderTitle}
            </h3>
        </div>
    );
};

export default SectionTitle;