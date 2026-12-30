#!/usr/bin/env node

import fs from "fs/promises";
import { accessSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

/**
 * CLI for Future UI
 * Handles component installation with tech stack detection and path resolution.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load CLI's own package.json for version and default config
const cliPackageJson = JSON.parse(
  await fs.readFile(path.join(__dirname, "..", "package.json"), "utf-8")
);

const DEFAULT_REGISTRY_URL =
  cliPackageJson.config?.registryUrl || "https://futureuikit.vercel.app/api/registry";

// Check Node.js version (needed for global fetch)
if (process.versions.node && parseInt(process.versions.node.split(".")[0], 10) < 18) {
  console.error("Future UI CLI requires Node.js 18 or later.");
  process.exit(1);
}

const rawArgs = process.argv.slice(2);
const flags = new Set();
const positional = [];
let registryFlagValue;
let tokenFlagValue;

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === "--registry") {
    registryFlagValue = rawArgs[i + 1];
    if (!registryFlagValue || registryFlagValue.startsWith("-")) {
      console.error("ERROR: --registry requires a URL argument.");
      process.exit(1);
    }
    i++;
  } else if (arg === "--token") {
    tokenFlagValue = rawArgs[i + 1];
    if (!tokenFlagValue || tokenFlagValue.startsWith("-")) {
      console.error("ERROR: --token requires a token argument.");
      process.exit(1);
    }
    i++;
  } else if (arg.startsWith("-")) {
    flags.add(arg);
  } else {
    positional.push(arg);
  }
}

const command = positional[0];
const slugs = positional.slice(1);
const force = flags.has("--force");
const cliToken = tokenFlagValue || process.env.FUTURE_UI_TOKEN || "";

const registryUrl =
  registryFlagValue ||
  process.env.FUTURE_UI_REGISTRY_URL ||
  process.env.FUTURE_UI_API_URL ||
  DEFAULT_REGISTRY_URL;

// Registry responses are written into the user's project and their dependencies
// are installed, so only allow https (or http against localhost for development).
try {
  const parsed = new URL(registryUrl);
  const isLocalhost = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocalhost)) {
    console.error(`ERROR: Registry URL must use https (got: ${registryUrl}).`);
    process.exit(1);
  }
} catch {
  console.error(`ERROR: Invalid registry URL: ${registryUrl}`);
  process.exit(1);
}

function printHelp() {
  console.log(`Future UI CLI v${cliPackageJson.version}

Usage:
  npx futureuikit init
  npx futureuikit add <component-slug...> [--force] [--registry <url>] [--token <token>]
  npx futureuikit list [--registry <url>]

Examples:
  npx futureuikit add boxy-bounce
  npx futureuikit add button card input
  npx futureuikit add icons
  npx futureuikit add ai-chat --token <your-access-token>
  npx futureuikit list
  npx futureuikit add boxy-bounce --registry https://futureuikit.vercel.app/api/registry

Environment:
  FUTURE_UI_REGISTRY_URL  Override the registry base URL.
  FUTURE_UI_TOKEN         Unique Future UI token (fui_s_... single-use or fui_y_... yearly all-access).
`);
}

if (flags.has("--version") || flags.has("-v") || command === "--version" || command === "-v") {
  console.log(cliPackageJson.version);
  process.exit(0);
}
async function detectProjectStack(cwd) {
  let isSrc = false;
  let isNext = false;
  let isTs = false;
  let framework = "React";

  // Check for src directory
  try {
    await fs.access(path.join(cwd, "src"));
    isSrc = true;
  } catch {}

  // Check package.json for framework details
  try {
    const pkgContent = await fs.readFile(path.join(cwd, "package.json"), "utf-8");
    const pkg = JSON.parse(pkgContent.replace(/^\uFEFF/, ""));
    const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    
    if (allDeps.next) {
      isNext = true;
      framework = "Next.js";
    } else if (allDeps.vite) {
      framework = "Vite/React";
    }
  } catch (err) {
    console.warn("Warning: Could not read package.json in current directory. Using default React settings.");
  }

  // Check for TypeScript
  try {
    await fs.access(path.join(cwd, "tsconfig.json"));
    isTs = true;
  } catch {}

  return { isSrc, isNext, isTs, framework };
}

function buildRegistryUrl(baseUrl, componentSlug) {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(encodeURIComponent(componentSlug), normalizedBase).toString();
}

function buildPremiumUrl(baseUrl, componentSlug) {
  const parsed = new URL(baseUrl);
  if (parsed.origin !== new URL(DEFAULT_REGISTRY_URL).origin) {
    throw new Error("Use the official Future UI registry for token downloads.");
  }
  return `${parsed.origin}/api/premium/${encodeURIComponent(componentSlug)}?download=1`;
}

/**
 * Detects which package manager the project uses by checking lockfiles.
 */
function detectPackageManager(cwd) {
  try {
    accessSync(path.join(cwd, "pnpm-lock.yaml"));
    return "pnpm";
  } catch {}
  try {
    accessSync(path.join(cwd, "yarn.lock"));
    return "yarn";
  } catch {}
  try {
    accessSync(path.join(cwd, "bun.lockb"));
    return "bun";
  } catch {}
  try {
    accessSync(path.join(cwd, "bun.lock"));
    return "bun";
  } catch {}
  return "npm";
}

/**
 * Ensures 'cn' utility exists in the project.
 */
async function ensureUtils(baseDir, isTs) {
  const libDir = path.join(baseDir, "lib");
  const utilsPath = path.join(libDir, isTs ? "utils.ts" : "utils.js");

  try {
    await fs.mkdir(libDir, { recursive: true });
  } catch {}

  const cnCode = isTs 
    ? `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`
    : `import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
`;

  try {
    await fs.access(utilsPath);
    const content = await fs.readFile(utilsPath, "utf-8");
    if (!content.includes("export function cn") && !content.includes("export const cn")) {
      console.log(`Appending 'cn' utility to ${utilsPath}...`);
      await fs.appendFile(utilsPath, `\n${cnCode}`);
    }
  } catch {
    console.log(`Creating ${utilsPath}...`);
    await fs.writeFile(utilsPath, cnCode, "utf-8");
  }
}

/**
 * Ensures path aliases are configured in tsconfig/jsconfig.
 */
async function ensureConfig(cwd, isSrc, isTs) {
  const configName = isTs ? "tsconfig.json" : "jsconfig.json";
  const configPath = path.join(cwd, configName);

  let config = { compilerOptions: { paths: {} } };
  let existingContent = null;
  try {
    existingContent = await fs.readFile(configPath, "utf-8");
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    console.log(`Creating ${configName} with path aliases...`);
  }

  if (existingContent !== null) {
    try {
      config = JSON.parse(existingContent.replace(/^﻿/, ""));
    } catch {
      // The file exists but isn't strict JSON (comments/trailing commas are
      // common in tsconfig). Never overwrite it — that would destroy the
      // user's configuration. Ask them to add the alias themselves.
      console.warn(
        `Warning: Could not parse ${configName} (it may contain comments). ` +
        `Please add this alias manually:\n` +
        `  "compilerOptions": { "paths": { "@/*": ["${isSrc ? "./src/*" : "./*"}"] } }`
      );
      return;
    }
  }

  if (!config.compilerOptions) config.compilerOptions = {};
  if (!config.compilerOptions.paths) config.compilerOptions.paths = {};

  if (!config.compilerOptions.paths["@/*"]) {
    config.compilerOptions.paths["@/*"] = [isSrc ? "./src/*" : "./*"];
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), "utf-8");
    console.log(`Updated ${configName} with '@/*' alias.`);
  }
}

/**
 * Injects required CSS into the project's global stylesheet.
 */
async function injectCSS(baseDir, cssContent) {
  if (!cssContent) return;

  const appGlobals = path.join(baseDir, "app", "globals.css");
  const srcGlobals = path.join(baseDir, "globals.css");
  const stylesGlobals = path.join(baseDir, "styles", "globals.css");

  let targetCSS = null;
  const pathsToTry = [appGlobals, srcGlobals, stylesGlobals];

  for (const p of pathsToTry) {
    try {
      await fs.access(p);
      targetCSS = p;
      break;
    } catch {}
  }

  if (!targetCSS) {
    // If none exist, create one in a sensible place
    try {
      const appDir = path.join(baseDir, "app");
      await fs.mkdir(appDir, { recursive: true });
      targetCSS = appGlobals;
    } catch {
      targetCSS = srcGlobals;
    }
  }

  try {
    let existing = "";
    try {
      existing = await fs.readFile(targetCSS, "utf-8");
    } catch {}

    if (existing.includes(cssContent)) return;

    const markerStart = "/* future-ui:start */";
    const markerEnd = "/* future-ui:end */";
    const startIdx = existing.indexOf(markerStart);
    const endIdx = existing.indexOf(markerEnd);

    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      // Replace content between existing markers
      const before = existing.slice(0, startIdx + markerStart.length);
      const after = existing.slice(endIdx);
      existing = `${before}\n${cssContent}\n${after}`;
      await fs.writeFile(targetCSS, existing, "utf-8");
    } else {
      // No markers found; append at end
      await fs.appendFile(targetCSS, `\n\n${markerStart}\n${cssContent}\n${markerEnd}\n`);
    }
    console.log(`Injected styles into ${targetCSS}`);
  } catch (err) {
    console.warn(`Warning: Could not inject CSS: ${err.message}`);
  }
}

// Valid npm package name, optionally with a version spec (e.g. "@scope/pkg@^1.2.3").
// Registry responses are untrusted input; anything not matching this is refused
// rather than passed to a shell.
const PACKAGE_SPEC_RE =
  /^(@[a-z0-9][a-z0-9-._]*\/)?[a-z0-9][a-z0-9-._]*(@[a-zA-Z0-9.^~<>=*+-]+)?$/;

/**
 * Installs missing dependencies.
 */
async function ensureDependencies(cwd, required = []) {
  const packageJsonPath = path.join(cwd, "package.json");
  let pkg;
  try {
    const content = await fs.readFile(packageJsonPath, "utf-8");
    pkg = JSON.parse(content.replace(/^\uFEFF/, ""));
  } catch {
    console.warn("Warning: No readable package.json found \u2014 skipping dependency installation.");
    return;
  }

  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

  const baseRequired = ["clsx", "tailwind-merge"];
  const allRequired = [...new Set([...baseRequired, ...required])];

  const invalid = allRequired.filter((d) => typeof d !== "string" || !PACKAGE_SPEC_RE.test(d));
  if (invalid.length > 0) {
    throw new Error(
      `Registry returned invalid dependency name(s): ${invalid.join(", ")}. Refusing to install.`
    );
  }

  const missing = allRequired.filter((d) => !deps[d.startsWith("@") ? "@" + d.slice(1).split("@")[0] : d.split("@")[0]]);

  if (missing.length > 0) {
    const pm = detectPackageManager(cwd);
    const installCmd =
      pm === "npm" ? "npm install" :
      pm === "yarn" ? "yarn add" :
      pm === "pnpm" ? "pnpm add" :
      "bun add";
    console.log(`Installing missing dependencies with ${pm}: ${missing.join(", ")}...`);
    try {
      // Every entry in `missing` has been validated against PACKAGE_SPEC_RE
      // above, so the joined string cannot contain shell metacharacters.
      execSync(`${installCmd} ${missing.join(" ")}`, { stdio: "inherit", cwd });
    } catch (err) {
      console.warn(`Warning: Failed to install dependencies: ${err.message}`);
      console.log(`Please run: ${installCmd} ${missing.join(" ")}`);
    }
  }
}

async function fetchRegistryJson(url, notFoundMessage, extraHeaders = {}) {
  let response;
  try {
    response = await fetch(url, {
      redirect: extraHeaders.Authorization ? "error" : "follow",
      signal: AbortSignal.timeout(30_000),
      headers: { accept: "application/json", ...extraHeaders },
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw new Error(`Registry did not respond within 30s: ${url}`);
    }
    throw new Error(`Could not reach registry at ${url}: ${err.message}`);
  }
  if (!response.ok) {
    if (response.status === 404 && notFoundMessage) {
      const notFoundErr = new Error(notFoundMessage);
      notFoundErr.status = 404;
      throw notFoundErr;
    }
    let serverError = "";
    try {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("json")) {
        const body = await response.json();
        if (typeof body?.error === "string" && body.error.trim()) {
          serverError = body.error.trim();
        }
      }
    } catch {}
    const httpErr = new Error(
      serverError
        ? `${serverError} (HTTP ${response.status})`
        : `Registry error: ${response.status} ${response.statusText}`
    );
    httpErr.status = response.status;
    throw httpErr;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) {
    throw new Error(
      `Registry returned '${contentType || "unknown content type"}' instead of JSON — check the registry URL.`
    );
  }

  return response.json();
}

async function listComponents() {
  try {
    const indexUrl = registryUrl.endsWith("/") ? registryUrl.slice(0, -1) : registryUrl;
    console.log(`\nFetching available components from ${indexUrl}...`);
    const data = await fetchRegistryJson(indexUrl);

    const rawItems = Array.isArray(data.components)
      ? data.components.map((c) => ({
          slug: c.slug,
          name: c.name || c.slug,
          category: c.category || "ui",
        }))
      : Array.isArray(data.items)
        ? data.items.map((c) => ({
            slug: c.name,
            name: c.title || c.name,
            category: c.category || "ui",
          }))
        : [];

    if (rawItems.length === 0) {
      console.log("No components found in registry.");
      return;
    }

    const sorted = [...rawItems].sort((a, b) => a.slug.localeCompare(b.slug));
    const slugWidth = Math.max(4, ...sorted.map((i) => i.slug.length)) + 2;
    const nameWidth = Math.max(4, ...sorted.map((i) => i.name.length)) + 2;

    console.log(`\nAvailable Future UI Registry Components (${sorted.length} + built-in icons):\n`);
    console.log(`${"SLUG".padEnd(slugWidth)}${"NAME".padEnd(nameWidth)}CATEGORY`);
    console.log(`${"-".repeat(slugWidth - 2)}  ${"-".repeat(nameWidth - 2)}  --------`);
    for (const item of sorted) {
      console.log(`${item.slug.padEnd(slugWidth)}${item.name.padEnd(nameWidth)}${item.category}`);
    }
    console.log(`\nInstall one or more components:`);
    console.log(`  npx futureuikit add <slug>`);
    console.log(`  npx futureuikit add button card input`);
  } catch (error) {
    console.error(`\nERROR: ${error.message}`);
    process.exit(1);
  }
}

async function addComponents(rawSlugs) {
  try {
    const uniqueSlugs = [...new Set(rawSlugs)];
    const hasIcons = uniqueSlugs.includes("icons");
    const registrySlugs = uniqueSlugs.filter((s) => s !== "icons");

    if (hasIcons) {
      // Icons are compiled into the npm package itself; ensure peer deps exist.
      console.log("\nIcons are built into Future UI — no component files need to be copied.");
      console.log("Import directly from the package:");
      console.log('  import { GithubIcon, SunIcon } from "futureuikit/icons";');
      const hasPkg = await fs
        .access(path.join(process.cwd(), "package.json"))
        .then(() => true, () => false);
      if (hasPkg && registrySlugs.length === 0) {
        await ensureDependencies(process.cwd(), ["framer-motion", "lucide-react"]);
      }
      if (registrySlugs.length === 0) {
        return;
      }
    }

    const cwd = process.cwd();
    console.log(`\nFuture UI: Detecting project stack in ${cwd}...`);

    const { isSrc, framework, isTs } = await detectProjectStack(cwd);
    console.log(`Project detected: ${framework}${isSrc ? " (with src/)" : ""} - ${isTs ? "TypeScript" : "JavaScript"}`);

    const baseDir = isSrc ? path.join(cwd, "src") : cwd;

    // Warn (do not block) if `init` CSS tokens have not been injected yet.
    const cssCandidates = [
      path.join(baseDir, "app", "globals.css"),
      path.join(baseDir, "globals.css"),
      path.join(baseDir, "styles", "globals.css"),
    ];
    let hasInitTokens = false;
    for (const candidate of cssCandidates) {
      try {
        const css = await fs.readFile(candidate, "utf-8");
        if (css.includes("/* future-ui:start */")) {
          hasInitTokens = true;
          break;
        }
      } catch {}
    }
    if (!hasInitTokens) {
      console.warn(
        "Tip: Future UI theme tokens were not found in globals.css. " +
        "Run 'npx futureuikit init' if components appear unstyled."
      );
    }

    const normalizedRegistryBase = registryUrl.replace(/\/+$/, "");
    const normalizedDefaultBase = DEFAULT_REGISTRY_URL.replace(/\/+$/, "");
    const isOfficialRegistry = normalizedRegistryBase === normalizedDefaultBase;
    const fetched = [];
    const errors = [];

    for (const componentSlug of registrySlugs) {
      const url = buildRegistryUrl(registryUrl, componentSlug);
      console.log(`Fetching '${componentSlug}' from registry...`);
      try {
        let componentData;
        try {
          componentData = await fetchRegistryJson(
            url,
            `Component '${componentSlug}' not found.`
          );
        } catch (publicErr) {
          if (publicErr.status !== 404) throw publicErr;
          if (!isOfficialRegistry) {
            throw new Error(
              `Component '${componentSlug}' was not found at custom registry '${url}'. ` +
              `Verify --registry points to a registry API base URL (e.g. https://your-host/api/registry).`
            );
          }
          if (!cliToken) {
            throw new Error(
              `Component '${componentSlug}' was not found in the public registry. ` +
              `If it is a Pro component you own, pass your unique Future UI token from your Dashboard → Tokens ` +
              `(fui_s_... for single-use component purchases, or fui_y_... for yearly all-access) via --token <token> or FUTURE_UI_TOKEN.`
            );
          }
          if (!/^fui_[sy]_[A-Za-z0-9_-]{32}$/.test(cliToken)) {
            throw new Error("Use a Future UI token from Dashboard → Tokens.");
          }
          const premiumUrl = buildPremiumUrl(registryUrl, componentSlug);
          if (!force && cliToken.startsWith("fui_s_")) {
            const destination = path.join(baseDir, "components", "ui", componentSlug + ".tsx");
            const exists = await fs.stat(destination).then(() => true, err => {
              if (err.code === "ENOENT") return false;
              throw err;
            });
            if (exists) throw new Error("Destination exists. Back it up before using --force. Token not spent.");
          }
          console.log(`Fetching Pro component '${componentSlug}' from private futureui-pro release...`);
          componentData = await fetchRegistryJson(
            premiumUrl,
            `Component '${componentSlug}' not found in public or Pro registry.`,
            { Authorization: `Bearer ${cliToken}` }
          );
        }
        if (!Array.isArray(componentData.files) || componentData.files.length === 0) {
          throw new Error(`No files found for component '${componentSlug}'.`);
        }
        fetched.push({ slug: componentSlug, data: componentData });
      } catch (err) {
        errors.push({ slug: componentSlug, message: err.message });
      }
    }

    if (fetched.length === 0) {
      for (const e of errors) {
        console.error(`\nERROR (${e.slug}): ${e.message}`);
      }
      process.exit(1);
    }

    // Prepare project once and install combined dependencies
    await ensureUtils(baseDir, isTs);
    await ensureConfig(cwd, isSrc, isTs);

    const combinedDeps = [
      ...new Set([
        ...fetched.flatMap((item) => item.data.dependencies || []),
        ...(hasIcons ? ["framer-motion", "lucide-react"] : []),
      ]),
    ];


    const installedSlugs = [];

    for (const { slug: componentSlug, data: componentData } of fetched) {
      try {
        if (componentData.requiresCSS && componentData.css) {
          await injectCSS(baseDir, componentData.css);
        }

        // Install files
        for (const file of componentData.files) {
          if (typeof file.content !== "string" || typeof file.name !== "string") {
            throw new Error("Registry returned a malformed file entry (missing name or content).");
          }

          // Logic: resolve targetPath relative to baseDir (src/ or ROOT/)
          // targetPath examples: "components/ui/button.tsx", "hooks/use-toast.ts"
          const relativePath = file.targetPath || path.join("components", "ui", file.name);
          const absolutePath = path.resolve(baseDir, relativePath);
          const targetDir = path.dirname(absolutePath);

          // Security check: ensure absolutePath is still within cwd (cross-platform)
          const rel = path.relative(cwd, absolutePath);
          if (rel.startsWith("..") || path.isAbsolute(rel)) {
            throw new Error(`Unsafe file path returned by registry: ${relativePath}`);
          }

          // Refuse to write into dot-directories or dotfiles (.git/hooks, .env, .npmrc, ...)
          // — a registry must only ever deliver source files.
          if (rel.split(/[\\/]/).some((segment) => segment.startsWith("."))) {
            throw new Error(`Refusing to write hidden/dotfile path from registry: ${relativePath}`);
          }

          try {
            await fs.mkdir(targetDir, { recursive: true });
          } catch {}

          try {
            const existing = await fs.readFile(absolutePath, "utf-8");
            if (existing === file.content) {
              console.log(`Already up to date: ${relativePath}`);
              continue;
            }

            if (!force) {
              const normalizedRel = relativePath.replace(/\\/g, "/");
              if (
                (normalizedRel === "lib/utils.ts" || normalizedRel === "lib/utils.js") &&
                (existing.includes("export function cn") || existing.includes("export const cn"))
              ) {
                console.log(`Keeping existing ${relativePath} (already provides 'cn'). Use --force to overwrite.`);
                continue;
              }
              throw new Error(`${relativePath} already exists. Use --force to overwrite.`);
            }
          } catch (err) {
            if (err.code !== "ENOENT") throw err;
          }

          // Write registry content verbatim. (A previous version rewrote `@md:` →
          // `md:` here, which corrupted Tailwind container-query variants.)
          await fs.writeFile(absolutePath, file.content, "utf-8");
          console.log(`Added ${relativePath}`);
        }

        installedSlugs.push(componentSlug);
      } catch (err) {
        errors.push({ slug: componentSlug, message: err.message });
      }
    }

    // Preserve a delivered single-use package even if dependency installation fails.
    if (installedSlugs.length > 0) {
      await ensureDependencies(cwd, combinedDeps);
      const label =
        installedSlugs.length === 1
          ? `Component '${installedSlugs[0]}'`
          : `${installedSlugs.length} components (${installedSlugs.join(", ")})`;
      console.log(`\nSUCCESS: ${label} installed successfully.`);
    }

    if (errors.length > 0) {
      for (const e of errors) {
        console.error(`\nERROR (${e.slug}): ${e.message}`);
      }
      process.exit(1);
    }
  } catch (error) {
    console.error(`\nERROR: ${error.message}`);
    process.exit(1);
  }
}

async function initProject() {
  try {
    const cwd = process.cwd();
    console.log(`\nFuture UI: Initializing project in ${cwd}...`);
    
    const { isSrc, isTs } = await detectProjectStack(cwd);
    const baseDir = isSrc ? path.join(cwd, "src") : cwd;

    const initCss = `
@theme inline {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-card-foreground: hsl(var(--card-foreground));
  --color-popover: hsl(var(--popover));
  --color-popover-foreground: hsl(var(--popover-foreground));
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));
  --color-secondary: hsl(var(--secondary));
  --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-muted: hsl(var(--muted));
  --color-muted-foreground: hsl(var(--muted-foreground));
  --color-accent: hsl(var(--accent));
  --color-accent-foreground: hsl(var(--accent-foreground));
  --color-destructive: hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-border: hsl(var(--border));
  --color-input: hsl(var(--input));
  --color-ring: hsl(var(--ring));
  
  --radius-lg: var(--radius);
  --radius-md: calc(var(--radius) - 2px);
  --radius-sm: calc(var(--radius) - 4px);

  --animate-accordion-down: accordion-down 0.2s ease-out;
  --animate-accordion-up: accordion-up 0.2s ease-out;
  --animate-marquee-x: marquee-x var(--duration) linear infinite;
  --animate-marquee-y: marquee-y var(--duration) linear infinite;

  @keyframes accordion-down {
    from { height: 0; }
    to { height: var(--radix-accordion-content-height); }
  }
  @keyframes accordion-up {
    from { height: var(--radix-accordion-content-height); }
    to { height: 0; }
  }
  @keyframes marquee-x {
    from { transform: translateX(0); }
    to { transform: translateX(calc(-100% - var(--gap))); }
  }
  @keyframes marquee-y {
    from { transform: translateY(0); }
    to { transform: translateY(calc(-100% - var(--gap))); }
  }
  @keyframes hero-fade-up {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes hero-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes hero-badge-in {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
}

:root {
  --background: 240 10% 100%;
  --foreground: 240 10% 3.9%;
  --card: 240 10% 100%;
  --card-foreground: 240 10% 3.9%;
  --popover: 240 10% 100%;
  --popover-foreground: 240 10% 3.9%;
  --primary: 239 84% 67%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --secondary-foreground: 240 5.9% 10%;
  --muted: 240 4.8% 95.9%;
  --muted-foreground: 240 3.8% 46.1%;
  --accent: 240 4.8% 95.9%;
  --accent-foreground: 240 5.9% 10%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 0 0% 98%;
  --border: 240 5.9% 90%;
  --input: 240 5.9% 90%;
  --ring: 239 84% 67%;
  --radius: 0.5rem;
  --duration: 20s;
  --gap: 1rem;
}

.dark {
  --background: 0 0% 0%;
  --foreground: 20 6% 90%;
  --card: 0 0% 0%;
  --card-foreground: 20 6% 90%;
  --popover: 0 0% 0%;
  --popover-foreground: 20 6% 90%;
  --primary: 0 0% 78%;
  --primary-foreground: 0 0% 19%;
  --secondary: 258 100% 87%;
  --secondary-foreground: 258 100% 20%;
  --muted: 0 0% 8%;
  --muted-foreground: 20 5% 65%;
  --accent: 0 0% 8%;
  --accent-foreground: 20 6% 90%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 0 0% 98%;
  --border: 0 0% 20%;
  --input: 0 0% 20%;
  --ring: 258 90% 66%;
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  
  /* Global Premium Scrollbar */
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
    background-color: transparent;
  }
  ::-webkit-scrollbar-track {
    background-color: transparent;
  }
  ::-webkit-scrollbar-corner {
    background-color: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background-color: hsl(var(--foreground) / 0.15);
    border-radius: 9999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background-color: hsl(var(--foreground) / 0.3);
  }
  * {
    scrollbar-width: thin;
    scrollbar-color: hsl(var(--foreground) / 0.15) transparent;
  }
  @media (max-width: 1024px) {
    ::-webkit-scrollbar {
      display: none;
    }
    * {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
  }

  /* NOIR_OS Utility Classes */
  .glass-mantle {
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  .glass-heavy {
    background: rgba(255, 255, 255, 0.02);
    backdrop-filter: blur(40px);
    -webkit-backdrop-filter: blur(40px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}
`;

    await injectCSS(baseDir, initCss);

    // Also ensure utils exist (matching the project's language)
    await ensureUtils(baseDir, isTs);

    console.log("\nSUCCESS: Future UI initialized successfully.");
    console.log("You can now add components: npx futureuikit add <component-slug>");
  } catch (error) {
    console.error(`\nERROR: ${error.message}`);
    process.exit(1);
  }
}

if (flags.has("--help") || flags.has("-h") || !command) {
  printHelp();
  process.exit(flags.has("--help") || flags.has("-h") ? 0 : 1);
} else if (command === "init") {
  initProject();
} else if (command === "list") {
  listComponents();
} else if (command === "add") {
  if (slugs.length === 0) {
    console.error("ERROR: Missing component slug. Usage: npx futureuikit add <component-slug...>");
    printHelp();
    process.exit(1);
  }
  addComponents(slugs);
} else {
  console.error(`ERROR: Unknown command '${command}'.`);
  printHelp();
  process.exit(1);
}
