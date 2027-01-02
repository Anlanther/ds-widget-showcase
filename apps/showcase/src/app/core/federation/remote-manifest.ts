import { registerRemotes } from "@module-federation/enhanced/runtime";
import { getRuntimeConfig, isAllowedRemoteUrl } from "../config/runtime-config";

export type RemoteManifest = Readonly<Record<string, string>>;

let manifestPromise: Promise<RemoteManifest> | undefined;
// Track registered manifest entries so catalogue refreshes only override changed remotes.
const registeredRemotes = new Map<string, string>();

export function remoteManifestUrl(): URL {
    return new URL(getRuntimeConfig().remoteManifestUrl, document.baseURI);
}

export function invalidateRemoteManifest(): void {
    manifestPromise = undefined;
}

export function loadRemoteManifest(): Promise<RemoteManifest> {
    if (!manifestPromise) {
        const manifestUrl = remoteManifestUrl();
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
    const entries = Object.entries(manifest);
    const disallowed = entries.filter(
        ([, entry]) => !isAllowedRemoteUrl(entry),
    );
    if (disallowed.length > 0) {
        throw new Error(
            `The remote manifest contains disallowed remote origins: ${disallowed
                .map(([name, entry]) => `${name} (${entry})`)
                .join(", ")}.`,
        );
    }
    registerRemotes(
        entries.map(([name, entry]) => ({
            name,
            entry,
            type: "module" as const,
        })),
    );
    for (const [name, entry] of entries) {
        registeredRemotes.set(name, entry);
    }
}

export interface CatalogueRemoteRegistration {
    readonly container: string;
    readonly remoteEntry: string;
}

export function registerCatalogueRemotes(
    entries: readonly CatalogueRemoteRegistration[],
): string[] {
    const rejected: string[] = [];
    const accepted: { name: string; entry: string; type: "module" }[] = [];
    for (const item of entries) {
        if (!isAllowedRemoteUrl(item.remoteEntry)) {
            rejected.push(
                `Remote "${item.container}" uses an unapproved origin: ${item.remoteEntry}.`,
            );
            continue;
        }
        accepted.push({
            name: item.container,
            entry: item.remoteEntry,
            type: "module",
        });
    }
    const changed = accepted.filter(
        ({ name, entry }) => registeredRemotes.get(name) !== entry,
    );
    if (changed.length > 0) {
        registerRemotes(changed, { force: true });
        for (const { name, entry } of changed) {
            registeredRemotes.set(name, entry);
        }
    }
    return rejected;
}
