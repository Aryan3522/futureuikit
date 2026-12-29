# Future UI — Design System & Tokens

> Single canonical source of design rules, color palette, typography, spacing, layout, elevation, and motion conventions for the Future UI website (`futureuikit.vercel.app`). CSS variables live in [`src/app/globals.css`](src/app/globals.css). Where any external guide conflicts with this file or [`GEMINI.md`](GEMINI.md), these rules win.

---

## 1. Core Principles

- **One Palette, Neutral First:** Monochrome **Obsidian & Alabaster** surfaces with a **single restrained accent** (**Electric Indigo**). Do not mix competing gradients, rainbow effects, or secondary neon glows on pages.
- **Border-First Flat Elevation:** **Zero drop shadows** (`shadow`, `shadow-sm`, `shadow-lg`, `drop-shadow`). Create depth using `1px` hairline borders (`border-border`), subtle surface shifts (`bg-background` → `bg-card` → `bg-muted/30`), and focus rings (`ring-ring`).
- **One Design Rule Across Pages:** Every page shares the same container width, header/footer chrome, corner radii, vertical rhythm, and dark/light parity.
- **Lightweight by Default:** Do not mount heavy 3D/WebGL canvases on the homepage. Prefer pure CSS loops, semantic HTML, and crisp `1px` architectural wireframes for previews.
- **Honest UI:** Never render fabricated testimonials, fake metrics, fake discounts, or misleading badges.

---

## 2. Color Palette (`src/app/globals.css`)

| Token | Light (Alabaster & Ink) | Dark (Obsidian & Chalk) | Usage |
| :--- | :--- | :--- | :--- |
| `--background` | `240 20% 99%` (`#FCFCFE`) | `240 10% 2%` (`#050507`) | Page canvas |
| `--card` | `240 20% 99%` (`#FCFCFE`) | `240 8% 4%` (`#09090B`) | Cards, panels, order summary |
| `--foreground` | `240 10% 4%` (`#09090B`) | `0 0% 96%` (`#F5F5F5`) | Primary ink, headings, solid buttons |
| `--muted` | `240 5% 95%` | `240 6% 8%` | Subtle tracks, pills, code blocks |
| `--muted-foreground` | `240 4% 44%` | `240 5% 64%` | Secondary copy, labels, captions |
| `--border` | `240 6% 89%` | `240 5% 16%` | `1px` hairlines and dividers |
| `--primary` | `239 84% 58%` (`#3B41EE`) | `239 90% 72%` (`#7479F7`) | **Single brand accent** (Electric Indigo) |
| `--ring` | `239 84% 58%` | `239 90% 72%` | Keyboard focus outlines |
| `--destructive` | `0 84.2% 60.2%` | `0 62.8% 30.6%` | Error/destructive states only |

*Semantic status colors (emerald for verified/free, amber for test/pending) are reserved strictly for status indicators.*

---

## 3. Typography

| Role | Family | Weight & Tracking | Typical Scale |
| :--- | :--- | :--- | :--- |
| **Display / Headings** | `Geist Sans` (`font-display`) | `600` (`font-semibold`), `tracking-tighter` / `tracking-tight` | H1 `clamp(2.5rem, 6vw, 4.5rem)`, H2 `clamp(1.875rem, 3.5vw, 2.75rem)` |
| **Body / UI** | `Geist Sans` | `400` / `500`, `leading-relaxed` | `14px`–`16px` (`text-sm` / `text-base`) |
| **Mono / Labels / CLI** | `JetBrains Mono` (`font-mono-label`) | `400`–`600`, uppercase eyebrows `tracking-[0.16em]` | `11px`–`12px` (`text-[11px]` / `text-xs`) |
| **Monumental Wordmark** | `Syne` (`font-wordmark`) | `800` (`font-extrabold`), `tracking-[-0.03em]` | Footer marquee only (`clamp(3.5rem, 11vw, 9.5rem)`) |

---

## 4. Layout, Spacing & Radii

- **Strict 4px grid** (prefer `4px`/`8px`/`16px`/`24px`/`32px`/`48px`/`64px` steps).
- **Container Spine (strict):** Every top bar, header row, page section, layout wrapper (`/`, `/components`, `/docs`), and footer tier locks strictly to `mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8`. Outer `border-t`/`border-b` rules may run full viewport width, while all visible content shares the exact same left/right rails.
- **Footer Pattern (`chaosmos.studio`-inspired interactive toybox):** Full-width `max-w-[1400px]` inner editorial stack (monumental engraved `FUTUREUIKIT × MENDSPIRE` marquee → tagline/contact/socials/CLI pill → inline nav/legal/copyright row → hint + `Re-drop` & `Top` controls) sitting cleanly over a zero-dependency interactive physics layer of draggable miniature Future UI components (buttons, pills, keycaps, toggles, icon chips).
- **Section rhythm:** `py-16 md:py-20` with crisp `border-t border-border/60` separators.
- **Chrome heights (CSS vars in `globals.css`):**
  - `--announcement-height: 2.25rem` (`36px`) — top update bar.
  - `--header-height: 4rem` (`64px`) — sticky navbar.
  - `--chrome-height: calc(var(--header-height) + var(--announcement-height))` (`100px`).
- **Full-height flows** (checkout, payment, confirmation): `min-h-[calc(100dvh-var(--chrome-height))]` so the footer sits strictly below the initial viewport.
- **Corner radii:**
  - Pills / announcement badges: `rounded-full`
  - Buttons / inputs / code blocks: `rounded-lg` (`8px`) or `rounded-xl` (`12px`)
  - Cards / showcase tiles: `rounded-xl` (`12px`) or `rounded-2xl` (`16px`)

---

## 5. Motion Rules

- **Continuous ambient loops** (marquees): pure GPU-composited CSS (`translate3d`), `pause` on hover, and `motion-reduce:animate-none`.
- **Interactive state & reveals:** `framer-motion` with `<MotionConfig reducedMotion="user">`, fast `ease-out` (`[0.22, 1, 0.36, 1]`, `160ms–350ms`), or restrained springs (`stiffness: 420, damping: 36`).
- **One focal effect per section/card.** No decorative looping glows.

---

## 6. Ownership & Brand Rules

- **Future UI** is a product of **MendSpire** (`https://mendspire.vercel.app/`).
- Preserve Future UI's independent brand in the header; surface MendSpire clearly in the homepage provenance line, legal pages, structured data (`@id: https://mendspire.vercel.app/#organization`), and footer (`FUTUREUIKIT × MENDSPIRE` marquee + copyright + support email).
