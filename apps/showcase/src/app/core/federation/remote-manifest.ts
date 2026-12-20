import { registerRemotes } from "@module-federation/enhanced/runtime";
import { getRuntimeConfig } from "../config/runtime-config";

export type RemoteManifest = Readonly<Record<string, string>>;

let manifestPromise: Promise<RemoteManifest> | undefined;

export function loadRemoteManifest(): Promise<RemoteManifest> {
    if (!manifestPromise) {
        const manifestUrl = new URL(
            getRuntimeConfig().remoteManifestUrl,
            document.baseURI,
        );
        manifestPromise = fetch(manifestUrl)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        `Could not load the module federation manifest (${response.status}).`,
                    );
                }
                return response.json() as Promise<RemoteManifest>;
            })
            .catch((error: unknown) => {
                manifestPromise = undefined;
                throw error;
            });
    }
    return manifestPromise;
}

export function registerManifestRemotes(manifest: RemoteManifest): void {
    registerRemotes(
        Object.entries(manifest).map(([name, entry]) => ({
            name,
            entry,
            type: "module" as const,
        })),
    );
}
