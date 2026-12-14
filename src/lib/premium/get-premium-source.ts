const OWNER = "Aryan3522";
const REPO = "futureui-pro";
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
}

async function fetchRaw(path: string): Promise<string | null> {
  const token = process.env.GITHUB_PREMIUM_TOKEN;
  if (!token) throw new Error("GITHUB_PREMIUM_TOKEN is not set");

  const res = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      next: { revalidate: 300 },
    }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return res.text();
}

/** Returns a RegistryItem-shaped object, or null if the slug is unknown. */
export async function getPremiumSource(slug: string) {
  if (!SAFE_SLUG.test(slug)) return null;

  const manifestText = await fetchRaw(`components/${slug}/manifest.json`);
  if (!manifestText) return null;
  const manifest = JSON.parse(manifestText) as Manifest;

  const files = await Promise.all(
    manifest.files.map(async (name) => {
      if (!SAFE_FILE.test(name)) throw new Error(`Bad file name: ${name}`);
      const content = await fetchRaw(`components/${slug}/${name}`);
      if (content === null) throw new Error(`Missing file: ${name}`);
      return { name, content: content.trim(), targetPath: `components/ui/${name}` };
    })
  );

  return {
    name: manifest.name,
    type: manifest.type ?? "components:ui",
    description: manifest.description,
    category: manifest.category,
    dependencies: manifest.dependencies ?? [],
    version: manifest.version,
    files,
  };
}