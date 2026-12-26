import { DsDensity, DsDensityScales, DsThemeTokens } from "./types";

type TokenRecord = Record<string, string | number>;

const DENSITY_ATTRIBUTE = "data-ds-density";
const ACCENT_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toKebabCase(value: string): string {
    return value
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([a-zA-Z])(\d)/g, "$1-$2")
        .toLowerCase();
}

function toCustomProperties(prefix: string, values: object): string[] {
    return Object.entries(values as TokenRecord).map(
        ([key, value]) => `--${prefix}-${toKebabCase(key)}: ${value};`,
    );
}

function toAccentCustomProperties(values: Record<string, string>): string[] {
    return Object.entries(values).flatMap(([rawKey, rawValue]) => {
        const key = toKebabCase(rawKey);
        const value = typeof rawValue === "string" ? rawValue.trim() : "";
        if (
            !ACCENT_KEY_PATTERN.test(key) ||
            value.length === 0 ||
            /[;{}]/.test(value)
        ) {
            return [];
        }
        return [`--ds-accent-color-${key}: ${value};`];
    });
}

function formatBlock(
    selector: string,
    declarations: readonly string[],
): string {
    return `${selector} {\n${declarations
        .map((declaration) => `  ${declaration}`)
        .join("\n")}\n}`;
}

export function generateDesignSystemCss(
    tokens: DsThemeTokens,
    scales: DsDensityScales,
    rootSelector = ":root",
): string {
    const rootDeclarations = [
        ...toCustomProperties("ds-color", tokens.colors),
        ...toAccentCustomProperties(tokens.accents),
        ...toCustomProperties("ds", tokens.typography),
        ...toCustomProperties("ds-radius", tokens.radius),
        ...toCustomProperties("ds-shadow", tokens.shadow),
        ...toCustomProperties("ds-motion", tokens.motion),
        ...toCustomProperties("ds-z", tokens.zIndex),
        // Provide the default density at :root so the first paint is styled
        // before JavaScript sets the root data attribute.
        ...toCustomProperties("ds", scales.md),
    ];

    const blocks = [formatBlock(rootSelector, rootDeclarations)];

    for (const density of Object.keys(scales) as DsDensity[]) {
        blocks.push(
            formatBlock(
                `[${DENSITY_ATTRIBUTE}='${density}']`,
                toCustomProperties("ds", scales[density]),
            ),
        );
    }

    return `${blocks.join("\n\n")}\n`;
}
