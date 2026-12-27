import { HttpError } from "../http/http.mjs";
import { isNonEmptyString, isRecord } from "./normalizer-primitives.mjs";

const COLOR_SCHEMES = new Set(["light", "dark"]);
const DENSITIES = new Set(["sm", "md", "lg"]);

export function normalizePreferences(value) {
    if (!isRecord(value)) {
        throw new HttpError(400, "Preferences payload must be an object.");
    }
    const preferences = {};
    const theme = value["theme"];
    if (isNonEmptyString(theme)) {
        preferences.theme = theme;
    }
    const colorScheme = value["colorScheme"];
    if (typeof colorScheme === "string" && COLOR_SCHEMES.has(colorScheme)) {
        preferences.colorScheme = colorScheme;
    }
    const density = value["density"];
    if (typeof density === "string" && DENSITIES.has(density)) {
        preferences.density = density;
    }
    return preferences;
}
