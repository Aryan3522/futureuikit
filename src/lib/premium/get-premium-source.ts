import { createHash } from "node:crypto";
import release from "./release.json" with { type: "json" };

const OWNER = "Aryan3522";
const REPO = "futureui-pro";
// Read the manifest and its files from the same reviewed release.
const RELEASE = release.commit;
const SAFE_SLUG = /^[a-z0-9-]+$/;
const SAFE_FILE = /^[A-Za-z0-9._-]+$/;

interface Manifest {
  slug: string;
  name: string;
  version: string;
  type?: string;
  description?: string;
  category?: string;
  dependencies?: string[];
  files: string[];
  assets?: string[];
}

async function fetchRaw(path: string): Promise<string | null> {
  const token = process.env.GITHUB_PREMIUM_TOKEN;
  if (!token) throw new Error("GITHUB_PREMIUM_TOKEN is not set");

  const res = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}?ref=${RELEASE}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return res.text();
}

/** Returns a RegistryItem-shaped object, or null if the slug is unknown. */
export async function getPremiumSource(slug: string) {
  if (!SAFE_SLUG.test(slug) || !Object.hasOwn(release.files, slug)) return null;

  const manifestText = await fetchRaw(`components/${slug}/manifest.json`);
  if (!manifestText) return null;
  const manifest = JSON.parse(manifestText) as Manifest;
  if (manifest.slug !== slug || !Array.isArray(manifest.files) || !manifest.files.includes(slug + ".tsx")) {
    throw Error("Invalid premium manifest");
  }

  const files = await Promise.all(
    manifest.files.map(async (name) => {
      if (!SAFE_FILE.test(name) || !/^[\w-]+\.tsx?$/.test(name)) throw Error("Invalid source filename");
      const content = await fetchRaw(`components/${slug}/${name}`);
      if (!content?.trim()) throw new Error(`Missing file: ${name}`);
      if (name === slug + ".tsx") {
        const digest = createHash("sha256").update(content.replaceAll("\r\n", "\n")).digest("hex");
        if (digest !== release.files[slug as keyof typeof release.files]) throw Error("Premium release integrity failure");
      }
      return { name, content, targetPath: name === "utils.ts" ? "lib/utils.ts" : `components/ui/${name}` };
    })
  );

  // Complete the pinned release manifests without modifying the private source.
  const dependencies = new Set(manifest.dependencies ?? []);
  if (dependencies.has("three")) dependencies.add("@types/three");
  if (slug === "bmw-m4") dependencies.add("three-stdlib");
  if (dependencies.has("react-syntax-highlighter")) {
    dependencies.add("@types/react-syntax-highlighter");
  }

  return {
    name: manifest.name,
    type: manifest.type ?? "components:ui",
    description: manifest.description,
    category: manifest.category,
    dependencies: Array.from(dependencies),
    version: manifest.version,
    assets: manifest.assets ?? [],
    files,
  };
}
