import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import type { moduleFederationPlugin } from "@module-federation/sdk";
import { DefinePlugin } from "@rspack/core";
import type { Configuration, RspackPluginInstance } from "@rspack/core";
import { join, relative } from "node:path";

const workspaceRoot = join(__dirname, "../..");

const FEDERATION_RUNTIME_DATA_URL_MARKER = "!=!data:text/javascript,";

/**
 * Rspack's native Module Federation plugin embeds the absolute path of its
 * bundler runtime package in a generated data-URL module. That leaks the
 * workspace path into module IDs and chunk contents, making builds and release
 * digests depend on where the repository is checked out. Rewriting the path
 * relative to the workspace keeps widget builds reproducible across machines
 * and CI containers.
 */
function normalizeFederationRuntimeSource(
    source: string,
    root: string,
    relativeRoot: string,
): string {
    let normalized = source;
    for (const separator of ["/", "\\"]) {
        const absolutePrefix = JSON.stringify(`${root}${separator}`).slice(
            1,
            -1,
        );
        normalized = normalized
            .split(`"${absolutePrefix}`)
            .join(`"${relativeRoot}/`);
    }
    return normalized;
}

function createFederationRuntimePathNormalizer(): RspackPluginInstance {
    return {
        apply(compiler) {
            compiler.hooks.normalModuleFactory.tap(
                "FederationRuntimePathNormalizer",
                (factory) => {
                    factory.hooks.beforeResolve.tap(
                        "FederationRuntimePathNormalizer",
                        (resolveData) => {
                            const markerIndex = resolveData.request.indexOf(
                                FEDERATION_RUNTIME_DATA_URL_MARKER,
                            );
                            if (markerIndex < 0) {
                                return;
                            }
                            const prefix = resolveData.request.slice(
                                0,
                                markerIndex +
                                    FEDERATION_RUNTIME_DATA_URL_MARKER.length,
                            );
                            const source = decodeURIComponent(
                                resolveData.request.slice(prefix.length),
                            );
                            const relativeRoot = relative(
                                resolveData.context,
                                workspaceRoot,
                            )
                                .split("\\")
                                .join("/");
                            const normalized = normalizeFederationRuntimeSource(
                                source,
                                workspaceRoot,
                                relativeRoot || ".",
                            );
                            if (normalized !== source) {
                                resolveData.request = `${prefix}${encodeURIComponent(normalized)}`;
                            }
                        },
                    );
                },
            );
        },
    };
}

/**
 * With module output, the generated global styles JS entry is emitted as a
 * classic `defer` script while `styles.css` is already linked. Removing that
 * script avoids executing duplicate Module Federation runtime code and avoids
 * import.meta errors in the standalone index document.
 */
export function createFederatedIndexConfig(): {
    readonly input: string;
    readonly transformer: (html: string) => Promise<string>;
} {
    return {
        input: "./src/index.html",
        transformer: async (html: string): Promise<string> =>
            html.replace(/<script src="styles\.js" defer><\/script>/g, ""),
    };
}

export function createFederationOverrides(
    config: moduleFederationPlugin.ModuleFederationPluginOptions,
    options: { readonly isHost: boolean },
): Partial<Configuration> {
    const isServe = Boolean(
        process.env["RSPACK_SERVE"] || process.env["WEBPACK_SERVE"],
    );

    return {
        output: {
            uniqueName: config.name,
            publicPath: "auto",
            module: true,
        },
        resolve: {
            modules: ["node_modules", workspaceRoot],
        },
        ...(options.isHost ? {} : { devServer: { client: false } }),
        optimization: {
            // Rspack's deterministic and hashed module ID modes include the
            // absolute module path, so use natural IDs for path-independent
            // builds and reproducible release digests.
            moduleIds: "natural",
            runtimeChunk: options.isHost ? (isServe ? "single" : false) : false,
            splitChunks: {
                cacheGroups: {
                    default: false,
                    common: false,
                },
            },
        },
        plugins: [
            new ModuleFederationPlugin(config),
            createFederationRuntimePathNormalizer(),
            // Optional AG Grid Enterprise licence key. Never commit a key;
            // provide AG_GRID_LICENSE_KEY through the environment or CI.
            new DefinePlugin({
                "process.env.AG_GRID_LICENSE_KEY": JSON.stringify(
                    process.env["AG_GRID_LICENSE_KEY"] ?? "",
                ),
            }),
        ],
    };
}
