import { motion } from "framer-motion";
import SectionTitle from "./SectionTitle";
import SectionWrapper from "../../shared/SectionWrapper";
import { GlobalSettings } from "@/types/resume";
import { normalizeRichTextContent } from "@/lib/richText";

interface SkillSectionProps {
    skill?: string;
    globalSettings?: GlobalSettings;
    showTitle?: boolean;
    isSidebar?: boolean;
}

const SkillSection = ({ skill, globalSettings, showTitle = true, isSidebar = false }: SkillSectionProps) => {
    return (
        <SectionWrapper sectionId="skills" style={{ marginTop: `${globalSettings?.sectionSpacing || 24}px` }} isDarkSection={isSidebar}>
            <SectionTitle type="skills" globalSettings={globalSettings} showTitle={showTitle} isSidebar={isSidebar} />
            <motion.div style={{ marginTop: `${globalSettings?.paragraphSpacing}px` }}>
                <motion.div
                    className="text-baseFont"
                    layout="position"
                    style={{
                        fontSize: `${globalSettings?.baseFontSize || 14}px`,
                        lineHeight: globalSettings?.lineHeight || 1.6,
                        color: isSidebar ? "rgba(255,255,255,0.9)" : undefined
                    }}
                    dangerouslySetInnerHTML={{ __html: normalizeRichTextContent(skill) }}
                />
            </motion.div>
        </SectionWrapper>
    );
};

export default SkillSection;