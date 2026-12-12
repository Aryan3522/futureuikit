# Workspace Rules

## Protected Files (CRITICAL)

The following files are core to the infrastructure of Future UI and must **NEVER** be deleted by any AI agent under any circumstances:

1. `bin/cli.mjs` - The CLI script used by users to download components.
2. `bin/sync.mjs` - The sync script used to build the registry.
3. `add-docblocks.mjs` - The utility script used for injecting and managing JSDoc block metadata.

If you are asked to clean up files or delete scripts, you must explicitly exclude these files.

## Component Directory Architecture & Primary Library Rule

1. **`src/components/ui`:** This directory is strictly reserved **ONLY** for main, fully reusable components. Every `.tsx` or `.ts` file inside this folder will automatically be picked up by the registry tools.
2. **Supporter Components / Utils:** Any files that support a main component but cannot be used standalone by a user (e.g. internal contexts, subcomponents, hooks) **MUST NEVER** be placed in `src/components/ui/`. They must be stored outside this directory (e.g., in `src/components/internal`, `src/lib`, etc.).
3. **Use Our Own Library First:** Always build and upgrade UI using Future UI's own components (`src/components/ui/*`). Do NOT introduce external UI component kits (e.g., `@designcodeio/threeui`, MUI, Chakra). Only if a low-level primitive, icon, or 3D/accessibility helper is genuinely needed, use free open-source (MIT/Apache/ISC) dependencies.
4. **Cross-Component Theme & Full Customizability:** Every component must remain visually compatible with all other Future UI components and allow users to customize `variant`, `color`, `theme`, `shape`, `spacing`, `className`, and design tokens consistently.

## Installed Project Skills (Mandatory Usage)

Every AI agent upgrading the project, UI, components, motion, or 3D scenes must consult the relevant skills in `.agents/skills/` while strictly obeying `GEMINI.md` (`GEMINI.md` overrides any conflicting skill defaults such as external starter templates, non-Framer-Motion engines, or drop shadows):

- **Design, Audit & Polish:** `frontend-design`, `impeccable`, `design-taste-frontend`, `break-ui`, `fix-layout-shift`, `mobile-native`
- **Motion & Micro-Interactions (Framer Motion / CSS):** `emil-design-eng`, `animate`, `animation-performance`, `animation-vocabulary`, `apple-design`, `choreograph`, `gestures`, `interrupt-ui`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`, `ask-sonner`
- **3D & Shaders (Three.js / R3F):** `threejs-fundamentals`, `threejs-react-three-fiber`, `threejs-materials`, `threejs-lighting`, `threejs-shaders`, `threejs-performance`, `threejs-postprocessing`, `threejs-interaction`, `threejs-animation`, `threejs-loaders`, `threejs-geometry`, `threejs-textures`, `threejs-asset-pipeline`

## AI Workflow, Testing & Token Efficiency

1. **Minimize Token Usage:** Always minimize AI token usage to the least possible — use targeted searches and narrow file reads, avoid redundant tool calls, and keep responses concise.
2. **Strict 3-Step Workflow:**
   - **Step 1 — Research:** First research what the prompt is asking and what has to be done.
   - **Step 2 — Work:** Start working and complete the requested changes.
   - **Step 3 — Ask Before Testing:** Do NOT test the website or application automatically after every change. Ask the user whether to test the application or not — only test if the user says yes; otherwise wait for the next command.
