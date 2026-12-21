import { computed } from "@angular/core";
import type { Signal } from "@angular/core";
import type { WidgetHostInputs } from "./widget-contract";

/**
 * Reactive widget identity derived from the single host input object.
 */
export interface WidgetHostIdentity {
    readonly appId: Signal<string>;
    readonly workspaceId: Signal<string>;
    readonly widgetId: Signal<string>;
}

/**
 * Derives the identity signals widgets use for shared state and interop from
 * their `host` input.
 */
export function widgetHostIdentity(
    host: Signal<WidgetHostInputs>,
): WidgetHostIdentity {
    return {
        appId: computed(() => host().appId, {
            debugName: "widgetHostIdentity.appId",
        }),
        workspaceId: computed(() => host().workspaceId, {
            debugName: "widgetHostIdentity.workspaceId",
        }),
        widgetId: computed(() => host().widgetId, {
            debugName: "widgetHostIdentity.widgetId",
        }),
    };
}
