import { useResumeStore } from "@/store/useResumeStore";
import { cn } from "@/lib/utils";

interface SectionWrapperProps {
    sectionId: string;
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    /** Whether this section sits on a dark/colored background (e.g. sidebar or header).
     *  When true, hover uses a white overlay instead of the default light warm tint. */
    isDarkSection?: boolean;
}

/**
 * Thin interaction wrapper for all section components.
 * Provides hover highlight + click-to-select behavior.
 */
const SectionWrapper: React.FC<SectionWrapperProps> = ({
    sectionId,
    children,
    className = "",
    style,
    isDarkSection = false,
}) => {
    const { setActiveSection } = useResumeStore();

    return (
        <div
            data-resume-section-id={sectionId}
            className={cn(
                "hover:cursor-pointer rounded-md transition-all duration-200 ease-in-out",
                isDarkSection
                    ? "hover:bg-white/10 hover:shadow-md"
                    : "hover:bg-black/[0.03] hover:shadow-sm",
                className
            )}
            style={style}
            onClick={() => setActiveSection(sectionId)}
        >
            {children}
        </div>
    );
};

export default SectionWrapper;
