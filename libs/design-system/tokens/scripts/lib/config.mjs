import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const themesDir = resolve(root, "themes");
export const densityPath = resolve(root, "density.json");
export const generatedDir = resolve(root, "src/lib/generated");
export const generatedThemesDir = resolve(generatedDir, "themes");
export const tokensCssPath = resolve(root, "tokens.css");
export const baseCssPath = resolve(root, "base.css");
export const themeCssPath = (id) => resolve(root, `themes/${id}.css`);

export const defaultThemeId = "indigo-slate";
export const themeSections = [
    "colors",
    "accents",
    "typography",
    "radius",
    "shadow",
    "motion",
    "zIndex",
];
export const densities = ["sm", "md", "lg"];

export const accentKeyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const colorValuePattern =
    /^(?:#[0-9a-f]{3,8}|[a-z]+|(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}]*\))$/i;

export function fail(message) {
    console.error(`Token validation failed: ${message}`);
    process.exit(1);
}

export function sectionKeys(theme, section) {
    return Object.keys(theme[section]).sort().join(",");
}
