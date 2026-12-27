import { getPremiumSource } from "../src/lib/premium/get-premium-source.ts";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const config = readFileSync("src/lib/site-config.ts", "utf8");
const slugs = config.match(/PREMIUM_SLUGS[^=]*= new Set\(\[([\s\S]+?)\]\)/)[1].match(/[a-z0-9-]+/g);
assert.ok(slugs.length);
for (const slug of slugs) {
  test(slug, {skip: !process.env.GITHUB_PREMIUM_TOKEN}, async () => {
    const item = await getPremiumSource(slug);
    assert.ok(item.files.some(f => f.targetPath === "components/ui/" + slug + ".tsx"));
    for (const file of item.files) {
      assert.equal(file.content === readFileSync("src/" + file.targetPath, "utf8").replaceAll("\r\n","\n"), true, file.targetPath);
    }
    for (const asset of item.assets) assert.ok(existsSync("public" + asset), asset);
  });
}
