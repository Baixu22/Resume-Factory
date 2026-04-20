"use client";

import React, { createContext, useContext } from "react";
import { DockviewApi } from "dockview-react";

/**
 * Context for sharing the DockviewApi instance across components.
 * This allows PreviewDock, useWorkbenchHotkeys, etc. to access
 * the API without prop drilling.
 */
const DockviewApiContext = createContext<DockviewApi | null>(null);

export function DockviewApiProvider({
  api,
  children,
}: {
  api: DockviewApi | null;
  children: React.ReactNode;
}) {
  return (
    <DockviewApiContext.Provider value={api}>
      {children}
    </DockviewApiContext.Provider>
  );
}

export function useDockviewApi(): DockviewApi | null {
  return useContext(DockviewApiContext);
}
