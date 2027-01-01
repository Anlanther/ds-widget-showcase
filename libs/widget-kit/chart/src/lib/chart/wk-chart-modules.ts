export type WkChartModule = "more" | "heatmap";

type WkChartModuleLoader = () => Promise<unknown>;

const WK_CHART_MODULE_LOADERS: Readonly<
    Record<WkChartModule, WkChartModuleLoader>
> = {
    more: () => import("highcharts/esm/highcharts-more"),
    heatmap: () => import("highcharts/esm/modules/heatmap"),
};

const loadedModules = new Set<WkChartModule>();
const pendingLoads = new Map<WkChartModule, Promise<unknown>>();

/**
 * Returns whether an opt-in Highcharts module has been registered.
 */
export function isWkChartModuleLoaded(module: WkChartModule): boolean {
    return loadedModules.has(module);
}

/**
 * Loads and registers opt-in Highcharts modules once per browser session.
 * Modules stay static import specifiers inside the toolkit so widget code
 * never imports Highcharts runtime modules directly.
 */
export function loadWkChartModules(
    modules: readonly WkChartModule[],
): Promise<void> {
    const loads = modules.map((module) => {
        if (loadedModules.has(module)) {
            return Promise.resolve();
        }
        const existing = pendingLoads.get(module);
        if (existing) {
            return existing.then(() => undefined);
        }
        const pending = WK_CHART_MODULE_LOADERS[module]()
            .then((loaded) => {
                loadedModules.add(module);
                pendingLoads.delete(module);
                return loaded;
            })
            .catch((error: unknown) => {
                pendingLoads.delete(module);
                throw error;
            });
        pendingLoads.set(module, pending);
        return pending.then(() => undefined);
    });
    return Promise.all(loads).then(() => undefined);
}
