import { Component } from "@angular/core";
import type {
    ILoadingOverlayAngularComp,
    INoMatchingRowsOverlayAngularComp,
    INoRowsOverlayAngularComp,
} from "ag-grid-angular";
import { DsEmptyState, DsSpinner } from "@design-system/ui";

@Component({
    selector: "wk-grid-loading-overlay",
    imports: [DsSpinner],
    template: `
        <div class="wk-grid-overlay">
            <ds-spinner label="Loading grid data" />
            <span>Loading grid data</span>
        </div>
    `,
    styles: `
        :host {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
        }

        .wk-grid-overlay {
            display: inline-flex;
            align-items: center;
            gap: var(--ds-space-2);
            color: var(--ds-color-text-muted);
            font-family: var(--ds-font-family);
            font-size: var(--ds-font-size-sm);
        }
    `,
})
export class WkGridLoadingOverlay implements ILoadingOverlayAngularComp {
    agInit(): void {
        // Grid overlay params are not needed for this presentational overlay.
    }
}

@Component({
    selector: "wk-grid-no-rows-overlay",
    imports: [DsEmptyState],
    template: `
        <div class="wk-grid-overlay">
            <ds-empty-state
                icon="table"
                heading="No rows"
                description="There is no data to display."
            />
        </div>
    `,
    styles: `
        :host {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
        }

        .wk-grid-overlay {
            display: flex;
            justify-content: center;
            width: 100%;
        }
    `,
})
export class WkGridNoRowsOverlay implements INoRowsOverlayAngularComp {
    agInit(): void {
        // Presentational overlay.
    }
}

@Component({
    selector: "wk-grid-no-matching-rows-overlay",
    imports: [DsEmptyState],
    template: `
        <div class="wk-grid-overlay">
            <ds-empty-state
                icon="search"
                heading="No matching rows"
                description="Adjust or clear the current filter."
            />
        </div>
    `,
    styles: `
        :host {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
        }

        .wk-grid-overlay {
            display: flex;
            justify-content: center;
            width: 100%;
        }
    `,
})
export class WkGridNoMatchingRowsOverlay implements INoMatchingRowsOverlayAngularComp {
    agInit(): void {
        // Presentational overlay.
    }
}
