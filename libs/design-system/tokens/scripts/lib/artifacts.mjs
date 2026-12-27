import {
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import {
    baseCssPath,
    generatedThemesDir,
    themeCssPath,
    themesDir,
    tokensCssPath,
} from "./config.mjs";
import {
    generateBaseCss,
    generateCss,
    generateThemeCss,
} from "./css.mjs";
import { tsArtifacts } from "./ts.mjs";

export function cssArtifacts(libraries, scales) {
    const themeCss = generateThemeCss(libraries, scales);

    return [
        { path: tokensCssPath, source: generateCss(libraries, scales) },
        { path: baseCssPath, source: generateBaseCss(libraries, scales) },
        ...Object.entries(themeCss).map(([id, source]) => ({
            path: themeCssPath(id),
            source,
        })),
    ];
}

export function allArtifacts(libraries, scales, defaultThemeId) {
    return [
        ...tsArtifacts(libraries, scales, defaultThemeId),
        ...cssArtifacts(libraries, scales),
    ];
}

function unexpectedGeneratedFiles(artifacts) {
    const expected = new Set(artifacts.map((artifact) => artifact.path));

    return [
        ...unexpectedFilesIn(generatedThemesDir, ".ts", expected),
        ...unexpectedFilesIn(themesDir, ".css", expected),
    ];
}

function unexpectedFilesIn(dir, extension, expected) {
    if (!existsSync(dir)) {
        return [];
    }

    return readdirSync(dir)
        .filter((file) => file.endsWith(extension))
        .map((file) => resolve(dir, file))
        .filter((path) => !expected.has(path));
}

export function checkArtifacts(artifacts) {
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

    for (const path of unexpectedGeneratedFiles(artifacts)) {
        console.error(
            `Unexpected generated token artifact: ${path}. Run generate.mjs.`,
        );
        failed = true;
    }

    return !failed;
}

export function writeArtifacts(artifacts) {
    for (const artifact of artifacts) {
        mkdirSync(dirname(artifact.path), { recursive: true });
        writeFileSync(artifact.path, artifact.source);
        console.log(`Generated ${artifact.path}`);
    }
}

export function pruneStaleGeneratedTs(artifacts) {
    for (const path of unexpectedGeneratedFiles(artifacts)) {
        rmSync(path);
        console.log(`Removed stale ${path}`);
    }
}
