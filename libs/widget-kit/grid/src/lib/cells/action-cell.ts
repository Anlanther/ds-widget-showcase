import { Component, computed, signal } from "@angular/core";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import type { GridCellActionSpec } from "../columns/grid-column.model";

export interface GridCellActionEvent<TData = unknown> {
    readonly actionId: string;
    readonly colId: string;
    readonly rowId: string;
    readonly value: unknown;
    readonly data: TData | undefined;
}

export interface GridActionContext<TData = unknown> {
    readonly onCellAction?: (event: GridCellActionEvent<TData>) => void;
    readonly getRowId?: (data: TData) => string;
}

@Component({
    selector: "wk-action-cell",
    template: `
        <button
            type="button"
            class="wk-action-cell__button"
            [attr.aria-label]="label()"
            (click)="activate($event)"
            (mousedown)="$event.stopPropagation()"
        >
            {{ label() }}
        </button>
    `,
    styles: `
        :host {
            display: inline-flex;
            align-items: center;
            min-width: 0;
        }

        .wk-action-cell__button {
            display: inline-flex;
            align-items: center;
            min-height: calc(var(--ds-control-height) - var(--ds-space-2));
            padding: 0 var(--ds-space-3);
            border: 1px solid var(--ds-color-primary-border);
            border-radius: var(--ds-radius-sm);
            background: var(--ds-color-primary-subtle);
            color: var(--ds-color-primary);
            font-family: var(--ds-font-family);
            font-size: var(--ds-font-size-sm);
            font-weight: var(--ds-font-weight-medium);
            cursor: pointer;
        }

        .wk-action-cell__button:hover {
            background: var(--ds-color-surface-sunken);
        }

        .wk-action-cell__button:focus-visible {
            outline: 2px solid var(--ds-color-focus-ring);
            outline-offset: 2px;
        }
    `,
})
export class WkActionCellRenderer implements ICellRendererAngularComp {
    private readonly action = signal<GridCellActionSpec | undefined>(undefined);
    private params: ICellRendererParams | undefined;

    protected readonly label = computed(
        () => this.action()?.label ?? "Open",
    );

    agInit(params: ICellRendererParams): void {
        this.params = params;
        const rendererParams = params.colDef?.cellRendererParams as
            | { readonly action?: GridCellActionSpec }
            | undefined;
        this.action.set(rendererParams?.action);
    }

    refresh(params: ICellRendererParams): boolean {
        this.agInit(params);
        return true;
    }

    protected activate(event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        const params = this.params;
        const action = this.action();
        if (!params || !action) {
            return;
        }
        const context = params.context as GridActionContext | undefined;
        const data = params.data as unknown;
        const rowId =
            context?.getRowId && data !== undefined
                ? context.getRowId(data)
                : params.node.id ?? "";
        context?.onCellAction?.({
            actionId: action.id,
            colId: params.column?.getColId() ?? params.colDef?.colId ?? "",
            rowId,
            value: params.value as unknown,
            data,
        });
    }
}
