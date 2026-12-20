import { isDevMode } from "@angular/core";
import { enableDevValidations } from "ag-grid-community";

/**
 * Enables AG Grid development diagnostics once per widget entry in dev builds.
 * Feature modules remain per-grid; this only enables validation reporting.
 */
export function enableGridDevValidations(): void {
    if (isDevMode()) {
        enableDevValidations();
    }
}
