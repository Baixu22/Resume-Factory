"use client";

import React from "react";
import { IDockviewPanelProps } from "dockview-react";
import PreviewPanelComponent from "@/components/preview";

/**
 * Dockview wrapper for the Preview panel.
 *
 * CRITICAL: This panel contains the `#resume-preview` element which is
 * required for PDF export. The inner PreviewPanelComponent always renders
 * this element regardless of dock/floating state.
 *
 * Sets min-width/min-height to prevent A4 paper from being squished.
 */
const PreviewPanel = (_props: IDockviewPanelProps) => {
  return (
    <div
      className="relative h-full overflow-y-auto min-w-[380px] min-h-[480px]"
      data-preview-scroll-container="true"
      style={{
        /* Layered background: radial vignette over warm neutral base */
        background:
          "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.985 0.003 80) 0%, oklch(0.965 0.006 80) 60%, oklch(0.95 0.008 80) 100%)",
      }}
    >
      <style>{`
        .dark [data-preview-scroll-container] {
          background: radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.17 0.008 260) 0%, oklch(0.13 0.006 260) 60%, oklch(0.10 0.005 260) 100%) !important;
        }
      `}</style>
      <PreviewPanelComponent
        sidePanelCollapsed={false}
        editPanelCollapsed={false}
        previewPanelCollapsed={false}
        toggleSidePanel={() => { }}
        toggleEditPanel={() => { }}
        togglePreviewPanel={() => { }}
      />
    </div>
  );
};

export default PreviewPanel;
