import { defaultThemeId, densities } from "./config.mjs";
import { toCustomProperties } from "./transform.mjs";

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
    const rootDeclarations = [
        ...themeDeclarations(base.theme),
        "color-scheme: light;",
        ...toCustomProperties("ds", scales.md),
    ];

    return [
        formatBlock(":root", rootDeclarations),
        formatBlock("[data-ds-color-scheme='dark']", [
            ...themeDeclarations(base.darkTokens),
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
    const dark = libraries.map((library) =>
        formatBlock(
            `[data-ds-theme='${library.id}'][data-ds-color-scheme='dark']`,
            [...themeDeclarations(library.darkTokens), "color-scheme: dark;"],
        ),
    );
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

export function generateCss(libraries, scales) {
    return formatCss([
        ...baseBlocks(libraries, scales),
        ...themeBlocks(libraries),
        ...densityBlocks(scales),
    ]);
}

export function generateBaseCss(libraries, scales) {
    return formatCss(baseBlocks(libraries, scales));
}

export function generateThemeCss(libraries, scales) {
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
                        ...themeDeclarations(library.darkTokens),
                        "color-scheme: dark;",
                    ],
                ),
                ...density,
            ]),
        ]),
    );
}
