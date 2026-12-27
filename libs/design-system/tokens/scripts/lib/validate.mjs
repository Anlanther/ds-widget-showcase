import {
    accentKeyPattern,
    colorValuePattern,
    defaultThemeId,
    densities,
    fail,
    sectionKeys,
    themeSections,
} from "./config.mjs";
import { normalizeLibrary } from "./transform.mjs";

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

function validateLibrary(library) {
    const { id } = library;

    if (typeof library.label !== "string" || library.label.trim().length === 0) {
        fail(`themes/${id}.json must define a non-empty label`);
    }
    if (
        typeof library.description !== "string" ||
        library.description.trim().length === 0
    ) {
        fail(`themes/${id}.json must define a non-empty description`);
    }
    if (!library.theme || typeof library.theme !== "object") {
        fail(`themes/${id}.json must define a theme object`);
    }
    for (const section of themeSections) {
        if (
            typeof library.theme[section] !== "object" ||
            library.theme[section] === null
        ) {
            fail(`themes/${id}.json theme.${section} is required`);
        }
    }
    if (!library.dark || typeof library.dark !== "object") {
        fail(`themes/${id}.json must define a dark object`);
    }
    if (
        typeof library.dark.colors !== "object" ||
        library.dark.colors === null
    ) {
        fail(`themes/${id}.json dark.colors is required`);
    }
    for (const section of Object.keys(library.dark)) {
        if (!themeSections.includes(section)) {
            fail(`themes/${id}.json dark.${section} is not a valid theme section`);
        }
        if (
            typeof library.dark[section] !== "object" ||
            library.dark[section] === null
        ) {
            fail(`themes/${id}.json dark.${section} must be an object`);
        }
        if (
            sectionKeys(library.dark, section) !==
            sectionKeys(library.theme, section)
        ) {
            fail(
                `themes/${id}.json dark.${section} must define the same keys as theme.${section}`,
            );
        }
    }
    validateAccents(id, "theme.accents", library.theme.accents);
    if (library.dark.accents) {
        validateAccents(id, "dark.accents", library.dark.accents);
    }
}

export function validateDensity(densityScales) {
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

    return densityScales;
}

export function validateThemeLibraries(themeLibraries) {
    for (const library of themeLibraries) {
        validateLibrary(library);
    }

    if (!themeLibraries.some((theme) => theme.id === defaultThemeId)) {
        fail(`a themes/${defaultThemeId}.json token library is required`);
    }

    const ordered = [...themeLibraries].sort((a, b) => {
        if (a.id === defaultThemeId) {
            return -1;
        }
        if (b.id === defaultThemeId) {
            return 1;
        }
        return a.id.localeCompare(b.id);
    });
    const defaultTheme = ordered.find((theme) => theme.id === defaultThemeId);

    for (const section of themeSections) {
        const expected = sectionKeys(defaultTheme.theme, section);
        for (const library of ordered) {
            if (sectionKeys(library.theme, section) !== expected) {
                fail(
                    `themes/${library.id}.json theme.${section} must define the same keys as themes/${defaultThemeId}.json`,
                );
            }
        }
    }

    for (const library of ordered) {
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

    return ordered.map(normalizeLibrary);
}
