import { useMemo } from "react";
import { GlobalSettings } from "@/types/resume";
import { useTemplateContext } from "../../TemplateContext";
import { useResumeStore } from "@/store/useResumeStore";
import { cn } from "@/lib/utils";

interface SectionTitleProps {
    globalSettings?: GlobalSettings;
    type: string;
    title?: string;
    showTitle?: boolean;
    variant?: "default" | "sidebar";
}

const SectionTitle = ({ type, title, globalSettings, showTitle = true, variant = "default" }: SectionTitleProps) => {
    const { activeResume } = useResumeStore();
    const templateContext = useTemplateContext();
    const menuSections = templateContext?.menuSections ?? activeResume?.menuSections ?? [];

    const renderTitle = useMemo(() => {
        if (type === "custom") return title;
        return menuSections.find((s) => s.id === type)?.title;
    }, [menuSections, type, title]);

    const themeColor = globalSettings?.themeColor;
    if (!showTitle) return null;

    const isSidebar = variant === "sidebar";

    const divStyle = globalSettings?.dividerStyle ?? "solid";
    return (
        <h3
            className={cn(
                "pb-1 font-semibold mb-2 uppercase tracking-wider",
                isSidebar && "border-b border-white/20",
            )}
            style={{
                fontSize: `${isSidebar ? (globalSettings?.headerSize || 18) - 2 : (globalSettings?.headerSize || 18)}px`,
                fontWeight: "bold",
                color: isSidebar ? "#ffffff" : themeColor,
                marginBottom: isSidebar ? "12px" : `${globalSettings?.paragraphSpacing}px`,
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
