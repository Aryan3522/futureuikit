"use client";

import { PreviewChoice } from "./PreviewChoice";
import React, { createContext, useContext, useState } from "react";
import { dimensions, getProfile, type PreviewStyles, type StyleKey } from "./preview-presets";
import { usePreviewMode } from "./preview-context";

const StyleContext = createContext<PreviewStyles>({});
const ControlContext = createContext<React.ReactNode>(null);

export function useIconExample() {
  return useContext(StyleContext).animation;
}

export function usePreviewStyles() {
  const styles = useContext(StyleContext);
  // Compound components often expose different props on their root and slots.
  return (...keys: StyleKey[]): Record<string, string> => {
    const props: Record<string, string> = {};
    for (const key of keys) {
      const value = styles[key];
      if (value !== undefined) props[key] = value;
    }
    return props;
  };
}

export function useStyleControls() {
  return useContext(ControlContext);
}

export function PreviewStyleProvider({ slug, preset, children }: {
  slug: string;
  preset?: PreviewStyles;
  children: React.ReactNode;
}) {
  const mode = usePreviewMode();
  const [settings, setSettings] = useState<PreviewStyles>({});
  const controls = getProfile(slug)?.controls;
  const panel = mode === "playground" && controls?.length ? controls.map(axis => {
    const { prop, options } = dimensions[axis];
    return <PreviewChoice key={axis} label={prop} values={options} active={settings[prop]}
      onChange={value => setSettings(old => ({ ...old, [prop]: value }))} />;
  }) : null;
  return (
    <StyleContext.Provider value={preset ?? settings}>
      <ControlContext.Provider value={panel}>{children}</ControlContext.Provider>
    </StyleContext.Provider>
  );
}
