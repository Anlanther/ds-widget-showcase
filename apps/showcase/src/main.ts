import {
    loadRemoteManifest,
    registerManifestRemotes,
} from "./app/core/federation/remote-manifest";

loadRemoteManifest()
    .then((manifest) => registerManifestRemotes(manifest))
    .then(() => import("./bootstrap"))
    .catch((error) => console.error(error));
