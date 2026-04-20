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
        <h3
            className="pb-2 font-bold relative"
            style={{
                fontSize: `${globalSettings?.headerSize || 18}px`,
                color: themeColor,
                marginBottom: `${globalSettings?.paragraphSpacing}px`,
                textTransform: globalSettings?.sectionTitleStyle,
            }}
        >
            <span className="relative z-10">{renderTitle}</span>
            <span
                className="absolute bottom-0 left-0 h-[3px] w-16"
                style={{ backgroundColor: themeColor }}
            />
        </h3>
    );
};

export default SectionTitle;