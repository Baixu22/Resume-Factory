import React from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { cn, formatDateString } from "@/lib/utils";
import { BasicInfo, getBorderRadiusValue, GlobalSettings } from "@/types/resume";
import { ResumeTemplate } from "@/types/template";
import SectionWrapper from "../../shared/SectionWrapper";
import { useTranslations, useLocale } from "@/i18n/compat/client";
import GithubContribution from "@/components/shared/GithubContribution";
import { getCustomFieldDisplayText, getCustomFieldHref, shouldShowCustomFieldLabelPrefix } from "@/lib/customField";

interface BaseInfoProps {
    basic: BasicInfo | undefined;
    globalSettings: GlobalSettings | undefined;
    template?: ResumeTemplate;
    isSidebar?: boolean;
}

const BaseInfo = ({ basic = {} as BasicInfo, globalSettings, template, isSidebar = false }: BaseInfoProps) => {
    const t = useTranslations("workbench");
    const locale = useLocale();
    const useIconMode = globalSettings?.useIconMode ?? false;
    const layout = basic?.layout || "center";

    const getIcon = (iconName: string | undefined) => {
        const IconComponent = Icons[iconName as keyof typeof Icons] as React.ElementType;
        return IconComponent ? <IconComponent className="w-4 h-4" /> : null;
    };

    const getOrderedFields = React.useMemo(() => {
        if (!basic.fieldOrder) {
            return [{ key: "email", value: basic.email, icon: basic.icons?.email || "Mail", label: "电子邮箱", visible: true, custom: false }]
                .filter((item) => Boolean(item.value && item.visible));
        }
        return basic.fieldOrder
            .filter((field) => field.visible !== false && field.key !== "name" && field.key !== "title")
            .map((field) => ({
                key: field.key, value: field.key === "birthDate" && basic[field.key] ? formatDateString(basic[field.key] as string, locale) : (basic[field.key] as string),
                icon: basic.icons?.[field.key] || "User", label: field.label, visible: field.visible, custom: field.custom,
            }))
            .filter((item) => Boolean(item.value));
    }, [basic]);

    const allFields = [
        ...getOrderedFields,
        ...(basic.customFields?.filter((field) => field.visible !== false && Boolean(getCustomFieldDisplayText(field))).map((field) => ({
            key: field.id, value: getCustomFieldDisplayText(field), icon: field.icon, label: field.label, visible: true, custom: true, displayLabel: field.displayLabel, href: getCustomFieldHref(field),
        })) || []),
    ];

    const nameField = basic.fieldOrder?.find((f) => f.key === "name") || { key: "name", label: "姓名", visible: true };
    const titleField = basic.fieldOrder?.find((f) => f.key === "title") || { key: "title", label: "职位", visible: true };

    const PhotoComponent = basic.photo && basic.photoConfig?.visible && !isSidebar && (
        <motion.div layout="position">
            <div style={{ width: `${basic.photoConfig?.width || 100}px`, height: `${basic.photoConfig?.height || 100}px`, borderRadius: getBorderRadiusValue(basic.photoConfig || { borderRadius: "none", customBorderRadius: 0 }), overflow: "hidden" }}>
                <img src={basic.photo} alt={`${basic.name}'s photo`} className="w-full h-full object-cover" />
            </div>
        </motion.div>
    );

    const sidebarTextColor = "#ffffff";
    const sidebarSubColor = "rgba(255,255,255,0.8)";

    if (isSidebar) {
        return (
            <div className="flex flex-col items-center text-center">
                {basic.photo && basic.photoConfig?.visible && (
                    <div
                        className="mb-4"
                        style={{
                            width: "80px",
                            height: "80px",
                            borderRadius: "50%",
                            overflow: "hidden",
                            border: "3px solid rgba(255,255,255,0.3)"
                        }}
                    >
                        <img src={basic.photo} alt={`${basic.name}'s photo`} className="w-full h-full object-cover" />
                    </div>
                )}
                {nameField.visible !== false && basic[nameField.key] && (
                    <motion.h1
                        layout="position"
                        className="font-bold whitespace-pre-wrap break-words text-center"
                        style={{ fontSize: "24px", color: sidebarTextColor }}
                    >
                        {basic[nameField.key] as string}
                    </motion.h1>
                )}
                {titleField.visible !== false && basic[titleField.key] && (
                    <motion.h2
                        layout="position"
                        className="whitespace-pre-wrap break-words text-center mt-1"
                        style={{ fontSize: "14px", color: sidebarSubColor }}
                    >
                        {basic[titleField.key] as string}
                    </motion.h2>
                )}

                {/* Contact info in sidebar */}
                <div className="mt-6 w-full space-y-2">
                    {allFields.map((item) => {
                        const customFieldHref = item.custom && "href" in item && typeof item.href === "string" ? item.href : null;
                        return (
                            <div key={item.key} className="flex items-center gap-2 text-sm">
                                {useIconMode && getIcon(item.icon)}
                                {item.key === "email" ? (
                                    <a href={`mailto:${item.value}`} className="underline truncate" style={{ color: sidebarSubColor }}>{item.value}</a>
                                ) : customFieldHref ? (
                                    <a href={customFieldHref} target="_blank" rel="noopener noreferrer" className="underline truncate" style={{ color: sidebarSubColor }}>{item.value}</a>
                                ) : (
                                    <span style={{ color: sidebarSubColor }}>{item.value}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <SectionWrapper sectionId="basic" isDarkSection={isSidebar}>
            <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-6 flex-1 min-w-0">
                    {PhotoComponent}
                    <div className="flex flex-col text-left min-w-0">
                        {nameField.visible !== false && basic[nameField.key] && (
                            <motion.h1 layout="position" className="font-bold whitespace-pre-wrap break-words" style={{ fontSize: "30px" }}>
                                {basic[nameField.key] as string}
                            </motion.h1>
                        )}
                        {titleField.visible !== false && basic[titleField.key] && (
                            <motion.h2 layout="position" className="whitespace-pre-wrap break-words" style={{ fontSize: "18px" }}>
                                {basic[titleField.key] as string}
                            </motion.h2>
                        )}
                    </div>
                </div>
                <motion.div layout="position" className="grid grid-cols-2 gap-x-8 gap-y-2 justify-start shrink-0" style={{ fontSize: `${globalSettings?.baseFontSize || 14}px`, color: "rgb(75, 85, 99)", maxWidth: "600px" }}>
                    {allFields.map((item) => {
                        const customFieldHref = item.custom && "href" in item && typeof item.href === "string" ? item.href : null;
                        return (
                            <motion.div key={item.key} className="flex items-center whitespace-nowrap overflow-hidden">
                                {useIconMode ? (
                                    <div className="flex items-center gap-1">
                                        {getIcon(item.icon)}
                                        {item.key === "email" ? <a href={`mailto:${item.value}`} className="underline">{item.value}</a> : customFieldHref ? <a href={customFieldHref} target="_blank" rel="noopener noreferrer" className="underline truncate">{item.value}</a> : <span>{item.value}</span>}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        {!item.custom && <span>{t(`basicPanel.basicFields.${item.key}`)}:</span>}
                                        {item.custom && shouldShowCustomFieldLabelPrefix(item) && <span>{item.label}:</span>}
                                        {customFieldHref ? <a href={customFieldHref} target="_blank" rel="noopener noreferrer" className="truncate underline">{item.value}</a> : <span className="truncate">{item.value}</span>}
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
            {basic.githubContributionsVisible && (
                <GithubContribution className="mt-2" githubKey={basic.githubKey} username={basic.githubUseName} />
            )}
        </SectionWrapper>
    );
};

export default BaseInfo;