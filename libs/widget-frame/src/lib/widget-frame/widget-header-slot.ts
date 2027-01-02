import { Service, signal } from "@angular/core";
import type { TemplateRef } from "@angular/core";

/** Placement identity used to scope a widget-provided frame header template. */
export interface WidgetHeaderSlotKey {
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetId: string;
}

export function widgetHeaderSlotKey(parts: WidgetHeaderSlotKey): string {
    return [parts.appId, parts.workspaceId, parts.widgetId]
        .map((part) => encodeURIComponent(part))
        .join(":");
}

/**
 * Shared registry of widget-provided templates rendered in the host-owned
 * widget frame header. The host and remotes share one singleton instance
 * through Module Federation.
 */
@Service()
export class WidgetHeaderSlotService {
    private readonly slots = signal<ReadonlyMap<string, TemplateRef<unknown>>>(
        new Map(),
        { debugName: "widgetHeaderSlot.slots" },
    );

    register(key: WidgetHeaderSlotKey, template: TemplateRef<unknown>): () => void {
        const slotKey = widgetHeaderSlotKey(key);
        this.slots.update((current) => {
            const next = new Map(current);
            next.set(slotKey, template);
            return next;
        });
        return () => {
            this.slots.update((current) => {
                if (current.get(slotKey) !== template) {
                    return current;
                }
                const next = new Map(current);
                next.delete(slotKey);
                return next;
            });
        };
    }

    template(key: WidgetHeaderSlotKey): TemplateRef<unknown> | undefined {
        return this.slots().get(widgetHeaderSlotKey(key));
    }
}
