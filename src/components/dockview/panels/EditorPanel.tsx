"use client";

import { IDockviewPanelProps } from "dockview-react";
import { EditPanel } from "@/components/editor/EditPanel";

/**
 * Dockview wrapper for the Editor panel.
 * Renders the existing EditPanel inside a Dockview panel container.
 */
const EditorPanel = (_props: IDockviewPanelProps) => {
  return (
    <div className="h-full min-w-[320px] bg-background">
      <EditPanel />
    </div>
  );
};

export default EditorPanel;
