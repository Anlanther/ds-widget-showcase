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

interface ActionRendererParams {
    readonly action?: GridCellActionSpec;
    readonly actions?: readonly GridCellActionSpec[];
}

@Component({
    selector: "wk-action-cell",
    template: `
        @for (item of actions(); track item.id) {
            <button
                type="button"
                class="wk-action-cell__button"
                [class.wk-action-cell__button--danger]="
                    item.tone === 'danger'
                "
                [attr.aria-label]="item.label"
                [attr.data-action-id]="item.id"
                (click)="activate($event, item)"
                (mousedown)="$event.stopPropagation()"
            >
                {{ item.label }}
            </button>
        }
    `,
    styles: `
        :host {
            display: inline-flex;
            flex-wrap: wrap;
            align-items: center;
            gap: var(--ds-space-1);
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

        .wk-action-cell__button--danger {
            border-color: var(--ds-color-danger);
            background: var(--ds-color-surface);
            color: var(--ds-color-danger);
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
    private readonly actionList = signal<readonly GridCellActionSpec[]>([]);
    private params: ICellRendererParams | undefined;

    protected readonly actions = computed<readonly GridCellActionSpec[]>(
        () => {
            const list = this.actionList();
            if (list.length > 0) {
                return list;
            }
            return [{ id: "", label: "Open" }];
        },
    );

    agInit(params: ICellRendererParams): void {
        this.params = params;
        const rendererParams = params.colDef?.cellRendererParams as
            | ActionRendererParams
            | undefined;
        const actions =
            rendererParams?.actions ??
            (rendererParams?.action ? [rendererParams.action] : []);
        this.actionList.set(actions);
    }

    refresh(params: ICellRendererParams): boolean {
        this.agInit(params);
        return true;
    }

    protected activate(event: MouseEvent, action: GridCellActionSpec): void {
        event.preventDefault();
        event.stopPropagation();
        const params = this.params;
        if (!params) {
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
