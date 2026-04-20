import { useMemo } from "react";
import { GlobalSettings } from "@/types/resume";
import { useTemplateContext } from "../../TemplateContext";
import { useResumeStore } from "@/store/useResumeStore";

interface SectionTitleProps {
    globalSettings?: GlobalSettings;
    type: string;
    title?: string;
    showTitle?: boolean;
    isSidebar?: boolean;
}

const SectionTitle = ({ type, title, globalSettings, showTitle = true, isSidebar = false }: SectionTitleProps) => {
    const { activeResume } = useResumeStore();
    const templateContext = useTemplateContext();
    const menuSections = templateContext?.menuSections ?? activeResume?.menuSections ?? [];

    const renderTitle = useMemo(() => {
        if (type === "custom") return title;
        return menuSections.find((s) => s.id === type)?.title;
    }, [menuSections, type, title]);

    const themeColor = globalSettings?.themeColor;
    const textColor = isSidebar ? "#ffffff" : themeColor;

    if (!showTitle) return null;

    const divStyle = globalSettings?.dividerStyle ?? "solid";
    return (
        <h3
            className={`pb-2 font-bold ${isSidebar ? "border-b border-white/30" : ""}`}
            style={{
                fontSize: `${globalSettings?.headerSize || 18}px`,
                color: textColor,
                marginBottom: `${globalSettings?.paragraphSpacing}px`,
                textTransform: globalSettings?.sectionTitleStyle,
                ...(!isSidebar && {
                    borderBottomWidth: divStyle !== "none" ? "1px" : "0",
                    borderBottomStyle: divStyle !== "none" ? (divStyle as React.CSSProperties["borderBottomStyle"]) : undefined,
                    borderBottomColor: themeColor,
                }),
            }}
        >
            {renderTitle}
        </h3>
    );
};

export default SectionTitle;