import { Service, inject } from "@angular/core";
import type { Type } from "@angular/core";
import { loadRemote } from "@module-federation/enhanced/runtime";
import { WIDGET_COMPONENT_EXPOSE } from "../../../core/federation/widget-remote.constants";
import { WidgetCatalog } from "../../../core/federation/widget-catalog";

@Service()
export class RemoteWidgetLoader {
    private readonly catalog = inject(WidgetCatalog);
    private readonly loaded = new Map<string, Promise<Type<unknown>>>();

    load(type: string): Promise<Type<unknown>> {
        const cached = this.loaded.get(type);
        if (cached) {
            return cached;
        }

        const entry = this.catalog.entryFor(type);
        if (!entry) {
            return Promise.reject(
                new Error(
                    `No widget metadata is registered for type "${type}".`,
                ),
            );
        }

        const request = loadRemote<{ default: Type<unknown> }>(
            `${entry.container}/${WIDGET_COMPONENT_EXPOSE}`,
        ).then((loaded) => {
            if (!loaded?.default) {
                throw new Error(
                    `Widget remote "${entry.container}" did not expose "${WIDGET_COMPONENT_EXPOSE}" as a default component.`,
                );
            }
            return loaded.default;
        });
        const pending = request.catch((error: unknown) => {
            this.loaded.delete(type);
            throw error;
        });

        this.loaded.set(type, pending);
        return pending;
    }
}
