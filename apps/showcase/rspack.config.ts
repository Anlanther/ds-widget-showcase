import { createConfig } from "@nx/angular-rspack";
import { createFederationOverrides } from "../../tools/module-federation/rspack";
import moduleFederationConfig from "./module-federation.config";

const localWidgetServer = process.env["SHOWCASE_LOCAL_WIDGET_SERVER"];

export default createConfig(
    {
        options: {
            root: __dirname,
            outputPath: { base: "../../dist/apps/showcase" },
            index: "./src/index.html",
            browser: "./src/main.ts",
            tsConfig: "./tsconfig.app.json",
            inlineStyleLanguage: "scss",
            assets: [
                {
                    glob: "**/*",
                    input: "./public",
                    ...(localWidgetServer
                        ? { ignore: ["**/module-federation.manifest.json"] }
                        : {}),
                },
            ],
            styles: [
                "../../libs/design-system/tokens/tokens.css",
                "./src/styles.scss",
            ],
            devServer: {
                host: "0.0.0.0",
                port: 4200,
                hmr: false,
                ...(localWidgetServer
                    ? { proxyConfig: "./proxy.local.config.cjs" }
                    : {}),
            },
        },
        rspackConfigOverrides: createFederationOverrides(
            moduleFederationConfig,
            { isHost: true },
        ),
    },
    {
        production: {
            options: {
                outputHashing: "all",
                budgets: [
                    {
                        type: "initial",
                        maximumWarning: "500kb",
                        maximumError: "1mb",
                    },
                    {
                        type: "anyComponentStyle",
                        maximumWarning: "4kb",
                        maximumError: "8kb",
                    },
                ],
            },
        },
        development: {
            options: {
                optimization: false,
                sourceMap: true,
                extractLicenses: false,
            },
        },
    },
    "NODE_ENV",
);
