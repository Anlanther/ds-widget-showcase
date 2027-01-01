import { createConfig } from "@nx/angular-rspack";
import path from "node:path";
import { DateService } from "../../libs/date-service/src/index";
import {
    createLocalRuntimeConfigMiddleware,
    loadLocalRuntimeConfig,
} from "../../tools/local-dev/local-runtime-config";
import {
    createFederatedIndexConfig,
    createFederationOverrides,
} from "../../tools/module-federation/rspack";
import { SHOWCASE_PORT } from "../../tools/ports/lib/ports.mjs";
import moduleFederationConfig from "./module-federation.config";

const localWidgetServer = process.env["SHOWCASE_LOCAL_WIDGET_SERVER"];
const baseHref = process.env["SHOWCASE_BASE_HREF"] ?? "/";
const workspaceRoot = path.resolve(__dirname, "../..");
const isServe = Boolean(
    process.env["RSPACK_SERVE"] || process.env["WEBPACK_SERVE"],
);
const localRuntimeConfig = isServe
    ? loadLocalRuntimeConfig(workspaceRoot, {
          servedAt: DateService.nowISO(),
      })
    : null;
const federationOverrides = createFederationOverrides(moduleFederationConfig, {
    isHost: true,
});
const rspackConfigOverrides = localRuntimeConfig
    ? {
          ...federationOverrides,
          devServer: {
              setupMiddlewares: (middlewares) => {
                  middlewares.unshift({
                      name: "showcase-local-runtime-config",
                      middleware:
                          createLocalRuntimeConfigMiddleware(
                              localRuntimeConfig,
                          ),
                  });
                  return middlewares;
              },
          },
      }
    : federationOverrides;

export default createConfig(
    {
        options: {
            root: __dirname,
            outputPath: { base: "../../dist/apps/showcase" },
            baseHref,
            index: createFederatedIndexConfig(),
            browser: "./src/main.ts",
            tsConfig: "./tsconfig.app.json",
            inlineStyleLanguage: "scss",
            stylePreprocessorOptions: {
                includePaths: ["../../libs/design-system/styles/scss"],
            },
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
                port: SHOWCASE_PORT,
                hmr: false,
                proxyConfig: "./proxy.local.config.cjs",
            },
        },
        rspackConfigOverrides,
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
