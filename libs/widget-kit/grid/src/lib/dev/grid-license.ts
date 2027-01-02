import { LicenseManager } from "ag-grid-enterprise";

declare const process:
    | { readonly env?: { readonly AG_GRID_LICENSE_KEY?: string } }
    | undefined;

let initialized = false;
let licensed = false;

/**
 * Applies the build-time AG Grid Enterprise licence key when one is present.
 * Safe to call from widget modules and Storybook, where `process.env` may not
 * be defined. Without a key AG Grid Enterprise runs in unlicensed mode.
 */
export function initializeGridEnterpriseLicense(): boolean {
    if (initialized) {
        return licensed;
    }
    initialized = true;
    let key: string | undefined;
    if (typeof process !== "undefined" && process.env) {
        key = process.env.AG_GRID_LICENSE_KEY;
    }
    if (!key) {
        return false;
    }
    LicenseManager.setLicenseKey(key);
    licensed = true;
    return true;
}
