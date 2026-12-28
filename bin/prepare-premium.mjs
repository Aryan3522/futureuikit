import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import env from "@next/env";

env.loadEnvConfig(process.cwd(), process.argv.includes("--dev"));
const {commit, files} = JSON.parse(await readFile("src/lib/premium/release.json","utf8"));
const digest = text => createHash("sha256").update(text.replaceAll("\r\n","\n")).digest("hex");
for (const [slug, hash] of Object.entries(files)) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error("Invalid slug");
  const path = `src/components/ui/${slug}.tsx`;
  try {
    if (digest(await readFile(path,"utf8")) === hash) continue;
    throw Error(`${path} differs from private release. Back up local changes and remove the stale copy.`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const token = process.env.GITHUB_PREMIUM_TOKEN;
  if (!token) throw Error("Private previews require GITHUB_PREMIUM_TOKEN on the build server");
  const response = await fetch(
    `https://api.github.com/repos/Aryan3522/futureui-pro/contents/components/${slug}/${slug}.tsx?ref=${commit}`,
    {headers: {Authorization: "Bearer " + token, Accept: "application/vnd.github.raw+json"},
      signal: AbortSignal.timeout(20000), redirect: "error"}
  );
  if (!response.ok) throw Error(`Private preview ${slug}: ${response.status}`);
  const source = await response.text();
  if (digest(source) !== hash) throw Error("Integrity failure: " + slug);
  await writeFile(path,source,{flag:"wx"});
}
console.log("Verified private preview modules:",Object.keys(files).length);
