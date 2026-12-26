import { createConfig } from "@nx/angular-rspack";
import {
    createFederatedIndexConfig,
    createFederationOverrides,
} from "../../../../../tools/module-federation/rspack";
import moduleFederationConfig from "./module-federation.config";

export default createConfig(
    {
        options: {
            root: __dirname,
            outputPath: {
                base: "../../../../../dist/apps/widgets/portfolio-exposure",
            },
            index: createFederatedIndexConfig(),
            browser: "./src/main.ts",
            tsConfig: "./tsconfig.app.json",
            inlineStyleLanguage: "scss",
            stylePreprocessorOptions: {
                includePaths: ["../../../../../libs/design-system/styles/scss"],
            },
            styles: [
                "../../../../../libs/design-system/tokens/tokens.css",
                "./src/styles.scss",
            ],
            devServer: {
                host: "0.0.0.0",
                port: 4211,
                hmr: false,
                headers: {
                    "Access-Control-Allow-Origin": "*",
                },
            },
        },
        rspackConfigOverrides: createFederationOverrides(
            moduleFederationConfig,
            { isHost: false },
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
