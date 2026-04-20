import React from "react";
import { ResumeData } from "@/types/resume";
import SectionWrapper from "./SectionWrapper";
import CertificatesSection from "./CertificatesSection";

interface SectionTitleComponent {
  (props: { type: string; globalSettings: ResumeData["globalSettings"] }): React.ReactElement;
}

interface CustomSectionComponent {
  (props: {
    title: string;
    sectionId: string;
    items: ResumeData["customData"][string];
    globalSettings: ResumeData["globalSettings"];
    showTitle?: boolean;
  }): React.ReactElement;
}

/** Shared renderers for certificates and custom sections used by all templates */
export function renderCertificatesSection(
  data: ResumeData,
  SectionTitle: SectionTitleComponent,
): React.ReactElement {
  return (
    <SectionWrapper sectionId="certificates" style={{ marginTop: `${data.globalSettings?.sectionSpacing || 24}px` }}>
      <SectionTitle type="certificates" globalSettings={data.globalSettings} />
      <CertificatesSection certificates={data.certificates} />
    </SectionWrapper>
  );
}

export function renderCustomSection(
  sectionId: string,
  data: ResumeData,
  CustomSection: CustomSectionComponent,
  showTitle?: boolean,
): React.ReactElement | null {
  if (sectionId in data.customData) {
    const title = data.menuSections.find((s) => s.id === sectionId)?.title || sectionId;
    return (
      <CustomSection
        title={title}
        sectionId={sectionId}
        items={data.customData[sectionId]}
        globalSettings={data.globalSettings}
        showTitle={showTitle}
      />
    );
  }
  return null;
}
