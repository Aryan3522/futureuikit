"use client";

import React, { createContext, useContext } from "react";

export type PreviewMode = "showcase" | "playground" | "example";

const PreviewModeContext = createContext<PreviewMode>("playground");

export function PreviewModeProvider({
  mode,
  children,
}: {
  mode: PreviewMode;
  children: React.ReactNode;
}) {
  return (
    <PreviewModeContext.Provider value={mode}>
      {children}
    </PreviewModeContext.Provider>
  );
}

export function usePreviewMode(): PreviewMode {
  return useContext(PreviewModeContext);
}
