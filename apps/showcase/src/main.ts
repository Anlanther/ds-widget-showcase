import {
    getRuntimeConfig,
    loadRuntimeConfig,
} from "./app/core/config/runtime-config";
import {
    loadRemoteManifest,
    registerManifestRemotes,
} from "./app/core/federation/remote-manifest";

// A production host can load development widget remotes from a local dev server,
// and those remotes expect Angular's development-mode global to exist.
const globalScope = globalThis as typeof globalThis & { ngDevMode?: boolean };

async function bootstrapShowcase(): Promise<void> {
    await loadRuntimeConfig();
    if (!getRuntimeConfig().catalogueUrl) {
        try {
            const manifest = await loadRemoteManifest();
            registerManifestRemotes(manifest);
        } catch (error) {
            console.error(
                "Continuing without widget remotes because the manifest failed to load.",
                error,
            );
        }
    }
    await import("./bootstrap");
    globalScope.ngDevMode ??= false;
}

void bootstrapShowcase();
