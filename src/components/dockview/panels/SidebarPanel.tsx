"use client";

import { IDockviewPanelProps } from "dockview-react";
import { SidePanel } from "@/components/editor/SidePanel";

/**
 * Dockview wrapper for the Sidebar (settings panel).
 * Renders the existing SidePanel inside a Dockview panel container.
 */
const SidebarPanel = (_props: IDockviewPanelProps) => {
  return (
    <div className="h-full min-w-[220px] overflow-y-auto bg-muted/20">
      <SidePanel />
    </div>
  );
};

export default SidebarPanel;
