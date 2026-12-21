import type { WidgetInstanceInputs } from "./widget-contract";

/**
 * Non-persisted state supplied by the host for one widget instance, for example
 * mock fixture data used when no persisted snapshot exists.
 * The generic parameter keeps the state shape explicit at every call site.
 */
export interface WidgetStateSeed<TState> extends WidgetInstanceInputs {
    readonly state: TState;
}
