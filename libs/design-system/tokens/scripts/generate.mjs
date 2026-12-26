import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const themesDir = resolve(root, "themes");
const densityPath = resolve(root, "density.json");
const defaultThemeId = "indigo-slate";
const themeSections = [
    "colors",
    "accents",
    "typography",
    "radius",
    "shadow",
    "motion",
    "zIndex",
];
const densities = ["sm", "md", "lg"];
const accentKeyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const colorValuePattern =
    /^(?:#[0-9a-f]{3,8}|[a-z]+|(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}]*\))$/i;

function fail(message) {
    console.error(`Token validation failed: ${message}`);
    process.exit(1);
}

function validateAccents(libraryId, location, accents) {
    for (const [key, value] of Object.entries(accents)) {
        if (!accentKeyPattern.test(key)) {
            fail(
                `themes/${libraryId}.json ${location}.${key} must be a kebab-case identifier`,
            );
        }
        if (typeof value !== "string" || value.trim().length === 0) {
            fail(
                `themes/${libraryId}.json ${location}.${key} must be a non-empty color string`,
            );
        }
        if (!colorValuePattern.test(value.trim())) {
            fail(
                `themes/${libraryId}.json ${location}.${key} must be a valid color value`,
            );
        }
    }
}

const densityScales = JSON.parse(readFileSync(densityPath, "utf8"));

for (const density of densities) {
    if (
        typeof densityScales[density] !== "object" ||
        densityScales[density] === null
    ) {
        fail(`density.${density} is required`);
    }
}

const densityKeys = Object.keys(densityScales.md).sort().join(",");
for (const density of densities) {
    const keys = Object.keys(densityScales[density]).sort().join(",");
    if (keys !== densityKeys) {
        fail(`density.${density} must define the same keys as density.md`);
    }
}

const themeFiles = readdirSync(themesDir)
    .filter((file) => file.endsWith(".json"))
    .sort();

if (themeFiles.length === 0) {
    fail("at least one theme token library is required in themes/");
}

const themeLibraries = themeFiles.map((file) => {
    const id = file.replace(/\.json$/, "");
    const source = JSON.parse(readFileSync(resolve(themesDir, file), "utf8"));

    if (typeof source.label !== "string" || source.label.trim().length === 0) {
        fail(`themes/${file} must define a non-empty label`);
    }
    if (
        typeof source.description !== "string" ||
        source.description.trim().length === 0
    ) {
        fail(`themes/${file} must define a non-empty description`);
    }
    if (!source.theme || typeof source.theme !== "object") {
        fail(`themes/${file} must define a theme object`);
    }
    for (const section of themeSections) {
        if (
            typeof source.theme[section] !== "object" ||
            source.theme[section] === null
        ) {
            fail(`themes/${file} theme.${section} is required`);
        }
    }
    if (!source.dark || typeof source.dark !== "object") {
        fail(`themes/${file} must define a dark object`);
    }
    if (typeof source.dark.colors !== "object" || source.dark.colors === null) {
        fail(`themes/${file} dark.colors is required`);
    }
    for (const section of Object.keys(source.dark)) {
        if (!themeSections.includes(section)) {
            fail(`themes/${file} dark.${section} is not a valid theme section`);
        }
        if (
            typeof source.dark[section] !== "object" ||
            source.dark[section] === null
        ) {
            fail(`themes/${file} dark.${section} must be an object`);
        }
        if (
            sectionKeys(source.dark, section) !==
            sectionKeys(source.theme, section)
        ) {
            fail(
                `themes/${file} dark.${section} must define the same keys as theme.${section}`,
            );
        }
    }
    validateAccents(id, "theme.accents", source.theme.accents);
    if (source.dark.accents) {
        validateAccents(id, "dark.accents", source.dark.accents);
    }

    return {
        id,
        label: source.label,
        description: source.description,
        theme: source.theme,
        dark: source.dark,
    };
});

const defaultTheme = themeLibraries.find(
    (theme) => theme.id === defaultThemeId,
);
if (!defaultTheme) {
    fail(`a themes/${defaultThemeId}.json token library is required`);
}

themeLibraries.sort((a, b) => {
    if (a.id === defaultThemeId) {
        return -1;
    }
    if (b.id === defaultThemeId) {
        return 1;
    }
    return a.id.localeCompare(b.id);
});

function sectionKeys(theme, section) {
    return Object.keys(theme[section]).sort().join(",");
}

function mergeDeep(base, override) {
    if (
        typeof base !== "object" ||
        base === null ||
        Array.isArray(base) ||
        typeof override !== "object" ||
        override === null ||
        Array.isArray(override)
    ) {
        return override;
    }
    const merged = { ...base };
    for (const [key, value] of Object.entries(override)) {
        merged[key] = mergeDeep(base[key], value);
    }
    return merged;
}

function mergeDarkTokens(theme, dark) {
    return mergeDeep(theme, dark);
}

for (const section of themeSections) {
    const expected = sectionKeys(defaultTheme.theme, section);
    for (const library of themeLibraries) {
        if (sectionKeys(library.theme, section) !== expected) {
            fail(
                `themes/${library.id}.json theme.${section} must define the same keys as themes/${defaultThemeId}.json`,
            );
        }
    }
}

for (const library of themeLibraries) {
    for (const [key, value] of Object.entries(library.theme.colors)) {
        if (typeof value !== "string" || value.trim().length === 0) {
            fail(
                `themes/${library.id}.json theme.colors.${key} must be a non-empty string`,
            );
        }
    }
    for (const [key, value] of Object.entries(library.dark.colors)) {
        if (typeof value !== "string" || value.trim().length === 0) {
            fail(
                `themes/${library.id}.json dark.colors.${key} must be a non-empty string`,
            );
        }
    }
}

function toKebabCase(value) {
    return value
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([a-zA-Z])(\d)/g, "$1-$2")
        .toLowerCase();
}

function toCustomProperties(prefix, values) {
    return Object.entries(values).map(
        ([key, value]) => `--${prefix}-${toKebabCase(key)}: ${value};`,
    );
}

function formatBlock(selector, declarations) {
    return `${selector} {\n${declarations
        .map((declaration) => `  ${declaration}`)
        .join("\n")}\n}`;
}

function themeDeclarations(theme) {
    return [
        ...toCustomProperties("ds-color", theme.colors),
        ...toCustomProperties("ds-accent-color", theme.accents),
        ...toCustomProperties("ds", theme.typography),
        ...toCustomProperties("ds-radius", theme.radius),
        ...toCustomProperties("ds-shadow", theme.shadow),
        ...toCustomProperties("ds-motion", theme.motion),
        ...toCustomProperties("ds-z", theme.zIndex),
    ];
}

function baseBlocks(libraries, scales) {
    const base = libraries.find((library) => library.id === defaultThemeId);
    const baseDarkTokens = mergeDarkTokens(base.theme, base.dark);
    const rootDeclarations = [
        ...themeDeclarations(base.theme),
        "color-scheme: light;",
        ...toCustomProperties("ds", scales.md),
    ];

    return [
        formatBlock(":root", rootDeclarations),
        formatBlock("[data-ds-color-scheme='dark']", [
            ...themeDeclarations(baseDarkTokens),
            "color-scheme: dark;",
        ]),
        formatBlock("[data-ds-color-scheme='light']", [
            ...themeDeclarations(base.theme),
            "color-scheme: light;",
        ]),
    ];
}

function themeBlocks(libraries) {
    const light = libraries.map((library) =>
        formatBlock(`[data-ds-theme='${library.id}']`, [
            ...themeDeclarations(library.theme),
            "color-scheme: light;",
        ]),
    );
    const dark = libraries.map((library) => {
        const darkTokens = mergeDarkTokens(library.theme, library.dark);
        return formatBlock(
            `[data-ds-theme='${library.id}'][data-ds-color-scheme='dark']`,
            [...themeDeclarations(darkTokens), "color-scheme: dark;"],
        );
    });
    return [...light, ...dark];
}

function densityBlocks(scales) {
    return densities.map((density) =>
        formatBlock(
            `[data-ds-density='${density}']`,
            toCustomProperties("ds", scales[density]),
        ),
    );
}

function formatCss(blocks) {
    return `${blocks.join("\n\n")}\n`;
}

function generateCss(libraries, scales) {
    return formatCss([
        ...baseBlocks(libraries, scales),
        ...themeBlocks(libraries),
        ...densityBlocks(scales),
    ]);
}

function generateBaseCss(libraries, scales) {
    return formatCss(baseBlocks(libraries, scales));
}

function generateThemeCss(libraries, scales) {
    const density = densityBlocks(scales);
    return Object.fromEntries(
        libraries.map((library) => [
            library.id,
            formatCss([
                formatBlock(`[data-ds-theme='${library.id}']`, [
                    ...themeDeclarations(library.theme),
                    "color-scheme: light;",
                ]),
                formatBlock(
                    `[data-ds-theme='${library.id}'][data-ds-color-scheme='dark']`,
                    [
                        ...themeDeclarations(
                            mergeDarkTokens(library.theme, library.dark),
                        ),
                        "color-scheme: dark;",
                    ],
                ),
                ...density,
            ]),
        ]),
    );
}

function toConstantName(id) {
    return id
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^(\d)/, "_$1")
        .toUpperCase();
}

const tokenConstants = themeLibraries
    .map((library) => {
        const constantName = toConstantName(library.id);
        const light = `export const GENERATED_${constantName}_TOKENS: DsThemeTokens = ${JSON.stringify(
            library.theme,
            null,
            2,
        )};`;
        const dark = `export const GENERATED_${constantName}_DARK_TOKENS: DsThemeTokens = ${JSON.stringify(
            mergeDarkTokens(library.theme, library.dark),
            null,
            2,
        )};`;
        return `${light}\n\n${dark}`;
    })
    .join("\n\n");

const themeDefinitions = themeLibraries
    .map(
        (library) => `  {
    id: '${library.id}',
    label: ${JSON.stringify(library.label)},
    description: ${JSON.stringify(library.description)},
    tokens: GENERATED_${toConstantName(library.id)}_TOKENS,
    darkTokens: GENERATED_${toConstantName(library.id)}_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  }`,
    )
    .join(",\n");

const themesSource = `// AUTO-GENERATED from libs/design-system/tokens/themes and density.json.
// Run \`npx nx run design-system-tokens:generate\` after editing token sources.
import type {
  DsDensityScales,
  DsThemeDefinition,
  DsThemeTokens,
} from '../types';

export const GENERATED_DEFAULT_THEME_ID = '${defaultThemeId}' as const;

export const GENERATED_DENSITY_SCALES: DsDensityScales = ${JSON.stringify(
    densityScales,
    null,
    2,
)};

${tokenConstants}

export const GENERATED_DEFAULT_THEME_TOKENS: DsThemeTokens =
  GENERATED_${toConstantName(defaultThemeId)}_TOKENS;

export const GENERATED_DEFAULT_THEME_DARK_TOKENS: DsThemeTokens =
  GENERATED_${toConstantName(defaultThemeId)}_DARK_TOKENS;

export const GENERATED_THEME_DEFINITIONS = [
${themeDefinitions},
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
`;

const cssSource = generateCss(themeLibraries, densityScales);
const baseCssSource = generateBaseCss(themeLibraries, densityScales);
const themeCssSources = generateThemeCss(themeLibraries, densityScales);
const generatedDir = resolve(root, "src/lib/generated");
const themesPath = resolve(generatedDir, "themes.ts");
const cssPath = resolve(root, "tokens.css");
const baseCssPath = resolve(root, "base.css");
const themeCssPaths = Object.fromEntries(
    Object.keys(themeCssSources).map((id) => [
        id,
        resolve(root, `themes/${id}.css`),
    ]),
);
const check = process.argv.includes("--check");

const artifacts = [
    { path: themesPath, source: themesSource },
    { path: cssPath, source: cssSource },
    { path: baseCssPath, source: baseCssSource },
    ...Object.entries(themeCssPaths).map(([id, path]) => ({
        path,
        source: themeCssSources[id],
    })),
];

if (check) {
    let failed = false;
    for (const artifact of artifacts) {
        try {
            if (readFileSync(artifact.path, "utf8") !== artifact.source) {
                console.error(
                    `${artifact.path} is out of date. Run generate.mjs.`,
                );
                failed = true;
            }
        } catch {
            console.error(
                `Generated token artifact is missing: ${artifact.path}. Run generate.mjs.`,
            );
            failed = true;
        }
    }
    process.exit(failed ? 1 : 0);
}

mkdirSync(generatedDir, { recursive: true });
mkdirSync(resolve(root, "themes"), { recursive: true });
for (const artifact of artifacts) {
    writeFileSync(artifact.path, artifact.source);
    console.log(`Generated ${artifact.path}`);
}
