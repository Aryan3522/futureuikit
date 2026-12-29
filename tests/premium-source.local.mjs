import { getPremiumSource } from "../src/lib/premium/get-premium-source.ts";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";

const config = readFileSync("src/lib/site-config.ts", "utf8");
const slugs = config.match(/PREMIUM_SLUGS[^=]*= new Set\(\[([\s\S]+?)\]\)/)[1].match(/[a-z0-9-]+/g);
assert.ok(slugs.length);
test("the Git index excludes private modules and registry backups", () => {
  const tracked = new Set(execFileSync("git", ["ls-files", "-z"], {encoding:"utf8"}).split("\0"));
  const release = JSON.parse(readFileSync("src/lib/premium/release.json","utf8"));
  assert.deepEqual(Object.keys(release.files).sort(), [...slugs].sort());
  for (const slug of slugs) assert.equal(tracked.has("src/components/ui/" + slug + ".tsx"), false, slug);
  assert.equal(tracked.has("src/data/registryData.backup.ts"), false);
});
for (const slug of slugs) {
  test(slug, {skip: !process.env.GITHUB_PREMIUM_TOKEN}, async () => {
    const item = await getPremiumSource(slug);
    assert.ok(item.files.some(f => f.targetPath === "components/ui/" + slug + ".tsx"));
    for (const file of item.files) {
      assert.ok(file.content.trim().length);
      if (file.name === slug + ".tsx") {
        const { createHash } = await import("node:crypto");
        const release = JSON.parse(readFileSync("src/lib/premium/release.json","utf8"));
        assert.equal(createHash("sha256").update(file.content.replaceAll("\r\n","\n")).digest("hex"),release.files[slug]);
      }
    }
    for (const asset of item.assets) assert.ok(existsSync("public" + asset), asset);
  });
}
