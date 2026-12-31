import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import semver from "semver";

// Only registry package names and single semver constraints are accepted.
// Never forward an arbitrary registry string to a package manager.
const specPattern = /^((?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*)(?:@([a-zA-Z0-9.^~<>=*+-]+))?$/;

export function requirements(specs) {
  const result = new Map();
  for (const spec of specs) {
    const match = typeof spec === "string" && specPattern.exec(spec);
    if (!match || (match[2] && !semver.validRange(match[2]))) {
      throw new Error("Invalid registry dependency: " + String(spec));
    }
    const [, name, range] = match;
    const current = result.get(name);
    if (!current || (range && semver.subset(range, current))) {
      result.set(name, range);
    } else if (range && !semver.subset(current, range)) {
      throw new Error("Conflicting registry requirements for " + name + ": " + current + " and " + range);
    }
  }
  return result;
}

async function installedVersion(cwd, name) {
  const resolve = createRequire(path.join(cwd, "package.json")).resolve;
  // Search the consumer and its workspace ancestors, including packages
  // that don't export their own package.json.
  for (const base of resolve.paths(name) ?? []) {
    try {
      return JSON.parse(await readFile(path.join(base, name, "package.json"), "utf8")).version;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
}

export async function planDependencies(cwd, declared, specs) {
  const missing = [];
  for (const [name, range] of requirements(specs)) {
    const requested = range ? name + "@" + range : name;
    if (!Object.hasOwn(declared, name)) {
      missing.push(requested);
      continue;
    }
    if (!range) continue;
    const version = await installedVersion(cwd, name);
    const existing = declared[name];
    const declaredRange = semver.validRange(existing);
    const incompatible = version
      ? !semver.satisfies(version, range) || (declaredRange && !semver.satisfies(version, declaredRange))
      : !declaredRange || !semver.subset(declaredRange, range);
    if (incompatible) {
      throw new Error("Incompatible " + name + " (declared " + existing +
        (version ? ", installed " + version : "") + "). Requires " + requested +
        ". Resolve the version conflict in your project before retrying.");
    }
    if (!version) missing.push(requested);
  }
  return missing;
}
