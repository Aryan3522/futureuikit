import fs from "fs";
import path from "path";
import { registryMeta as registry } from "@/data/registryMeta";
import { componentsList } from "@/data/component-library-data";
import { PREMIUM_SLUGS } from "@/lib/site-config";
import type {
  RegistryCategoryCount,
  RegistryIndexComponent,
  RegistryIndexResponse,
  RegistryStats,
} from "@/types";

const COLOR_THEMES_COUNT = 10;

function countIconFiles(): number {
  try {
    const iconsDir = path.resolve(process.cwd(), "src/icons");
    return fs
      .readdirSync(iconsDir)
      .filter((f) => (f.endsWith(".tsx") || f.endsWith(".ts")) && f !== "utils.ts" && f !== "index.ts")
      .length;
  } catch {
    return 303;
  }
}

function getCategoryCounts(): RegistryCategoryCount[] {
  const counts = new Map<string, number>();
  for (const item of Object.values(registry)) {
    const cat = (item.category || "ui").toLowerCase();
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

/**
 * Computes server-side component counts directly from the published registry
 * metadata, full library catalog (`component-library-data.ts`), and icons.
 */
export function getRegistryStats(): RegistryStats {
  const registrySlugs = Object.keys(registry);
  const registryCount = registrySlugs.length;
  const totalLibraryCount = componentsList.length;
  const premiumCount = PREMIUM_SLUGS.size;
  const iconsCount = countIconFiles();
  const categories = getCategoryCounts();

  return {
    registryCount,
    totalLibraryCount,
    premiumCount,
    iconsCount,
    colorThemesCount: COLOR_THEMES_COUNT,
    categories,
  };
}

/**
 * Builds the lightweight public registry index payload (without source code strings)
 * for `/api/registry`.
 */
export function getRegistryIndex(): RegistryIndexResponse {
  const stats = getRegistryStats();
  const components: RegistryIndexComponent[] = Object.keys(registry)
    .filter(slug => !PREMIUM_SLUGS.has(slug))
    .sort()
    .map((slug) => {
      const entry = registry[slug];
      return {
        slug,
        name: entry.name,
        description: entry.description,
        category: entry.category,
        isNew: entry.isNew,
        dependencies: entry.dependencies,
        files: entry.files.map((f) => ({
          name: f.name,
          targetPath: f.targetPath,
        })),
      };
    });

  return {
    total: stats.registryCount,
    totalLibrary: stats.totalLibraryCount,
    premiumCount: stats.premiumCount,
    iconsCount: stats.iconsCount,
    colorThemesCount: stats.colorThemesCount,
    categories: stats.categories,
    components,
  };
}
