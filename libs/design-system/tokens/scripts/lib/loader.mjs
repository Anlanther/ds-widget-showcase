import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { densityPath, fail, themesDir } from "./config.mjs";

export function loadDensity() {
    return JSON.parse(readFileSync(densityPath, "utf8"));
}

export function loadThemeLibraries() {
    const themeFiles = readdirSync(themesDir)
        .filter((file) => file.endsWith(".json"))
        .sort();

    if (themeFiles.length === 0) {
        fail("at least one theme token library is required in themes/");
    }

    return themeFiles.map((file) => {
        const id = file.replace(/\.json$/, "");
        const source = JSON.parse(
            readFileSync(resolve(themesDir, file), "utf8"),
        );

        return {
            id,
            label: source.label,
            description: source.description,
            theme: source.theme,
            dark: source.dark,
        };
    });
}
