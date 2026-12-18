import { Service } from "@angular/core";
import type { Type } from "@angular/core";
import { loadRemote } from "@module-federation/enhanced/runtime";
import { WIDGET_REMOTES } from "../constants/widget-remotes.constants";
import type { WidgetKind } from "../models/workbench.model";

@Service()
export class RemoteWidgetLoader {
    private readonly loaded = new Map<WidgetKind, Promise<Type<unknown>>>();

    load(kind: WidgetKind): Promise<Type<unknown>> {
        const cached = this.loaded.get(kind);
        if (cached) {
            return cached;
        }

        const remote = WIDGET_REMOTES[kind];
        const request = loadRemote<{ default: Type<unknown> }>(
            `${remote.container}/${remote.expose}`,
        ).then((loaded) => {
            if (!loaded?.default) {
                throw new Error(
                    `Widget remote "${remote.container}" did not expose "${remote.expose}" as a default component.`,
                );
            }
            return loaded.default;
        });
        const pending = request.catch((error: unknown) => {
            this.loaded.delete(kind);
            throw error;
        });

        this.loaded.set(kind, pending);
        return pending;
    }
}
