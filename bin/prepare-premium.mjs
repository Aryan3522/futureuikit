// Verify the public boundary without retrieving or writing private source.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
// Validate the public settings excluded from Netlify's secret scan.
function isPublicSupabaseKey(value) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(value)) return true;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return payload?.role === "anon";
  } catch {
    return false;
  }
}

if (process.env.NETLIFY === "true") {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!/^https:\/\/[a-z0-9.-]+\/?$/i.test(url)) {
    throw Error("NEXT_PUBLIC_SUPABASE_URL must be a public HTTPS origin.");
  }
  if (key && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable key.");
  }
  if (anonKey && (!isPublicSupabaseKey(anonKey) || anonKey === process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    throw Error("NEXT_PUBLIC_SUPABASE_ANON_KEY must be a public Supabase anon/publishable key, not a secret/service_role key.");
  }
}
const {files} = JSON.parse(await readFile("src/lib/premium/release.json","utf8"));
const registry = JSON.parse(await readFile("public/registry.json","utf8"));
for (const item of registry.items) {
  if (Object.hasOwn(files, item.name) || item.files?.some(file =>
    Object.keys(files).some(slug => file.path?.endsWith("/" + slug + ".tsx"))
  )) throw Error("Premium files cannot be published in the public registry.");
}

for (const path of ["src/data/registryData.ts", "src/data/registryMeta.ts"]) {
  const generated = await readFile(path, "utf8");
  for (const slug of Object.keys(files)) {
    if (generated.includes('"' + slug + '": {') || generated.includes('"name": "' + slug + '.tsx"')) {
      throw Error("Private entry in " + path + ": " + slug);
    }
  }
}

// Catch imports that work only on machines with private copies on disk.
const privateModules = new Set(Object.keys(files).map(slug => "src/components/ui/" + slug));
privateModules.add("src/data/registryData.backup");
const modulePath = file => file.replace(/\\/g, "/").replace(/\.[jt]sx?$/, "");
for (const entry of await readdir("src", { recursive: true })) {
  const file = path.join("src", entry);
  if (!/\.[jt]sx?$/.test(file) || privateModules.has(modulePath(file))) continue;
  const source = await readFile(file, "utf8");
  if (!source.includes("ui/") && !source.includes("registryData.backup") &&
      !modulePath(file).startsWith("src/components/ui/")) continue;
  for (const {fileName} of ts.preProcessFile(source, true, true).importedFiles) {
    const target = fileName.startsWith("@/") ? "src/" + fileName.slice(2)
      : path.join(path.dirname(file), fileName);
    if (privateModules.has(modulePath(target))) {
      throw Error(file + " imports a private module. Use a public preview instead.");
    }
  }
}
