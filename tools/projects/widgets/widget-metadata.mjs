import fs from "node:fs";
import path from "node:path";
import { toPosixPath } from "../../shared/text/text.mjs";
import { readMetadataSource } from "./widget-metadata-readers.mjs";
import {
    applyMetadataDefaults,
    validateMetadataLiterals,
} from "./widget-metadata-rules.mjs";

export function readMetadataFromConstants(constantsDirectory) {
    if (!fs.existsSync(constantsDirectory)) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: "src/app/constants does not exist.",
        };
    }
    const files = fs
        .readdirSync(constantsDirectory)
        .filter((name) => name.endsWith(".metadata.ts"))
        .sort();
    if (files.length !== 1) {
        return {
            metadata: undefined,
            metadataFile: undefined,
            error: `expected exactly one *.metadata.ts file in src/app/constants, found ${files.length}.`,
        };
    }
    const metadataFile = toPosixPath(path.join(constantsDirectory, files[0]));
    try {
        const metadata = readMetadataSource(
            metadataFile,
            fs.readFileSync(metadataFile, "utf8"),
        );
        if (!metadata) {
            return {
                metadata: undefined,
                metadataFile,
                error: "no widget metadata object with a string type was found.",
            };
        }
        const error = validateMetadataLiterals(metadata);
        if (error) {
            return {
                metadata: undefined,
                metadataFile,
                error,
            };
        }
        return {
            metadata: applyMetadataDefaults(metadata),
            metadataFile,
            error: undefined,
        };
    } catch (error) {
        return {
            metadata: undefined,
            metadataFile,
            error: error instanceof Error ? error.message : String(error),
        };
    }
}
