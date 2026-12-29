import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

import { readFileSync } from "node:fs";

const release = JSON.parse(readFileSync(new URL("./src/lib/premium/release.json", import.meta.url), "utf8"));
const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/draco/**",
    ".agents/**",
    "src/data/registryData.backup.ts",
    ...Object.keys(release.files).map(slug => "src/components/ui/" + slug + ".tsx"),
  ]),
]);

export default eslintConfig;
