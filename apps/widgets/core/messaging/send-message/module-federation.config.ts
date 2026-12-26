import type { moduleFederationPlugin } from "@module-federation/sdk";
import { createSharedConfig } from "../../../../../tools/module-federation/shared";

const moduleFederationConfig: moduleFederationPlugin.ModuleFederationPluginOptions =
    {
        name: "widgets_send_message",
        filename: "remoteEntry.js",
        library: { type: "module" },
        dts: false,
        shareStrategy: "loaded-first",
        exposes: {
            "./Widget": "./src/widget.ts",
            "./Metadata": "./src/app/constants/send-message.metadata.ts",
        },
        shared: createSharedConfig(),
    };

export default moduleFederationConfig;
