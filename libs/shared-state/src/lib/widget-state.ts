import type { WidgetInstanceInputs } from "./widget-contract";

/**
 * State supplied by the host for one widget instance.
 * The generic parameter keeps the state shape explicit at every call site.
 */
export interface WidgetStateSnapshot<TState> extends WidgetInstanceInputs {
    readonly state: TState;
}
