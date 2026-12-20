import { Component, computed, signal } from "@angular/core";
import type {
    ICellRendererAngularComp,
} from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import { DsBadge } from "@design-system/ui";
import type { DsBadgeVariant } from "@design-system/ui";
import type { GridColumnOption } from "../columns/grid-column.model";

function optionsFromParams(
    params: ICellRendererParams,
): readonly GridColumnOption[] {
    const rendererParams = params.colDef?.cellRendererParams as
        | { readonly options?: readonly GridColumnOption[] }
        | undefined;
    return rendererParams?.options ?? [];
}

@Component({
    selector: "wk-status-cell",
    imports: [DsBadge],
    template: `<ds-badge size="sm" [variant]="tone()">{{ label() }}</ds-badge>`,
    styles: `
        :host {
            display: inline-flex;
            align-items: center;
            min-width: 0;
        }
    `,
})
export class WkStatusCellRenderer implements ICellRendererAngularComp {
    private readonly value = signal<unknown>(null);
    private readonly options = signal<readonly GridColumnOption[]>([]);

    protected readonly selectedOption = computed(() =>
        this.options().find((option) => option.value === this.value()),
    );
    protected readonly label = computed(() => {
        const option = this.selectedOption();
        if (option) {
            return option.label;
        }
        const value = this.value();
        return value === null || value === undefined ? "" : String(value);
    });
    protected readonly tone = computed<DsBadgeVariant>(
        () => this.selectedOption()?.tone ?? "neutral",
    );

    agInit(params: ICellRendererParams): void {
        this.update(params);
    }

    refresh(params: ICellRendererParams): boolean {
        this.update(params);
        return true;
    }

    private update(params: ICellRendererParams): void {
        this.value.set(params.value as unknown);
        this.options.set(optionsFromParams(params));
    }
}

@Component({
    selector: "wk-boolean-cell",
    imports: [DsBadge],
    template: `<ds-badge size="sm" [variant]="variant()">{{ label() }}</ds-badge>`,
    styles: `
        :host {
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
    `,
})
export class WkBooleanCellRenderer implements ICellRendererAngularComp {
    private readonly value = signal<unknown>(null);

    protected readonly isTrue = computed(
        () => this.value() === true || this.value() === "true",
    );
    protected readonly label = computed(() =>
        this.isTrue() ? "Yes" : "No",
    );
    protected readonly variant = computed<DsBadgeVariant>(() =>
        this.isTrue() ? "success" : "neutral",
    );

    agInit(params: ICellRendererParams): void {
        this.value.set(params.value as unknown);
    }

    refresh(params: ICellRendererParams): boolean {
        this.value.set(params.value as unknown);
        return true;
    }
}
