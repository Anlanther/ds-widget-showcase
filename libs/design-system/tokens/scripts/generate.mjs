import {
    allArtifacts,
    checkArtifacts,
    pruneStaleGeneratedTs,
    writeArtifacts,
} from "./lib/artifacts.mjs";
import { defaultThemeId } from "./lib/config.mjs";
import { loadDensity, loadThemeLibraries } from "./lib/loader.mjs";
import { validateDensity, validateThemeLibraries } from "./lib/validate.mjs";

const check = process.argv.includes("--check");

const densityScales = validateDensity(loadDensity());
const themeLibraries = validateThemeLibraries(loadThemeLibraries());
const artifacts = allArtifacts(themeLibraries, densityScales, defaultThemeId);

if (check) {
    process.exit(checkArtifacts(artifacts) ? 0 : 1);
}

writeArtifacts(artifacts);
pruneStaleGeneratedTs(artifacts);
