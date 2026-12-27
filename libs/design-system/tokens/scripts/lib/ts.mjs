import { resolve } from "node:path";
import { generatedThemesDir } from "./config.mjs";

const generatedHeader = `// AUTO-GENERATED from libs/design-system/tokens/themes and density.json.
// Run \`npx nx run design-system-tokens:generate\` after editing token sources.`;

export function densitySource(scales) {
    return `${generatedHeader}
import type { DsDensityScales } from '../../types';

export const GENERATED_DENSITY_SCALES: DsDensityScales = ${JSON.stringify(
        scales,
        null,
        2,
    )};
`;
}

export function themeSource(library) {
    const name = library.constantName;
    return `${generatedHeader}
import type { DsThemeTokens } from '../../types';

export const GENERATED_${name}_TOKENS: DsThemeTokens = ${JSON.stringify(
        library.theme,
        null,
        2,
    )};

export const GENERATED_${name}_DARK_TOKENS: DsThemeTokens = ${JSON.stringify(
        library.darkTokens,
        null,
        2,
    )};
`;
}

export function indexSource(libraries, defaultThemeId) {
    const defaultLibrary = libraries.find(
        (library) => library.id === defaultThemeId,
    );
    const imports = libraries
        .map(
            (library) => `import {
  GENERATED_${library.constantName}_TOKENS,
  GENERATED_${library.constantName}_DARK_TOKENS,
} from './${library.themeModuleName}';`,
        )
        .join("\n");
    const reexports = libraries
        .map((library) => `export * from './${library.themeModuleName}';`)
        .join("\n");
    const definitions = libraries
        .map(
            (library) => `  {
    id: '${library.id}',
    label: ${JSON.stringify(library.label)},
    description: ${JSON.stringify(library.description)},
    tokens: GENERATED_${library.constantName}_TOKENS,
    darkTokens: GENERATED_${library.constantName}_DARK_TOKENS,
    densityScales: GENERATED_DENSITY_SCALES,
  }`,
        )
        .join(",\n");

    return `${generatedHeader}
import type { DsThemeDefinition } from '../../types';
import { GENERATED_DENSITY_SCALES } from './density';
${imports}

export { GENERATED_DENSITY_SCALES } from './density';
${reexports}

export const GENERATED_DEFAULT_THEME_ID = '${defaultThemeId}' as const;

export const GENERATED_DEFAULT_THEME_TOKENS =
  GENERATED_${defaultLibrary.constantName}_TOKENS;

export const GENERATED_DEFAULT_THEME_DARK_TOKENS =
  GENERATED_${defaultLibrary.constantName}_DARK_TOKENS;

export const GENERATED_THEME_DEFINITIONS = [
${definitions},
] as const satisfies readonly DsThemeDefinition[];

export type GeneratedDsThemeId =
  (typeof GENERATED_THEME_DEFINITIONS)[number]['id'];
`;
}

export function tsArtifacts(libraries, scales, defaultThemeId) {
    return [
        {
            path: resolve(generatedThemesDir, "density.ts"),
            source: densitySource(scales),
        },
        ...libraries.map((library) => ({
            path: resolve(generatedThemesDir, `${library.themeModuleName}.ts`),
            source: themeSource(library),
        })),
        {
            path: resolve(generatedThemesDir, "index.ts"),
            source: indexSource(libraries, defaultThemeId),
        },
    ];
}
