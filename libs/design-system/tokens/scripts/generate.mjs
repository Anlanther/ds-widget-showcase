import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const themesDir = resolve(root, "themes");
const densityPath = resolve(root, "density.json");
const defaultThemeId = "indigo-slate";
const themeSections = [
    "colors",
    "typography",
    "radius",
    "shadow",
    "motion",
    "zIndex",
];
const densities = ["sm", "md", "lg"];

function fail(message) {
    console.error(`Token validation failed: ${message}`);
    process.exit(1);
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

    return {
        id,
        label: source.label,
        description: source.description,
        theme: source.theme,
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
        ...toCustomProperties("ds", theme.typography),
        ...toCustomProperties("ds-radius", theme.radius),
        ...toCustomProperties("ds-shadow", theme.shadow),
        ...toCustomProperties("ds-motion", theme.motion),
        ...toCustomProperties("ds-z", theme.zIndex),
    ];
}

function generateCss(libraries, scales) {
    const base = libraries.find((library) => library.id === defaultThemeId);
    const rootDeclarations = [
        ...themeDeclarations(base.theme),
        ...toCustomProperties("ds", scales.md),
    ];

    const blocks = [formatBlock(":root", rootDeclarations)];
    for (const library of libraries) {
        blocks.push(
            formatBlock(
                `[data-ds-theme='${library.id}']`,
                themeDeclarations(library.theme),
            ),
        );
    }
    for (const density of densities) {
        blocks.push(
            formatBlock(
                `[data-ds-density='${density}']`,
                toCustomProperties("ds", scales[density]),
            ),
        );
    }
    return `${blocks.join("\n\n")}\n`;
}

function toConstantName(id) {
    return id
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^(\d)/, "_$1")
        .toUpperCase();
}

const tokenConstants = themeLibraries
    .map(
        (library) =>
            `export const GENERATED_${toConstantName(library.id)}_TOKENS: DsThemeTokens = ${JSON.stringify(
                library.theme,
                null,
                2,
            )};`,
    )
    .join("\n\n");

const themeDefinitions = themeLibraries
    .map(
        (library) => `  {
    id: '${library.id}',
    label: ${JSON.stringify(library.label)},
    description: ${JSON.stringify(library.description)},
    tokens: GENERATED_${toConstantName(library.id)}_TOKENS,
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

export const GENERATED_THEME_DEFINITIONS = [
${themeDefinitions},
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
`;

const cssSource = generateCss(themeLibraries, densityScales);
const generatedDir = resolve(root, "src/lib/generated");
const themesPath = resolve(generatedDir, "themes.ts");
const cssPath = resolve(root, "tokens.css");
const check = process.argv.includes("--check");

mkdirSync(generatedDir, { recursive: true });

if (check) {
    let failed = false;
    try {
        if (readFileSync(themesPath, "utf8") !== themesSource) {
            console.error("themes.ts is out of date. Run generate.mjs.");
            failed = true;
        }
        if (readFileSync(cssPath, "utf8") !== cssSource) {
            console.error("tokens.css is out of date. Run generate.mjs.");
            failed = true;
        }
    } catch {
        console.error(
            "Generated token artifacts are missing. Run generate.mjs.",
        );
        failed = true;
    }
    process.exit(failed ? 1 : 0);
}

writeFileSync(themesPath, themesSource);
writeFileSync(cssPath, cssSource);
console.log(`Generated ${themesPath}`);
console.log(`Generated ${cssPath}`);
