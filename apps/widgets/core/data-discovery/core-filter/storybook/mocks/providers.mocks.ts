import type { Provider } from "@angular/core";
import { signal } from "@angular/core";
import {
    CoreDemoService,
    createMockCountryOptions,
    createMockIndustryOptions,
    type FilterOption,
    type FilterOptionQueryOptions,
} from "@core-demo-service/core-demo-service";
import { InteropService } from "@interop/interop";
import {
    SharedStateService,
    WidgetStateService,
    widgetStateKey,
    type WidgetStateSeed,
    type WidgetStateSnapshot,
} from "@shared-state/shared-state";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import CORE_FILTER_METADATA from "../../src/app/constants/core-filter.metadata";
import { CORE_FILTER_LAYOUT_STATE_KEY } from "../../src/app/constants/core-filter-layout.constants";
import { CORE_FILTER_SNAPSHOTS_STATE_KEY } from "../../src/app/constants/core-filter-snapshots.constants";
import type { CoreFilterLayoutState } from "../../src/app/models/core-filter-layout.model";
import type { CoreFilterSnapshotsState } from "../../src/app/models/core-filter-snapshot.model";
import type { CoreFilterWidgetState } from "../../src/app/models/core-filter-widget.model";
import {
    CORE_FILTER_DIRTY_FIXTURE_SNAPSHOTS,
    CORE_FILTER_FIXTURE_SNAPSHOTS,
    CORE_FILTER_FIXTURE_STATE,
    CORE_FILTER_HORIZONTAL_LAYOUT_STATE,
    CORE_FILTER_OPTION_LOADING_STATE,
} from "./fixtures.mocks";
import {
    coreFilterCountryOptionsRequest,
    coreFilterIndustryOptionsRequest,
    coreFilterInteropPublish,
} from "./spies.mocks";

interface CoreFilterDemoServiceLoaders {
    readonly listCountries: (
        options: FilterOptionQueryOptions,
    ) => Observable<readonly FilterOption[]>;
    readonly listIndustries: (
        options: FilterOptionQueryOptions,
    ) => Observable<readonly FilterOption[]>;
}

const FIXTURE_LOADERS: CoreFilterDemoServiceLoaders = {
    listCountries: () => of(createMockCountryOptions()),
    listIndustries: () => of(createMockIndustryOptions()),
};

const PENDING_LOADERS: CoreFilterDemoServiceLoaders = {
    listCountries: () => NEVER,
    listIndustries: () => NEVER,
};

const PARTIAL_LOADERS: CoreFilterDemoServiceLoaders = {
    listCountries: () => of(createMockCountryOptions()),
    listIndustries: () => NEVER,
};

const FAILING_LOADERS: CoreFilterDemoServiceLoaders = {
    listCountries: () =>
        throwError(
            () =>
                new Error(
                    "Core demo service rejected the filter options query.",
                ),
        ),
    listIndustries: () =>
        throwError(
            () =>
                new Error(
                    "Core demo service rejected the filter options query.",
                ),
        ),
};

function createCoreFilterDemoServiceStub(
    loaders: CoreFilterDemoServiceLoaders,
): CoreDemoService {
    const stub = {
        listCountries: (options: FilterOptionQueryOptions = {}) => {
            coreFilterCountryOptionsRequest(options);
            return loaders.listCountries(options);
        },
        listIndustries: (options: FilterOptionQueryOptions = {}) => {
            coreFilterIndustryOptionsRequest(options);
            return loaders.listIndustries(options);
        },
    };
    return stub as unknown as CoreDemoService;
}

function coreFilterCoreDemoProvider(
    loaders: CoreFilterDemoServiceLoaders,
): Provider {
    return {
        provide: CoreDemoService,
        useValue: createCoreFilterDemoServiceStub(loaders),
    };
}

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

function createSpiedInteropService(): InteropService {
    const service = new InteropService();
    const originalPublish = service.publish.bind(service);
    service.publish = (sender, message) => {
        coreFilterInteropPublish(sender, message);
        originalPublish(sender, message);
    };
    return service;
}

function createSeededWidgetStateService(
    snapshots: CoreFilterSnapshotsState,
    layout?: CoreFilterLayoutState,
): WidgetStateService {
    const service = new WidgetStateService();
    const states = new Map<string, WidgetStateSnapshot>([
        [
            widgetStateKey({
                appId: "storybook",
                workspaceId: "storybook",
                widgetId: `${CORE_FILTER_METADATA.type}-story`,
                key: CORE_FILTER_SNAPSHOTS_STATE_KEY,
            }),
            { schemaVersion: 1, state: snapshots },
        ],
    ]);
    if (layout) {
        states.set(
            widgetStateKey({
                appId: "storybook",
                workspaceId: "storybook",
                widgetId: `${CORE_FILTER_METADATA.type}-story`,
                key: CORE_FILTER_LAYOUT_STATE_KEY,
            }),
            { schemaVersion: 1, state: layout },
        );
    }
    service.replace(states);
    return service;
}

function createFixtureProviders(
    snapshots: CoreFilterSnapshotsState,
    layout?: CoreFilterLayoutState,
): Provider[] {
    return [
        {
            provide: SharedStateService,
            useValue: createSeededSharedStateService(CORE_FILTER_FIXTURE_STATE),
        },
        {
            provide: WidgetStateService,
            useValue: createSeededWidgetStateService(snapshots, layout),
        },
        {
            provide: InteropService,
            useValue: createSpiedInteropService(),
        },
        coreFilterCoreDemoProvider(FIXTURE_LOADERS),
    ];
}

function createLoadStateProviders(
    state: CoreFilterWidgetState,
    loaders: CoreFilterDemoServiceLoaders,
): Provider[] {
    return [
        {
            provide: SharedStateService,
            useValue: createSeededSharedStateService(state),
        },
        {
            provide: WidgetStateService,
            useValue: createSeededWidgetStateService({
                snapshots: [],
                activeSnapshotId: null,
            }),
        },
        {
            provide: InteropService,
            useValue: createSpiedInteropService(),
        },
        coreFilterCoreDemoProvider(loaders),
    ];
}

export const CORE_FILTER_FIXTURE_PROVIDERS: Provider[] = createFixtureProviders(
    CORE_FILTER_FIXTURE_SNAPSHOTS,
);

export const CORE_FILTER_DIRTY_SNAPSHOT_PROVIDERS: Provider[] =
    createFixtureProviders(CORE_FILTER_DIRTY_FIXTURE_SNAPSHOTS);

export const CORE_FILTER_HORIZONTAL_PROVIDERS: Provider[] =
    createFixtureProviders(
        CORE_FILTER_FIXTURE_SNAPSHOTS,
        CORE_FILTER_HORIZONTAL_LAYOUT_STATE,
    );

export const CORE_FILTER_HORIZONTAL_EMPTY_PROVIDERS: Provider[] = [
    {
        provide: SharedStateService,
        useValue: new SharedStateService(),
    },
    {
        provide: WidgetStateService,
        useValue: createSeededWidgetStateService(
            { snapshots: [], activeSnapshotId: null },
            CORE_FILTER_HORIZONTAL_LAYOUT_STATE,
        ),
    },
    {
        provide: InteropService,
        useValue: createSpiedInteropService(),
    },
    coreFilterCoreDemoProvider(FIXTURE_LOADERS),
];

export const CORE_FILTER_PENDING_CONTENT_PROVIDERS: Provider[] =
    createLoadStateProviders(CORE_FILTER_OPTION_LOADING_STATE, PENDING_LOADERS);

export const CORE_FILTER_PARTIAL_CONTENT_PROVIDERS: Provider[] =
    createLoadStateProviders(CORE_FILTER_OPTION_LOADING_STATE, PARTIAL_LOADERS);

export const CORE_FILTER_FAILING_CONTENT_PROVIDERS: Provider[] =
    createLoadStateProviders(CORE_FILTER_OPTION_LOADING_STATE, FAILING_LOADERS);
