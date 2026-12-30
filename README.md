# Future UI — Motion-first Component Library for Next.js

[![npm version](https://img.shields.io/npm/v/futureuikit?color=%236366f1&label=npm&style=flat-square)](https://www.npmjs.com/package/futureuikit)
[![npm downloads](https://img.shields.io/npm/dm/futureuikit?color=%236366f1&style=flat-square)](https://www.npmjs.com/package/futureuikit)
[![license](https://img.shields.io/npm/l/futureuikit?color=%236366f1&style=flat-square)](https://github.com/Aryan3522/futureuikit/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Aryan3522/future-ui?color=%236366f1&style=flat-square)](https://github.com/Aryan3522/futureuikit/stargazers)

**Future UI** is an open-source CLI-powered component library built specifically for **Next.js 16** and **React 19**. Each component is crafted with **Framer Motion**, **Tailwind CSS 4**, and **Radix UI** — delivering cinematic animations, glassmorphism, and a seamless dark/light theme system out of the box.

> **Live Demo & Docs →** [futureuikit.vercel.app](https://futureuikit.vercel.app)

---

## ✨ Why Future UI?

- 🎬 **Motion-first** — Every component is animated with Framer Motion physics springs
- 🌗 **Theme-adaptive** — Full dark/light mode support using CSS variables
- ⚡ **CLI-powered** — Install individual components directly into your codebase (zero runtime bundle)
- 🔒 **Zero lock-in** — You own the code. No runtime dependency on Future UI after install
- 🧩 **91 free components** — Buttons, loaders, cards, calendars, forms, navigation, error pages, and more (+ **21 Premium** flagship modules)
- 🏗️ **App Router ready** — Built for Next.js 16 App Router

---

## 🎨 Color Palette & Design Tokens

Future UI uses the **Obsidian & Alabaster + Electric Indigo / Violet** signature palette (defined in [`src/app/globals.css`](src/app/globals.css)), pairing a monochrome base (`color="default"`) with restrained indigo and violet accents:

| Token | Light Mode (Alabaster & Ink) | Dark Mode (Obsidian & Chalk) | Role |
| :--- | :--- | :--- | :--- |
| `--background` | `hsl(240 20% 99%)` · `#FCFCFE` | `hsl(240 10% 2%)` · `#050507` | Page canvas |
| `--foreground` | `hsl(240 10% 4%)` · `#09090B` | `hsl(0 0% 96%)` · `#F5F5F5` | Primary ink & headings |
| `--muted` | `hsl(240 5% 95%)` | `hsl(240 6% 8%)` | Subtle surfaces & tracks |
| `--border` | `hsl(240 6% 89%)` | `hsl(240 5% 16%)` | 1px hairline borders |
| `--primary` | `hsl(239 84% 58%)` · `#3B41EE` | `hsl(239 90% 72%)` · `#7479F7` | Electric Indigo accent |
| `--secondary` | `hsl(262 83% 58%)` · `#7C3AED` | `hsl(263 90% 76%)` · `#AE85FA` | Luminous Violet accent |

All interactive components also support **10 universal color palettes** (`default`, `blue`, `emerald`, `rose`, `amber`, `violet`, `indigo`, `sky`, `slate`, `orange`), **6 themes**, **4 shapes**, and **4x spacing**.

---

## 🚀 Quick Start

**Step 1: Initialize the Project**
Initialize your project with the Future UI core theme (colors, animations, and dark mode configuration):
```bash
npx futureuikit init
```

**Step 2: Add Components**
Install any component directly into your project with one command:

```bash
npx futureuikit add <component-slug...>
```

### Examples

```bash
# Add multiple components in one command
npx futureuikit add button card

# Add a responsive navbar
npx futureuikit add navbar

# Add a pricing section
npx futureuikit add pricing

# List all available registry components
npx futureuikit list
```

The CLI will:
1. **Detect** your project structure (`src/` or root, TypeScript or JavaScript)
2. **Create** `lib/utils.ts` with the `cn` helper if needed
3. **Install** all required dependencies automatically
4. **Copy** the component file into `components/ui/`

---

## 📦 Available Components

### Free Registry Components (95 + 303+ Icons)

| Slug | Component | Category |
|------|-----------|----------|
| `accordion` | Accordion | Layout |
| `alert` | Alert | UI |
| `alert-dialog` | Alert Dialog | Feedback |
| `aspect-ratio` | Aspect Ratio | Layout |
| `automation-pipeline` | Automation Pipeline | UI |
| `avatar` | Avatar | UI |
| `badge` | Badge | Display |
| `basic-card` | Basic Card | Display |
| `basic-loader` | Basic Loader | Loader |
| `bento-grid` | Bento Grid | Layout |
| `boxy-bounce` | Bouncy Loader | Loader |
| `boxy-rotate` | Rotating Loader | Loader |
| `boxy-shift` | Boxy Loader | Loader |
| `breadcrumb` | Breadcrumb | UI |
| `button` | Button | Form |
| `calendar` | Calendar | Utility |
| `card` | Card | Layout |
| `checkbox` | Checkbox | UI |
| `clay-morph-button` | Clay Morphism Button | Form |
| `collapsible` | Collapsible | Layout |
| `context-menu` | Context Menu | Navigation |
| `cta-banner` | CTA Banner | Layout |
| `cursor-glow-button` | Cursor Glow Button | Form |
| `date-picker` | Date Picker | Form |
| `dock` | Dock | Navigation |
| `dot-background` | Dot Background | Background |
| `drawer` | Drawer | Feedback |
| `dropdown-menu` | Dropdown Menu | Navigation |
| `empty-state` | Empty State | Feedback |
| `error-page` | Error Page | Feedback |
| `expanding-card` | Expanding Flex Card | Display |
| `faq` | FAQ | Layout |
| `file-upload` | FileUpload | Form |
| `footer` | Footer | Layout |
| `glass-panel` | Glass Panel | Display |
| `glowy` | Glowy Button | Form |
| `GutterLines` | GutterLines | Background |
| `highlighter` | Highlighter | Typography |
| `hover-card` | Hover Card | Navigation |
| `hover-glare-card` | Hover Glare Card | Display |
| `icon-wave` | Icon Wave | UI |
| `infinite-slider` | Infinite Carousel Slider | Display |
| `input` | Input | UI |
| `input-otp` | Input Otp | Form |
| `kbd` | Kbd | Utility |
| `label` | Label | UI |
| `menu` | Circle Navigation Menu | Navigation |
| `menubar` | Menubar | Navigation |
| `minimal-button` | Minimal Button | Form |
| `modal` | Modal | Feedback |
| `navbar` | Navbar | Navigation |
| `nexus-card` | Nexus Card | Display |
| `otp-input` | Premium OTP Input | Form |
| `pagination` | Pagination | Navigation |
| `perspective-grid` | Perspective Grid | Background |
| `point-cursor` | Point Cursor | UI |
| `popover` | Popover | UI |
| `premium-upload-button` | Premium Upload Button | Form |
| `pricing` | Pricing | Layout |
| `primary` | Primary Button | Form |
| `progress` | Progress | UI |
| `puzzle-game` | Puzzle Game | UI |
| `radio-group` | Radio Group | Form |
| `resizable` | Resizable | Layout |
| `scroll-area` | Scroll Area | Layout |
| `scroll-progress` | Scroll Progress | UI |
| `scroll-text-reveal` | Scroll Text Reveal | Typography |
| `search` | Search | Form |
| `search-input` | Search Input | Form |
| `select` | Select | Form |
| `separator` | Separator | UI |
| `sidebar` | Sidebar | Navigation |
| `sidebar-button` | Sidebar Button | Navigation |
| `skeleton` | Skeleton | Loader |
| `skeuomorphic-button` | Skeuomorphic Button | Form |
| `slide-up-reveal` | Slide Up Reveal | Typography |
| `slider` | Slider | Form |
| `sonner` | Sonner | Feedback |
| `stats` | Stats | Layout |
| `stepper` | Stepper | Navigation |
| `switch` | Switch | UI |
| `table` | Table | UI |
| `tabs` | Tabs | UI |
| `testimonials` | Testimonials | Layout |
| `text-3d-flip` | Text 3d Flip | Typography |
| `text-editor` | Text Editor | UI |
| `text-system` | Typography System | Typography |
| `textarea` | Textarea | UI |
| `theme-toggle` | Theme Toggle | Utility |
| `toast` | Toast Notification | Feedback |
| `toggle` | Toggle | Form |
| `toggle-group` | Toggle Group | Form |
| `tooltip` | Tooltip | Navigation |
| `typing-animation` | Typing Animation | Typography |
| `velocity-marquee` | Velocity Marquee | Display |

### ✨ Premium Plan Components (21)

> These flagship components are part of Future UI's affordable monthly/yearly Premium plans and are not served from the free public CLI registry.

| Slug | Component | Category |
|------|-----------|----------|
| `ai-chat` | AI Chat Interface | Application |
| `automotive-carousel` | Automotive Carousel | Display |
| `bmw-m4` | BMW M4 | UI |
| `browser-window` | Browser Window | Application |
| `calculator` | Calculator | Utility |
| `cinematic-error` | Cinematic Error | Feedback |
| `command-palette` | Command Palette | Navigation |
| `dynamic-form` | Dynamic Form System | Form |
| `filter-builder` | Filter Builder | Form |
| `form-builder` | FormBuilder | Form |
| `icon-cloud` | Icon Cloud | Display |
| `kanban` | Kanban Board | Board |
| `noir-hero-3d` | Noir Hero 3D | Display |
| `otp-verification` | OTP Verification | Form |
| `particles` | Particles | Background |
| `project-deck` | Project Deck | Display |
| `puzzle-video` | Puzzle Video | Display |
| `rich-text-editor` | Rich Text Editor | Editor |
| `scifi-helmet` | Sci-Fi Helmet | Display |
| `terminal` | Terminal | Application |
| `workflow-builder` | Workflow Builder | Board |

> Browse live previews and copy-paste code at **[futureuikit.vercel.app/components](https://futureuikit.vercel.app/components)**


---

## 🛠 Prerequisites

Your project should already have:
- **Node.js** `>=18.18.0`
- **Next.js** `>=15` (with App Router)
- **React** `>=18`
- **Tailwind CSS** `>=4`
- **TypeScript** (optional, but recommended)

Components that use animations additionally require:
```bash
npm install framer-motion lucide-react
```

---

## 💻 Local Development

To run the Future UI website locally:

```bash
git clone https://github.com/Aryan3522/futureuikit.git
cd futureuikit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore all components.

---

## 🔧 CLI Reference

```
Usage:
  npx futureuikit init
  npx futureuikit add <component-slug...> [options]
  npx futureuikit list [options]

Options:
  --token <token>     Access token for purchased Premium components (fui_s_... or fui_y_...)
  --force             Overwrite existing component files
  --registry <url>    Use a custom component registry URL
  --version, -v       Print CLI version
  --help, -h          Show help

Environment Variables:
  FUTURE_UI_REGISTRY_URL    Override the default registry base URL
```

### Custom Registry

You can point the CLI to a self-hosted registry:

```bash
npx futureuikit add button --registry https://your-domain.com/api/registry
```

---

## 🔐 Auth, Workspace & Manual Payments

Future UI uses **Supabase Auth** (Google OAuth, email/password sign-in, and **Forgot password?** recovery via `/login` → `/auth/callback?next=/reset-password` → `/reset-password`) and a unified workspace shell across:

| Route | Purpose | Access |
| :--- | :--- | :--- |
| `/dashboard` | Component library, Access Tokens (`?section=tokens`), Billing (`?section=billing`), Settings (`?section=preferences`) | Signed-in users |
| `/dashboard/orders` | Customer purchase requests, UPI copy, verification submission, cancellation of unpaid requests | Signed-in users (own orders only) |
| `/account` | Profile overview, quick shortcuts, and sign out | Signed-in users |
| `/checkout` · `/checkout/[slug]` | Live Supabase-backed INR catalog & manual/Razorpay license checkout | Signed-in users |
| `/admin` | Owner dashboard: team role management (`admin`, `reviewer`, `viewer`), KPIs, audit log | Protected owner only |
| `/admin/orders` | Staff payment review queue, instructions publishing, approval, receipts, refunds | Staff (`owner` / `admin` / `reviewer` / `viewer`) |

### Payment & Receipt Environment Variables

```env
# Payment mode: manual | razorpay | disabled
PAYMENT_MODE=manual
MANUAL_UPI_ID=your-upi-id@bank

# Recommended dedicated key for encrypting access tokens (AES-256-GCM)
ACCESS_TOKEN_ENCRYPTION_KEY=<32+-byte-random-secret>

# Receipt emails via Gmail SMTP App Password (no custom domain needed)
GMAIL_USER=your-gmail@gmail.com
GMAIL_APP_PASSWORD=<16-char-app-password>

# Optional future custom-domain option (Resend HTTP API)
# RESEND_API_KEY=re_...
# RECEIPT_FROM_EMAIL=Future UI <receipts@your-domain.com>
```

---

## ✅ Testing & Verification

```bash
npx tsc --noEmit           # TypeScript typecheck
npm run lint               # ESLint across the repo
npm run test:registry      # Registry sync, 0-drift check, and e2e consumer CLI typecheck
npm run test:payments      # Payment & session boundary tests
node --test tests/access-tokens.test.mjs tests/manual-orders.test.mjs tests/source-access.test.mjs
```

---

## 🔄 Release Workflow

```bash
# 1. Sync component files to registry
npm run sync

# 2. Deploy the Next.js app (Vercel auto-deploys on push)
git push

# 3. Verify a registry endpoint
curl https://futureuikit.vercel.app/api/registry/button

# 4. Bump version and publish to npm
npm version patch   # or minor / major
npm publish
```

---

## 🤝 Contributing

Contributions are what make the open-source community great. Any contribution you make is **hugely appreciated**.

1. **Fork** the project
2. **Create** a feature branch: `git checkout -b feat/my-new-component`
3. **Add** your component to `src/components/ui/` with registry annotations
4. **Sync** the registry: `npm run sync`
5. **Commit**: `git commit -m "feat: add MyComponent"`
6. **Push**: `git push origin feat/my-new-component`
7. **Open a Pull Request**

### Adding a New Component

```tsx
/**
 * @registry-slug my-component
 * @registry-name My Component
 * @registry-dependency framer-motion
 */
"use client";

// ... your component code
```

Then run `npm run sync` — the component is automatically added to the registry.

---

## 📜 License

MIT © [Aryan Hooda](https://github.com/Aryan3522)

---

## 🌟 Support

If Future UI helped you build something cool, please give it a ⭐ on [GitHub](https://github.com/Aryan3522/futureuikit) — it helps more developers discover the project!

Built with ❤️ by [Aryan Hooda](https://github.com/Aryan3522)
