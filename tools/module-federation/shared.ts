import type { moduleFederationPlugin } from "@module-federation/sdk";

type SharedConfig = NonNullable<
    moduleFederationPlugin.ModuleFederationPluginOptions["shared"]
>;

const ANGULAR_VERSION = "~22.3.0";

const workspaceLibrary = {
    singleton: true,
    requiredVersion: "^0.0.0",
    version: "0.0.0",
};

export function createSharedConfig(extra: SharedConfig = {}): SharedConfig {
    return {
        "@angular/core": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        "@angular/common": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        "@angular/common/http": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        "@angular/forms": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        "@angular/router": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        "@angular/platform-browser": {
            singleton: true,
            strictVersion: true,
            requiredVersion: ANGULAR_VERSION,
        },
        rxjs: {
            singleton: true,
            strictVersion: true,
            requiredVersion: "~7.8.0",
        },
        "rxjs/operators": {
            singleton: true,
            strictVersion: true,
            requiredVersion: "~7.8.0",
        },
        tslib: {
            singleton: true,
            strictVersion: true,
            requiredVersion: "^2.3.0",
        },
        "@design-system/ui": workspaceLibrary,
        "@design-system/icons": workspaceLibrary,
        "@design-system/tokens": workspaceLibrary,
        "@design-system/forms": workspaceLibrary,
        "@design-system/layout": workspaceLibrary,
        "@design-system/navigation": workspaceLibrary,
        "@design-system/overlays": workspaceLibrary,
        "@design-system/data": workspaceLibrary,
        "@design-system/disclosure": workspaceLibrary,
        "@design-system/pickers": workspaceLibrary,
        "@design-system/pipes": workspaceLibrary,
        "@design-system/tree": workspaceLibrary,
        "@date-service/date-service": workspaceLibrary,
        "@chat-service/chat-service": workspaceLibrary,
        "@interop/interop": workspaceLibrary,
        "@shared-state/shared-state": workspaceLibrary,
        "@widget-frame/widget-frame": workspaceLibrary,
        "@widget-kit/grid": workspaceLibrary,
        "@widget-kit/chat": workspaceLibrary,
        "@widget-kit/chart": workspaceLibrary,
        "@widget-kit/saved-views": workspaceLibrary,
        "@widget-kit/wizard": workspaceLibrary,

        "ag-grid-angular": {
            singleton: true,
            requiredVersion: "36.3.0",
        },
        "ag-grid-community": {
            singleton: true,
            requiredVersion: "36.3.0",
        },
        "ag-grid-enterprise": {
            singleton: true,
            requiredVersion: "36.3.0",
        },
        highcharts: {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "highcharts/esm/highcharts": {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "highcharts/esm/modules/accessibility": {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "highcharts/esm/modules/no-data-to-display": {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "highcharts/esm/highcharts-more": {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "highcharts/esm/modules/heatmap": {
            singleton: true,
            requiredVersion: "13.1.1",
        },
        "@core-demo-service/core-demo-service": workspaceLibrary,
        "@instrument-service/instrument-service": workspaceLibrary,
        "@user-directory-service/user-directory-service": workspaceLibrary,
        ...extra,
    };
}
