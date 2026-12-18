import type { moduleFederationPlugin } from "@module-federation/sdk";
import { createSharedConfig } from "../../tools/module-federation/shared";

const moduleFederationConfig: moduleFederationPlugin.ModuleFederationPluginOptions =
    {
        name: "showcase",
        filename: "remoteEntry.js",
        library: { type: "module" },
        dts: false,
        remotes: {},
        shareStrategy: "loaded-first",
        exposes: {},
        shared: createSharedConfig(),
    };

export default moduleFederationConfig;
