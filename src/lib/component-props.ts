import fs from "fs";
import path from "path";
import ts from "typescript";

export interface ComponentPropsSpec {
  exportName?: string;
  colors: string[];
  variants: string[];
  shapes: string[];
  spacings: string[];
  sizes: string[];
  themes: string[];
  hasCustomColor: boolean;
}

const DEFAULT_COLORS = [
  "default",
  "blue",
  "emerald",
  "rose",
  "amber",
  "violet",
  "indigo",
  "sky",
  "slate",
  "orange",
];

function extractStringUnion(typeNode: ts.TypeNode | undefined): string[] | null {
  if (!typeNode || !ts.isUnionTypeNode(typeNode)) return null;
  const vals: string[] = [];
  for (const t of typeNode.types) {
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) {
      vals.push(t.literal.text);
    }
  }
  return vals.length > 0 ? vals : null;
}

function readComponentSourceFromDisk(slug: string, targetPath?: string): string {
  const uiDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "src", "components", "ui");
  if (!fs.existsSync(uiDir)) return "";

  const candidates: string[] = [];
  if (targetPath) {
    candidates.push(path.join(uiDir, path.basename(targetPath)));
  }
  candidates.push(path.join(uiDir, `${slug}.tsx`));

  for (const file of fs.readdirSync(uiDir)) {
    if (!file.endsWith(".tsx") && !file.endsWith(".ts")) continue;
    const full = path.join(uiDir, file);
    const text = fs.readFileSync(full, "utf8");
    if (new RegExp(`@registry-slug\\s+${slug}\\b`).test(text)) {
      candidates.unshift(full);
      break;
    }
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return fs.readFileSync(candidate, "utf8");
    }
  }
  return "";
}

/**
 * Extracts exact named prop keys (`color`, `variant`, `shape`, `spacing`, `size`, `theme`)
 * from a component's TypeScript source on the server.
 */
export function extractComponentPropsSpec(
  slug: string,
  sourceCode?: string,
  targetPath?: string
): ComponentPropsSpec | undefined {
  const source = sourceCode?.trim() || readComponentSourceFromDisk(slug, targetPath);
  if (!source) return undefined;

  const sf = ts.createSourceFile(
    `${slug}.tsx`,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  const spec: ComponentPropsSpec = {
    colors: [],
    variants: [],
    shapes: [],
    spacings: [],
    sizes: [],
    themes: [],
    hasCustomColor: false,
  };

  function assignIfEmpty(key: "colors" | "variants" | "shapes" | "spacings" | "sizes" | "themes", vals: string[]) {
    if (vals.length > 0 && spec[key].length === 0) {
      spec[key] = Array.from(new Set(vals));
    }
  }

  function visit(node: ts.Node) {
    if (
      !spec.exportName &&
      ts.isExportDeclaration(node) &&
      node.exportClause &&
      ts.isNamedExports(node.exportClause)
    ) {
      for (const el of node.exportClause.elements) {
        if (/^[A-Z]/.test(el.name.text)) {
          spec.exportName = el.name.text;
          break;
        }
      }
    }

    if (
      !spec.exportName &&
      (ts.isFunctionDeclaration(node) || ts.isVariableStatement(node)) &&
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) {
        spec.exportName = node.name.text;
      } else if (ts.isVariableStatement(node)) {
        for (const decl of node.declarationList.declarations) {
          if (ts.isIdentifier(decl.name) && /^[A-Z]/.test(decl.name.text)) {
            spec.exportName = decl.name.text;
            break;
          }
        }
      }
    }

    if (ts.isTypeAliasDeclaration(node)) {
      const lower = node.name.text.toLowerCase();
      const vals = extractStringUnion(node.type);
      if (vals) {
        if (lower.endsWith("color")) assignIfEmpty("colors", vals);
        else if (lower.endsWith("variant")) assignIfEmpty("variants", vals);
        else if (lower.endsWith("shape")) assignIfEmpty("shapes", vals);
        else if (lower.endsWith("spacing")) assignIfEmpty("spacings", vals);
        else if (lower.endsWith("size")) assignIfEmpty("sizes", vals);
        else if (lower.endsWith("theme")) assignIfEmpty("themes", vals);
      }
    }

    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "cva"
    ) {
      const configArg = node.arguments[1];
      if (configArg && ts.isObjectLiteralExpression(configArg)) {
        for (const prop of configArg.properties) {
          if (
            ts.isPropertyAssignment(prop) &&
            ts.isIdentifier(prop.name) &&
            prop.name.text === "variants" &&
            ts.isObjectLiteralExpression(prop.initializer)
          ) {
            for (const vProp of prop.initializer.properties) {
              if (
                ts.isPropertyAssignment(vProp) &&
                ts.isIdentifier(vProp.name) &&
                ts.isObjectLiteralExpression(vProp.initializer)
              ) {
                const k = vProp.name.text;
                const keys = vProp.initializer.properties
                  .map((p) => {
                    if (!ts.isPropertyAssignment(p)) return null;
                    if (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) {
                      return p.name.text;
                    }
                    return null;
                  })
                  .filter((x): x is string => Boolean(x));

                if (k === "color") assignIfEmpty("colors", keys);
                else if (k === "variant") assignIfEmpty("variants", keys);
                else if (k === "shape") assignIfEmpty("shapes", keys);
                else if (k === "spacing") assignIfEmpty("spacings", keys);
                else if (k === "size") assignIfEmpty("sizes", keys);
                else if (k === "theme") assignIfEmpty("themes", keys);
              }
            }
          }
        }
      }
    }

    if (ts.isPropertySignature(node) && ts.isIdentifier(node.name)) {
      const propName = node.name.text;
      if (propName === "customColor") spec.hasCustomColor = true;
      const vals = extractStringUnion(node.type);
      if (vals) {
        if (propName === "color") assignIfEmpty("colors", vals);
        else if (propName === "variant") assignIfEmpty("variants", vals);
        else if (propName === "shape") assignIfEmpty("shapes", vals);
        else if (propName === "spacing") assignIfEmpty("spacings", vals);
        else if (propName === "size") assignIfEmpty("sizes", vals);
        else if (propName === "theme") assignIfEmpty("themes", vals);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);

  if (spec.colors.length === 0) {
    spec.colors = [...DEFAULT_COLORS];
  }

  return spec;
}
