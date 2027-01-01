import type { Provider } from "@angular/core";
import { signal } from "@angular/core";
import { InteropService } from "@interop/interop";
import {
    SharedStateService,
    type WidgetStateSeed,
} from "@shared-state/shared-state";
import CORE_FILTER_METADATA from "../../src/app/constants/core-filter.metadata";
import type { CoreFilterWidgetState } from "../../src/app/models/core-filter-widget.model";
import { CORE_FILTER_FIXTURE_STATE } from "./fixtures.mocks";
import { coreFilterInteropPublish } from "./spies.mocks";

function createSeededSharedStateService(
    state: CoreFilterWidgetState | undefined,
): SharedStateService {
    const service = new SharedStateService();
    if (state) {
        const seed: WidgetStateSeed<CoreFilterWidgetState> = {
            widgetId: `${CORE_FILTER_METADATA.type}-story`,
            workspaceId: "storybook",
            state,
        };
        service.seedWidgetStates([seed]);
    }
    return service;
}

function createPendingSharedStateService(): SharedStateService {
    const stub = {
        selectWidgetState: <TState>() => signal<TState | undefined>(undefined),
    };
    return stub as unknown as SharedStateService;
}

function createFailingSharedStateService(): SharedStateService {
    const stub = {
        selectWidgetState: <TState>() => signal<TState | undefined>(undefined),
        readWidgetState: () => {
            throw new Error("Core filter seed state could not be loaded.");
        },
    };
    return stub as unknown as SharedStateService;
}

function createSpiedInteropService(): InteropService {
    const service = new InteropService();
    const originalPublish = service.publish.bind(service);
    service.publish = (sender, message) => {
        coreFilterInteropPublish(sender, message);
        originalPublish(sender, message);
    };
    return service;
}

export const CORE_FILTER_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: SharedStateService,
        useValue: createSeededSharedStateService(CORE_FILTER_FIXTURE_STATE),
    },
    {
        provide: InteropService,
        useValue: createSpiedInteropService(),
    },
];

export const CORE_FILTER_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: SharedStateService,
        useValue: createPendingSharedStateService(),
    },
];

export const CORE_FILTER_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: SharedStateService,
        useValue: createFailingSharedStateService(),
    },
];
