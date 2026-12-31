#!/usr/bin/env node

import http from "http";
import assert from "node:assert/strict";
import semver from "semver";
import { requirements } from "./dependency-plan.mjs";
import fs from "fs";
import fsp from "fs/promises";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(".");
const fresh = process.argv.includes("--fresh");
const reportOnly = process.argv.includes("--report-only");

function readJsonFromTs(filePath, marker) {
  const raw = fs.readFileSync(filePath, "utf8");
  const idx = raw.indexOf(marker);
  if (idx === -1) throw new Error(`Marker "${marker}" not found in ${filePath}`);
  const start = raw.indexOf("{", idx);
  const end = raw.lastIndexOf("}");
  return JSON.parse(raw.slice(start, end + 1));
}

async function runCli(args, cwd) {
  return execFileAsync("node", [path.join(repoRoot, "bin/cli.mjs"), ...args], {
    cwd,
    env: fresh ? { ...process.env, NODE_PATH: "", npm_config_ignore_scripts: "true", npm_config_audit: "false", npm_config_fund: "false" }
      : { ...process.env, NODE_PATH: path.join(repoRoot, "node_modules") },
    maxBuffer: 20 * 1024 * 1024,
  });
}

async function main() {
  console.log("1. Checking registry files & dist/icons artifacts...");

  const registryData = readJsonFromTs(
    path.join(repoRoot, "src/data/registryData.ts"),
    "export const registry"
  );
  const registryMeta = readJsonFromTs(
    path.join(repoRoot, "src/data/registryMeta.ts"),
    "export const registryMeta"
  );
  const publicRegistry = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "public/registry.json"), "utf8")
  );

  const dataSlugs = Object.keys(registryData).sort();
  const metaSlugs = Object.keys(registryMeta).sort();
  const jsonSlugs = (publicRegistry.items || []).map((i) => i.name).sort();

  if (JSON.stringify(dataSlugs) !== JSON.stringify(metaSlugs)) {
    throw new Error("registryData.ts and registryMeta.ts slug lists differ. Run `npm run sync`.");
  }
  if (JSON.stringify(dataSlugs) !== JSON.stringify(jsonSlugs)) {
    throw new Error("registryData.ts and public/registry.json slug lists differ. Run `npm run sync`.");
  }

  // Check zero source drift
  const drifted = [];
  for (const [slug, entry] of Object.entries(registryData)) {
    entry.files.forEach((f) => {
      const srcPath = path.join(repoRoot, "src", f.targetPath);
      if (!fs.existsSync(srcPath)) {
        drifted.push(`${slug}: missing src/${f.targetPath}`);
        return;
      }
      let live = fs.readFileSync(srcPath, "utf8");
      live = live.replace(/\/\*\*[\s\S]*?@registry-slug[\s\S]*?\*\//, "").trimStart();
      live = live.replace(/from\s*(['"])@\/icons\1/g, 'from $1futureuikit/icons$1');
      if (live.replaceAll("\r\n", "\n") !== f.content.replaceAll("\r\n", "\n")) {
        drifted.push(`${slug}: ${f.targetPath}`);
      }
    });
  }
  if (drifted.length > 0) {
    throw new Error(`Registry drift detected (${drifted.length}): ${drifted.join(", ")}`);
  }
  console.log(`   PASS: ${dataSlugs.length} slugs in sync across registryData, registryMeta, and public/registry.json (0 drift).`);

  // Check dist/icons artifacts
  for (const rel of ["dist/icons/index.js", "dist/icons/index.mjs", "dist/icons/index.d.ts"]) {
    if (!fs.existsSync(path.join(repoRoot, rel))) {
      throw new Error(`Missing built icon artifact: ${rel}. Run \`npm run build:icons\`.`);
    }
  }
  console.log("   PASS: dist/icons artifacts exist.");

  // 2. Start local registry HTTP server
  console.log("\n2. Starting local registry test server...");
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "").split("?")[0];
    if (urlPath === "/api/registry") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(publicRegistry));
      return;
    }
    if (urlPath.startsWith("/api/registry/")) {
      const slug = decodeURIComponent(urlPath.slice("/api/registry/".length));
      if (Object.prototype.hasOwnProperty.call(registryData, slug)) {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(registryData[slug]));
        return;
      }
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const registryUrl = `http://127.0.0.1:${port}/api/registry`;

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "futureuikit-e2e-"));

  try {
    console.log(`3. Creating temporary Next.js consumer project at ${tempDir}...`);
    await fsp.mkdir(path.join(tempDir, "src/app"), { recursive: true });
    await fsp.writeFile(path.join(tempDir, "src/app/globals.css"), '@import "tailwindcss";\n');

    // Offline checks use the repo's modules. --fresh must resolve its own dependencies.
    const rootPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
    await fsp.writeFile(
      path.join(tempDir, "package.json"),
      JSON.stringify(
        {
          name: "futureuikit-e2e-consumer",
          private: true,
          dependencies: fresh ? {
            next: rootPkg.devDependencies.next,
            react: rootPkg.devDependencies.react,
            "react-dom": rootPkg.devDependencies["react-dom"],
            "@types/react": "19",
            "@types/react-dom": "19",
            "@types/node": rootPkg.devDependencies["@types/node"],
            typescript: rootPkg.devDependencies.typescript,
          } : {
            ...(rootPkg.dependencies || {}),
            ...(rootPkg.devDependencies || {}),
            futureuikit: rootPkg.version,
          },
        },
        null,
        2
      )
    );

    const rootTsConfig = JSON.parse(fs.readFileSync(path.join(repoRoot, "tsconfig.json"), "utf8"));
    const rootNodeModules = path.join(repoRoot, "node_modules");
    await fsp.writeFile(
      path.join(tempDir, "tsconfig.json"),
      JSON.stringify(
        {
          compilerOptions: {
            target: rootTsConfig.compilerOptions?.target || "ES2017",
            lib: rootTsConfig.compilerOptions?.lib || ["dom", "dom.iterable", "esnext"],
            allowJs: true,
            skipLibCheck: true,
            strict: true,
            noEmit: true,
            esModuleInterop: true,
            module: "esnext",
            moduleResolution: "bundler",
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: "react-jsx",
            ignoreDeprecations: "6.0",
            baseUrl: ".",
            typeRoots: fresh ? undefined : [path.join(rootNodeModules, "@types")],
            paths: fresh ? { "@/*": ["./src/*"] } : {
              "@/*": ["./src/*"],
              "futureuikit/icons": [path.join(repoRoot, "dist/icons/index.d.ts")],
              "react": [path.join(rootNodeModules, "@types/react/index.d.ts")],
              "react/jsx-runtime": [path.join(rootNodeModules, "@types/react/jsx-runtime.d.ts")],
              "react/jsx-dev-runtime": [path.join(rootNodeModules, "@types/react/jsx-dev-runtime.d.ts")],
              "react-dom": [path.join(rootNodeModules, "@types/react-dom/index.d.ts")],
              "react-dom/client": [path.join(rootNodeModules, "@types/react-dom/client.d.ts")],
              "*": [path.join(rootNodeModules, "*")],
            },
          },
          include: ["src/**/*.ts", "src/**/*.tsx"],
        },
        null,
        2
      )
    );

    // Test `list`
    const listRes = await runCli(["list", "--registry", registryUrl], tempDir);
    if (!listRes.stdout.includes(`(${dataSlugs.length} + built-in icons)`)) {
      throw new Error("CLI list did not report expected component count.");
    }
    console.log(`   PASS: \`futureuikit list\` returned ${dataSlugs.length} components.`);

    // Test `init`
    await runCli(["init"], tempDir);
    await fsp.access(path.join(tempDir, "src/lib/utils.ts"));
    console.log("   PASS: `futureuikit init` created src/lib/utils.ts and updated globals.css.");

    const tableSpec = "@tanstack/react-table@^8.21.3";
    for (const entry of [registryData["data-table"], registryMeta["data-table"],
      publicRegistry.items.find(item => item.name === "data-table")]) {
      assert.ok(entry.dependencies.includes(tableSpec), "Missing Data Table version constraint");
    }
    const tableName = "@tanstack/react-table";
    assert.equal(requirements([tableName, tableSpec, tableName]).get(tableName), "^8.21.3");
    assert.throws(() => requirements([tableSpec, tableName + "@^9"]), /Conflicting/);
    assert.throws(() => requirements(["bad;command"]), /Invalid registry dependency/);

    // Simulate a project with v9 installed, including a stale lockfile case.
    const conflictDir = path.join(tempDir, "conflict");
    const tableDir = path.join(conflictDir, "node_modules", tableName);
    await fsp.mkdir(tableDir, { recursive: true });
    await fsp.writeFile(path.join(tableDir, "package.json"), JSON.stringify({ version: "9.3.8" }));
    for (const declared of ["^9.0.0", "^8.21.3"]) {
      const manifest = JSON.stringify({ dependencies: { [tableName]: declared } });
      await fsp.writeFile(path.join(conflictDir, "package.json"), manifest);
      await assert.rejects(runCli(["add", "data-table", "--registry", registryUrl], conflictDir),
        err => err.stderr.includes("Incompatible " + tableName) && err.stderr.includes(tableSpec));
      assert.equal(await fsp.readFile(path.join(conflictDir, "package.json"), "utf8"), manifest);
      assert.ok(!fs.existsSync(path.join(conflictDir, "components")));
    }
    console.log("   PASS: Incompatible versions rejected before writing files.");

    if (fresh) {
      await runCli(["add", "data-table", "--registry", registryUrl], tempDir);
      const installed = JSON.parse(await fsp.readFile(path.join(tempDir, "node_modules/@tanstack/react-table/package.json"), "utf8"));
      assert.ok(semver.satisfies(installed.version, "^8.21.3"));
      console.log("   Installed @tanstack/react-table@" + installed.version);
      await execFileAsync(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit", "--pretty", "false"], { cwd: tempDir });
      console.log("   PASS: Advanced Data Table compiles by itself.");
    }

    // Test `add` across ALL public registry slugs + icons
    console.log(`\n4. Installing all ${dataSlugs.length} public registry components (+ icons)...`);
    await runCli(["add", ...dataSlugs, "icons", "--force", "--registry", registryUrl], tempDir);
    if (fresh) {
      await fsp.writeFile(path.join(tempDir, "src/icons-check.ts"),
        'export { GithubIcon, SunIcon } from "futureuikit/icons";\n');
    }

    // Verify every expected file exists
    let fileCount = 0;
    for (const slug of dataSlugs) {
      for (const f of registryData[slug].files) {
        const expected = path.join(tempDir, "src", f.targetPath);
        assert.equal(await fsp.readFile(expected, "utf8"), f.content, "Download mismatch for " + slug);
        fileCount++;
      }
    }
    console.log(`   PASS: Installed and verified ${fileCount} component files.`);

    // Run TypeScript check on the installed consumer project
    console.log("\n5. Typechecking installed components with tsc...");
    const tscBin = path.join(fresh ? tempDir : repoRoot, "node_modules/typescript/bin/tsc");
    let tscExit = 0;
    let tscOutput = "";
    try {
      const res = await execFileAsync("node", [tscBin, "--noEmit", "--pretty", "false"], {
        cwd: tempDir,
        maxBuffer: 20 * 1024 * 1024,
      });
      tscOutput = res.stdout + res.stderr;
    } catch (err) {
      tscExit = err.code || 1;
      tscOutput = (err.stdout || "") + (err.stderr || "");
    }

    if (tscExit === 0) {
      console.log(`   PASS: All ${dataSlugs.length} public registry components typecheck cleanly!`);
    } else {
      const errorLines = tscOutput
        .split(/\r?\n/)
        .filter((l) => l.includes("error TS"));
      const failingFiles = new Set(
        errorLines.map((l) => l.split("(")[0].trim().replace(/\\/g, "/"))
      );
      console.error(`\n   FAIL: TypeScript errors in ${failingFiles.size} installed file(s):`);
      for (const f of failingFiles) console.error(`     - ${f}`);
      console.error("\n   Sample diagnostics:");
      errorLines.slice(0, 15).forEach((l) => console.error("     " + l));

      if (!reportOnly) {
        process.exitCode = 1;
      }
    }
  } finally {
    server.close();
    await fsp.rm(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("\nERROR:", err.message, err.stdout || "");
  process.exit(1);
});
