import { registerRemotes } from "@module-federation/enhanced/runtime";

export type RemoteManifest = Readonly<Record<string, string>>;

let manifestPromise: Promise<RemoteManifest> | undefined;

export function loadRemoteManifest(): Promise<RemoteManifest> {
    if (!manifestPromise) {
        manifestPromise = fetch("/module-federation.manifest.json")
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
