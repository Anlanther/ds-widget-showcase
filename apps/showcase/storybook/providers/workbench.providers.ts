import { computed, signal } from "@angular/core";
import type { Provider, Signal, Type } from "@angular/core";
import { fn } from "storybook/test";
import type { AppChannelSelection } from "@interop/interop";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../src/app/core/federation/widget-catalog";
import type {
    WidgetCatalogData,
    WidgetCatalogEntry,
} from "../../src/app/core/federation/widget-catalog.model";
import { WidgetUsageService } from "../../src/app/core/federation/widget-usage.service";
import { NavigationLockService } from "../../src/app/core/state/navigation-lock.service";
import { SharedStateService } from "@shared-state/shared-state";
import { WidgetCollapseStore } from "../../src/app/core/state/widget-collapse.store";
import { WidgetStateStore } from "../../src/app/core/state/widget-state.store";
import { AppChannelStore } from "../../src/app/features/workbench/state/app-channel/app-channel.store";
import { WidgetDialogStore } from "../../src/app/features/workbench/state/widget-dialog/widget-dialog.store";
import type { WidgetDialogInstance } from "../../src/app/features/workbench/state/widget-dialog/widget-dialog.model";
import { WidgetPlacementDragStore } from "../../src/app/features/workbench/state/widget-placement-drag/widget-placement-drag.store";
import { WorkbenchStore } from "../../src/app/features/workbench/state/workbench/workbench.store";
import { WorkspaceSelectionStore } from "../../src/app/features/workbench/state/workspace-selection/workspace-selection.store";
import { WorkspaceSidebarStore } from "../../src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store";
import type {
    WidgetLayout,
    WorkspaceWidget,
} from "../../src/app/features/workbench/models/workbench.model";
import { RemoteWidgetLoader } from "../../src/app/features/workbench/services/remote-widget-loader";
import {
    createMockWidgetCatalogData,
    createMockWorkspaceWidget,
} from "../fixtures";
import { StoryWidgetStub } from "../stubs/story-widget-stub";

export interface WidgetCatalogStubOptions {
    readonly data?: WidgetCatalogData;
    readonly loading?: boolean;
    readonly error?: Error | null;
}

export function createWidgetCatalogStub(
    options: WidgetCatalogStubOptions = {},
): WidgetCatalog {
    const data = signal<WidgetCatalogData | undefined>(
        options.data ?? createMockWidgetCatalogData(),
    ).asReadonly();
    const entries = computed(() => data()?.entries ?? []);
    const error = signal<Error | null>(options.error ?? null).asReadonly();
    return {
        data,
        entries,
        failures: computed(() => data()?.failures ?? []),
        definitions: computed(() => entries().map((entry) => entry.metadata)),
        catalogueRevision: computed(() => data()?.catalogueRevision),
        catalogueEnvironment: computed(() => data()?.environment),
        loading: signal(options.loading ?? false).asReadonly(),
        error,
        hasError: computed(() => Boolean(error())),
        entryFor: (type: string): WidgetCatalogEntry | undefined =>
            entries().find((entry) => entry.metadata.type === type),
        reload: fn().mockName("widgetCatalog.reload"),
    } as unknown as WidgetCatalog;
}

export interface WorkbenchStoreStubOptions {
    readonly widgetsByWorkspace?: Readonly<
        Record<string, readonly WorkspaceWidget[]>
    >;
    readonly loading?: boolean;
    readonly loadError?: Error | null;
    readonly saveError?: string | null;
}

export function createWorkbenchStoreStub(
    options: WorkbenchStoreStubOptions = {},
): WorkbenchStore {
    const widgetsByWorkspace = signal<
        ReadonlyMap<string, readonly WorkspaceWidget[]>
    >(
        new Map(
            Object.entries(
                options.widgetsByWorkspace ?? {
                    "workspace-typical-dashboard": [
                        createMockWorkspaceWidget(),
                    ],
                },
            ),
        ),
    );
    const selectWorkspaceWidgets = (
        workspaceId: Signal<string>,
    ): Signal<readonly WorkspaceWidget[]> =>
        computed(() => widgetsByWorkspace().get(workspaceId()) ?? []);
    const updateLayout = fn(
        (workspaceId: string, widgetId: string, layout: WidgetLayout): void => {
            widgetsByWorkspace.update((current) => {
                const widgets = current.get(workspaceId);
                if (!widgets) {
                    return current;
                }
                const next = new Map(current);
                next.set(
                    workspaceId,
                    widgets.map((widget) =>
                        widget.metadata.uuid === widgetId
                            ? { ...widget, layout }
                            : widget,
                    ),
                );
                return next;
            });
        },
    ).mockName("workbenchStore.updateLayout");
    return {
        workspaceWidgets: widgetsByWorkspace.asReadonly(),
        loading: signal(options.loading ?? false).asReadonly(),
        loadError: signal<Error | null>(options.loadError ?? null).asReadonly(),
        saveError: signal<string | null>(
            options.saveError ?? null,
        ).asReadonly(),
        selectWorkspaceWidgets,
        updateLayout,
        updateWidget: fn().mockName("workbenchStore.updateWidget"),
        removeWidget: fn().mockName("workbenchStore.removeWidget"),
        addWidget: fn(() => createMockWorkspaceWidget()).mockName(
            "workbenchStore.addWidget",
        ),
        addWidgetFromDefinition: fn(
            (
                _workspaceId: string,
                _definition: WidgetMetadata,
            ): WorkspaceWidget => createMockWorkspaceWidget(),
        ).mockName("workbenchStore.addWidgetFromDefinition"),
        removeWorkspace: fn().mockName("workbenchStore.removeWorkspace"),
    } as unknown as WorkbenchStore;
}

export function createWidgetCollapseStoreStub(): WidgetCollapseStore {
    const states = signal<ReadonlyMap<string, boolean>>(new Map());
    return {
        collapsedTypes: states.asReadonly(),
        loadError: signal<string | null>(null).asReadonly(),
        saveError: signal<string | null>(null).asReadonly(),
        loaded: signal(true).asReadonly(),
        isCollapsed: (type: string) => states().get(type) === true,
        toggle: fn((type: string) => {
            states.update((current) => {
                const next = new Map(current);
                next.set(type, !current.get(type));
                return next;
            });
        }).mockName("widgetCollapse.toggle"),
        setCollapsed: fn((type: string, collapsed: boolean) => {
            states.update((current) => {
                const next = new Map(current);
                next.set(type, collapsed);
                return next;
            });
        }).mockName("widgetCollapse.setCollapsed"),
        load: fn().mockName("widgetCollapse.load"),
        reset: fn().mockName("widgetCollapse.reset"),
    } as unknown as WidgetCollapseStore;
}

export interface WidgetDialogStoreStubOptions {
    readonly instances?: readonly WidgetDialogInstance[];
}

export function createWidgetDialogStoreStub(
    options: WidgetDialogStoreStubOptions = {},
): WidgetDialogStore {
    const instancesState = signal<readonly WidgetDialogInstance[]>(
        options.instances ?? [],
    );
    return {
        instances: instancesState.asReadonly(),
        open: fn().mockName("widgetDialogStore.open"),
        close: fn((instanceId: string) => {
            instancesState.update((items) =>
                items.filter((item) => item.id !== instanceId),
            );
        }).mockName("widgetDialogStore.close"),
        closeAll: fn(() => {
            instancesState.set([]);
        }).mockName("widgetDialogStore.closeAll"),
        finalize: fn().mockName("widgetDialogStore.finalize"),
        onResized: fn().mockName("widgetDialogStore.onResized"),
        onMaximizedChange: fn((instanceId: string, maximized: boolean) => {
            instancesState.update((items) =>
                items.map((item) =>
                    item.id === instanceId ? { ...item, maximized } : item,
                ),
            );
        }).mockName("widgetDialogStore.onMaximizedChange"),
        onWidgetAction: fn().mockName("widgetDialogStore.onWidgetAction"),
    } as unknown as WidgetDialogStore;
}

export interface AppChannelStoreStubOptions {
    readonly selection?: AppChannelSelection;
}

export function createAppChannelStoreStub(
    options: AppChannelStoreStubOptions = {},
): AppChannelStore {
    const selection = signal<AppChannelSelection>(
        options.selection ?? { kind: "private" },
    );
    return {
        loading: signal(false).asReadonly(),
        loadError: signal(null).asReadonly(),
        saveError: signal(null).asReadonly(),
        channelForApp: () => selection(),
        selectChannel: (_appId: Signal<string>): Signal<AppChannelSelection> =>
            computed(() => selection()),
        setAppChannel: fn(
            (_appId: string, next: AppChannelSelection): boolean => {
                selection.set(next);
                return true;
            },
        ).mockName("appChannelStore.setAppChannel"),
        removeApp: fn().mockName("appChannelStore.removeApp"),
    } as unknown as AppChannelStore;
}

export function createNavigationLockServiceStub(): NavigationLockService {
    const locked = signal(false).asReadonly();
    return {
        locked,
        setLocked: fn().mockName("navigationLock.setLocked"),
        reset: fn().mockName("navigationLock.reset"),
        showBlockedFeedback: fn().mockName(
            "navigationLock.showBlockedFeedback",
        ),
    } as unknown as NavigationLockService;
}

export function createWidgetStateStoreStub(): WidgetStateStore {
    return {
        loadError: signal<string | null>(null).asReadonly(),
        saveError: signal<string | null>(null).asReadonly(),
        loaded: signal(true).asReadonly(),
        load: fn().mockName("widgetStateStore.load"),
        removeWidget: fn().mockName("widgetStateStore.removeWidget"),
        removeWorkspace: fn().mockName("widgetStateStore.removeWorkspace"),
        reset: fn().mockName("widgetStateStore.reset"),
    } as unknown as WidgetStateStore;
}

export interface RemoteWidgetLoaderStubOptions {
    readonly component?: Type<unknown>;
    readonly pending?: boolean;
    readonly error?: string;
}

export function createRemoteWidgetLoaderStub(
    options: RemoteWidgetLoaderStubOptions = {},
): RemoteWidgetLoader {
    const load = fn(async (_type: string): Promise<Type<unknown>> => {
        if (options.error) {
            throw new Error(options.error);
        }
        if (options.pending) {
            return new Promise<Type<unknown>>(() => undefined);
        }
        return options.component ?? StoryWidgetStub;
    }).mockName("remoteWidgetLoader.load");
    return { load } as unknown as RemoteWidgetLoader;
}

export function createWidgetUsageServiceStub(): WidgetUsageService {
    return {
        record: fn().mockName("widgetUsage.record"),
    } as unknown as WidgetUsageService;
}

export function workbenchStoryProviders(
    options: {
        readonly catalog?: WidgetCatalogStubOptions;
        readonly workbench?: WorkbenchStoreStubOptions;
        readonly loader?: RemoteWidgetLoaderStubOptions;
    } = {},
): Provider[] {
    return [
        {
            provide: WidgetCatalog,
            useValue: createWidgetCatalogStub(options.catalog ?? {}),
        },
        {
            provide: WorkbenchStore,
            useValue: createWorkbenchStoreStub(options.workbench ?? {}),
        },
        {
            provide: WidgetPlacementDragStore,
            useValue: new WidgetPlacementDragStore(),
        },
        {
            provide: WidgetCollapseStore,
            useValue: createWidgetCollapseStoreStub(),
        },
        {
            provide: RemoteWidgetLoader,
            useValue: createRemoteWidgetLoaderStub(options.loader ?? {}),
        },
        {
            provide: WidgetUsageService,
            useValue: createWidgetUsageServiceStub(),
        },
    ];
}

export function workspacePageStoryProviders(
    options: {
        readonly catalog?: WidgetCatalogStubOptions;
        readonly workbench?: WorkbenchStoreStubOptions;
        readonly loader?: RemoteWidgetLoaderStubOptions;
        readonly channel?: AppChannelStoreStubOptions;
        readonly dialogs?: WidgetDialogStoreStubOptions;
    } = {},
): Provider[] {
    return [
        ...workbenchStoryProviders(options),
        {
            provide: AppChannelStore,
            useValue: createAppChannelStoreStub(options.channel ?? {}),
        },
        {
            provide: WidgetDialogStore,
            useValue: createWidgetDialogStoreStub(options.dialogs ?? {}),
        },
        {
            provide: WorkspaceSelectionStore,
            useValue: new WorkspaceSelectionStore(),
        },
        {
            provide: WorkspaceSidebarStore,
            useValue: new WorkspaceSidebarStore(),
        },
        {
            provide: SharedStateService,
            useValue: new SharedStateService(),
        },
        {
            provide: NavigationLockService,
            useValue: createNavigationLockServiceStub(),
        },
        {
            provide: WidgetStateStore,
            useValue: createWidgetStateStoreStub(),
        },
    ];
}
