# Future UI

IMPORTANT

This file defines the entire project architecture, workflows, component guidelines, registry protection, and CLI operations. Follow everything stated here.

## 1. Project Context and Markdown Usage

- **Use Available MD Files:** Always read and use all the `.md` files available in the project for context and instructions before starting any task. 
- Currently, unnecessary md files have been removed, and we will write md files one by one as needed. Keep `README.md` and this `GEMINI.md` intact.

## 2. Tech Stack & Primary Library Policy

Future UI is a modern component library built with the following specific tech stack. You MUST follow this exact stack without hallucinating or introducing unrequested frameworks:

* Next.js (latest) - *Note: This version has breaking changes. APIs, conventions, and file structure may differ from older versions. Read Next.js docs before writing code.*
* React 19 - *Prefer `"use client"` for interactive components. Avoid premature optimization (`useMemo`, etc.) unless measurably beneficial.*
* Tailwind CSS 4
* Framer Motion (`framer-motion` / `motion`) — *Use Framer Motion or CSS transitions for all UI motion; do NOT introduce GSAP or other animation engines.*
* Radix UI (headless accessibility primitives when appropriate)
* Three.js / React Three Fiber (`three`, `@react-three/fiber`, `@react-three/drei`) for 3D components, and Lucide (`lucide-react`) for icons

### Primary Library & External Sources Rule (CRITICAL)

* **Our Own Library Is Primary:** Future UI's own components (`src/components/ui/*`) are ALWAYS the primary UI library for both the library itself and the Future UI website/previews. Never build or assemble Future UI components on top of external UI component kits (e.g., `@designcodeio/threeui`, MUI, Chakra, Ant Design, DaisyUI, or generic starter HTML/CSS kits).
* **Upgrade In-House First:** When an existing component lacks a feature, visual polish, or customization option, **upgrade our own component** in `src/components/ui/*` (and its shared tokens/variants) rather than pulling in an external UI component.
* **Free External Sources Only When Needed:** Only when a low-level headless primitive, utility, or 3D/accessibility helper is genuinely needed and cannot be cleanly built from scratch (e.g., Radix UI primitives, Three.js/R3F, Lucide), use **free, open-source (MIT/Apache/ISC)** libraries/components—never paid or Pro-gated external UI packages.

## 2.1 AI Skills & Precedence (For All AI Agents)

Every AI agent working on upgrades, components, website UI, motion, or 3D scenes MUST read and apply the relevant project skills installed under `.agents/skills/`:

* **UI Craft, Polish & Audits:** `frontend-design`, `impeccable` (audit, critique, polish, harden, adapt), `design-taste-frontend` (visual hierarchy & anti-slop direction), `break-ui`, `fix-layout-shift`, `mobile-native`
* **Motion & Framer Motion:** `emil-design-eng`, `animate`, `animation-performance`, `animation-vocabulary`, `apple-design`, `choreograph`, `gestures`, `interrupt-ui`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`, `ask-sonner`
* **3D / WebGL / React Three Fiber:** `threejs-fundamentals`, `threejs-react-three-fiber`, `threejs-materials`, `threejs-lighting`, `threejs-shaders`, `threejs-performance`, `threejs-postprocessing`, `threejs-interaction`, `threejs-animation`, `threejs-loaders`, `threejs-geometry`, `threejs-textures`, `threejs-asset-pipeline`

### Skill Conflict Resolution (`GEMINI.md` Always Wins)

Where any installed skill suggests conventions that conflict with Future UI's architecture, **`GEMINI.md` takes precedence**:

1. **No External Starter Kits (`design-taste-frontend`):** Do NOT use `design-taste-frontend`'s `starter.html`, `system.css`, `system.js`, `assets/ui/*` fragments, `start.mjs` random palettes, or `gate.mjs` static-export scaffold, and ignore its "never violet" rule (`violet` is one of Future UI's 10 standard colors). Apply only its layout, copy, responsiveness, and visual polish principles inside Future UI's Next.js + Tailwind CSS 4 + `src/components/ui/*` system.
2. **No Drop Shadows (`impeccable`):** Ignore any `impeccable` guidance that recommends offset `box-shadow` elevation on UI components; Future UI strictly follows the **No Shadows** rule below (use borders, surface contrast, rings, or theme tokens instead). Also keep Future UI's existing typography and 10-color / `"default"` black-and-white system instead of running `impeccable font-fetch` or swapping palettes.
3. **Motion Stack (`emilkowalski/skills`):** Implement all motion guidance using Framer Motion (`framer-motion` / `motion/react`) or CSS transitions—never GSAP or React Native/Expo APIs. Use Future UI's own components/wrappers rather than external UI recommendations.

## 3. CLI & Component Downloads (CRITICAL)

The main feature of this project is the download of the components. **It must always work properly without any errors, and the components must be fully reusable and bug-free.**

* **Protected Files:** `bin/cli.mjs`, `bin/sync.mjs`, `add-docblocks.mjs`, and any other scripts needed in the project for component downloads.
* **NEVER delete these CLI and utility script files ever.**
* If you need to upgrade them, **always test the changes properly** and thoroughly check if the downloads of the components are working properly or not.

## 4. Component Design & Theming

### UI Consistency Across All Components

Every component in this library must feel like it belongs to the same design system. Follow these rules to maintain visual harmony:

* **Same API shape & full customizability:** All interactive components must expose `variant`, `color`, `theme`, `shape`, and `spacing` props (plus `shadow` only as a backward-compatible no-op API slot where existing components/previews already declare it, without rendering drop shadows), along with `className` and relevant slot/prop overrides so users can fully customize every component's theme, color, design, and behavior. Default values must match (`color="default"`, `shape="default"`, `spacing="default"`, etc.).
* **Cross-component compatibility:** Combining multiple components from `src/components/ui/*` on any page must look cohesive out of the box and respond uniformly when the user switches `theme`, `color`, `variant`, `shape`, or `spacing`.
* **Same visual language:** Two components placed side by side with the same `variant`/`color`/`theme` must look cohesive — same border radius logic, same border/surface weights, and same color mapping.
* **Same color map:** All components must share the same 10-color palette (`default`, `blue`, `emerald`, `rose`, `amber`, `violet`, `indigo`, `sky`, `slate`, `orange`) with identical light/dark mode tailwind classes.
* **Consistent theme behavior:** The 6 themes (`default`, `modern`, `clean`, `futuristic`, `brutal`, `halftone`) must apply the same way across components — same backdrop blur for `modern`, same 4px border for `brutal`, same dot pattern for `halftone`, etc.
* **Preview page structure:** Every component preview page must follow the same layout pattern — the main `variants` prop on `PreviewContainer` controls the primary layout/behavior variant, while styling controls (`style variant`, `theme`, `shape`, `spacing`, and `shadow` if declared by that component) go in `extraControls`.
* **No isolated styles:** Never add component-specific CSS classes that break the shared design language. If a visual change is needed, update the shared theme map so all components benefit uniformly.
* **Dark/light mode parity:** Every component must render correctly in both modes — no washed-out text, no invisible borders, no broken shadows.

* **Universal Variant API & Consistency:** When creating new components, you must keep consistency in mind. If a user uses one variant of all components in their project, they must all be fully consistent and look unified on their website.
  * **Style Variants (`variant`):** `solid` (Solid background), `outline` (Transparent with Border), `ghost` (Transparent, hover effect), `link` (Underlined text).
  * **Color Variants (`color`):** Every component MUST support these 10 distinct color palettes for its styles, mapped correctly for both light and dark modes:
    1. `default` (Black & White - the ultimate default)
    2. `blue` (Blue-600)
    3. `emerald` (Emerald-500)
    4. `rose` (Rose-500)
    5. `amber` (Amber-500)
    6. `violet` (Violet-600)
    7. `indigo` (Indigo-600)
    8. `sky` (Sky-500)
    9. `slate` (Slate-600)
    10. `orange` (Orange-500)
  * **Shape Variants (`shape`):** `default`, `square`, `rounded`, `sharp`. All components must have shape variants.
  * **Spacing Variants (`spacing`):** `default`, `2x`, `4x`, `6x`, `8x`. Applicable to interactive elements and containers.
* **Black and White Default:** **Always default `color` to `"default"` (Black and White)**.
* **Signature Website & Design Token Palette (`src/app/globals.css`):** Future UI uses the **Obsidian & Alabaster + Electric Indigo / Violet** palette:
  * **Light Mode (Alabaster & Ink):** `--background: 240 20% 99%` (`#FCFCFE`), `--foreground: 240 10% 4%` (`#09090B`), `--muted: 240 5% 95%`, `--border: 240 6% 89%`, `--primary: 239 84% 58%` (Electric Indigo), `--secondary: 262 83% 58%` (Luminous Violet).
  * **Dark Mode (Obsidian & Chalk):** `--background: 240 10% 2%` (`#050507`), `--foreground: 0 0% 96%` (`#F5F5F5`), `--card: 240 8% 4%`, `--muted: 240 6% 8%`, `--border: 240 5% 16%`, `--primary: 239 90% 72%` (Luminous Indigo), `--secondary: 263 90% 76%` (Soft Violet).
* **No Shadows:** Do not use `shadow`, `shadow-sm`, `shadow-lg`, or `drop-shadow` in any component.
* **Theme Alignment:** All components and their 10 colors must be fully theme-aligned (look premium in both light and dark modes).
* **Spacing Consistency:** The whole website and all components must follow a **44x spacing consistency** strictly.
* **Premium & Reusable:** All components must be fully optimized, premium, and reusable without modification.

## 5. Documentation & DocBlocks

* **Main/Reusable Components:** When creating new components, always check if the component which is created is the main/reusable component which can be directly used. If it is a main component, you **MUST** add a DocBlock code in it.
* **Component Directory Enforcement:** **ONLY** main/reusable components are permitted to live in the `src/components/ui` directory. All other files (like supporter components, internal utilities, and context files that cannot be used directly in any project) **MUST** be placed completely outside the `ui` directory (for example, in `src/components/internal` or `src/lib`).
* **Supporter Components:** If it is a supporter component (meaning it cannot be used directly in any project), **NEVER** add DocBlock code in it, and ensure it is kept outside the `src/components/ui` directory.

The DocBlock for main components should look like this:

```javascript
/**
 * @registry-slug component-name
 * @registry-name Component Name
 * @registry-description Description
 * @registry-category ui
 * @registry-type components:ui
 */
```

## 6. Registry & Preview Workflow

A component is NOT considered fully integrated until all required website registrations are completed and previewed.

1. **Create File:** Every reusable component must live in `src/components/ui` and be in its own file (`.ts` or `.tsx`). 
2. **Metadata:** Add component metadata to `src/data/component-library-data.ts`. Follow the existing schema exactly. Do not assume or invent schemas.
3. **Preview Registration:** Register the preview inside `src/route-components/PreviewRegistry.tsx`. **Show the component's preview properly in the preview page.**
4. **Sync Registry:** **Sync the registry properly** using `npm run sync`. However, the user controls registry generation—do not run it automatically unless explicitly requested or clearly part of your approved task.
   - *Registry Pipeline:* `JSDoc Metadata -> npm run sync -> src/data/registryData.ts -> Registry API -> CLI`.
5. **Verification:** Run `npm run lint` and `npm run build`. Verify light/dark mode, responsiveness, and variant behavior before completion.

## 7. Existing Architecture & Agent Policies

* **Required File Inspection:** Before modifying any component, icon, metadata, documentation, or CLI script, inspect existing implementations. Follow the exact same structure, naming, typing, export, and registration conventions. Do not guess.
* **No Parallel Systems:** Never create alternative registries, metadata systems, preview systems, or icon systems. Extend the existing architecture.
* **File Scope:** Modify only requested files. No unrelated refactoring or optimization.
* **Generated Files:** Treat generated files (like `src/data/registryData.ts`) as read-only. Never modify them manually.
* **Deletion Protection:** Never delete files automatically. If deletion is needed: list files, explain why, request approval, and wait.
* **Hallucination Prevention:** Do not assume schemas for metadata or structures. Always read existing implementations first.

## 8. AI Workflow, Testing & Token Efficiency

1. **Minimize Token Usage:** Always minimize AI token usage to the least possible — locate targets first, read only necessary line ranges, avoid redundant tool calls or verbose commentary, and keep edits focused.
2. **Strict 3-Step Workflow:**
   - **Step 1 — Research:** First research what the prompt is asking and determine what has to be done.
   - **Step 2 — Work:** Start working and complete the requested changes.
   - **Step 3 — Ask Before Testing:** Do NOT automatically test the website or application after making changes (this overrides any automatic verification/testing instruction elsewhere, such as `npm run lint`, `npm run build`, dev server, or browser checks). Ask the user whether to test the application or not:
     - If the user says **yes**, test the application.
     - Otherwise, do not test and wait for the next command.