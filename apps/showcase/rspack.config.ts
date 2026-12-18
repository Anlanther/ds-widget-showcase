import { createConfig } from "@nx/angular-rspack";
import { createFederationOverrides } from "../../tools/module-federation/rspack";
import moduleFederationConfig from "./module-federation.config";

export default createConfig(
    {
        options: {
            root: __dirname,
            outputPath: { base: "../../dist/apps/showcase" },
            index: "./src/index.html",
            browser: "./src/main.ts",
            tsConfig: "./tsconfig.app.json",
            inlineStyleLanguage: "scss",
            assets: [{ glob: "**/*", input: "./public" }],
            styles: [
                "../../libs/design-system/tokens/tokens.css",
                "./src/styles.scss",
            ],
            devServer: {
                port: 4200,
                hmr: false,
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
