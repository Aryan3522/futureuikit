// Only expose dimensions implemented by each registry component.
// Controls lists the dimensions not already wired by the component's own demo.
export const dimensions = {
  color: { prop: "color", values: ["indigo", "emerald"], options: ["default", "blue", "emerald", "rose", "amber", "violet", "indigo", "sky", "slate", "orange"] },
  theme: { prop: "theme", values: ["modern", "clean"], options: ["default", "modern", "clean", "futuristic", "brutal", "halftone"] },
  mode: { prop: "theme", values: ["light", "dark"], options: ["light", "dark"] },
  size: { prop: "size", values: ["sm", "lg"], options: ["sm", "md", "lg"] },
  spacing: { prop: "spacing", values: ["2x", "4x"], options: ["default", "2x", "4x", "6x", "8x"] },
  density: { prop: "spacing", values: ["compact", "relaxed"], options: ["default", "compact", "relaxed"] },
} as const;

export type Axis = keyof typeof dimensions;
export type StyleKey = (typeof dimensions)[Axis]["prop"];
export type PreviewStyles = Partial<Record<StyleKey, string>> & { animation?: "animated" | "static" };
interface Profile { slugs: string[]; axes: Axis[]; controls: Axis[] }

const profiles: Profile[] = [
  { slugs: ["GutterLines", "button", "drawer", "dropdown-menu", "pagination", "perspective-grid", "search-input", "select", "sidebar-button", "skeuomorphic-button", "slider", "toast", "toggle", "toggle-group"], axes: ["color", "size", "spacing"], controls: [] },
  { slugs: ["accordion", "automation-pipeline", "calendar", "cta-banner", "dock", "expanding-card", "footer", "hover-card", "icon-wave", "infinite-slider", "input-otp", "menubar", "minimal-button", "puzzle-game", "text-editor"], axes: ["color", "theme", "spacing"], controls: [] },
  { slugs: ["alert", "avatar", "breadcrumb", "checkbox", "empty-state", "input", "label", "navbar", "progress", "switch", "table", "tabs", "textarea"], axes: ["color", "size"], controls: ["size"] },
  { slugs: ["alert-dialog", "badge", "basic-card", "clay-morph-button", "collapsible", "context-menu", "cursor-glow-button", "glowy", "hover-glare-card", "menu", "nexus-card", "premium-upload-button", "radio-group", "resizable", "scroll-area", "velocity-marquee"], axes: ["color", "spacing"], controls: [] },
  { slugs: ["aspect-ratio", "popover"], axes: ["color"], controls: ["color"] },
  { slugs: ["basic-loader", "boxy-bounce", "boxy-shift", "modal", "search"], axes: ["color", "size"], controls: [] },
  { slugs: ["bento-grid", "boxy-rotate", "date-picker", "faq", "pricing", "scroll-text-reveal", "separator", "sidebar", "skeleton", "stats", "stepper", "testimonials"], axes: ["color"], controls: [] },
  { slugs: ["card"], axes: ["color", "theme", "size", "spacing"], controls: ["size"] },
  { slugs: ["data-table"], axes: ["color", "theme", "density"], controls: ["density"] },
  { slugs: ["dot-background", "error-page", "scroll-progress"], axes: ["color", "theme", "size"], controls: [] },
  { slugs: ["file-upload"], axes: ["color", "theme", "size", "spacing"], controls: ["theme", "size", "spacing"] },
  { slugs: ["glass-panel", "highlighter", "point-cursor", "text-3d-flip", "typing-animation"], axes: ["color", "spacing"], controls: ["spacing"] },
  { slugs: ["kbd"], axes: ["color", "size"], controls: ["color"] },
  { slugs: ["otp-input"], axes: ["color", "mode", "spacing"], controls: ["mode"] },
  { slugs: ["primary"], axes: ["color", "spacing"], controls: ["color"] },
  { slugs: ["slide-up-reveal", "text-system"], axes: ["color", "spacing"], controls: ["color", "spacing"] },
  { slugs: ["sonner"], axes: ["color", "mode", "size", "spacing"], controls: ["mode"] },
  { slugs: ["theme-toggle"], axes: ["color", "size"], controls: ["color", "size"] },
  { slugs: ["tooltip"], axes: ["color", "theme", "size", "spacing"], controls: [] },

];

const bySlug = new Map(profiles.flatMap(profile => profile.slugs.map(slug => [slug, profile] as const)));
export function getProfile(slug: string) {
  return bySlug.get(slug);
}

export function exampleStyles(axes: Axis[], index: 0 | 1): PreviewStyles {
  return Object.fromEntries(axes.map(axis => {
    const { prop, values } = dimensions[axis];
    return [prop, values[index]];
  }));
}
