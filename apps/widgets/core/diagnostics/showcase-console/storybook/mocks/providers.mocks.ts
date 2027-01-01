import type { Provider } from "@angular/core";
import { signal } from "@angular/core";
import {
    HostAccessAdminService,
    HostCommandService,
    type HostAppTarget,
    type HostCommand,
    type HostCommandResult,
} from "@interop/interop";
import {
    SHOWCASE_CONSOLE_FIXTURE_APPS,
    SHOWCASE_CONSOLE_FIXTURE_POLICIES,
    SHOWCASE_CONSOLE_FIXTURE_PRINCIPALS,
    SHOWCASE_CONSOLE_FIXTURE_TARGETS,
} from "./fixtures.mocks";
import {
    showcaseConsoleAccessReload,
    showcaseConsoleAccessSavePolicy,
    showcaseConsoleCommandExecute,
} from "./spies.mocks";

interface HostCommandFixtureOptions {
    readonly fail?: boolean;
}

function createHostCommandService(
    options: HostCommandFixtureOptions = {},
): HostCommandService {
    const service = new HostCommandService();
    const apps = signal<readonly HostAppTarget[]>(
        SHOWCASE_CONSOLE_FIXTURE_APPS,
    );
    const navigationLocked = signal(false);
    service.connect({
        apps,
        navigationLocked,
        execute: (command: HostCommand): HostCommandResult => {
            showcaseConsoleCommandExecute(command);
            if (options.fail) {
                return {
                    ok: false,
                    reason: "Navigation is locked by the showcase host.",
                };
            }
            if (command.type === "navigation.setLocked") {
                navigationLocked.set(command.locked);
            }
            return { ok: true };
        },
    });
    return service;
}

interface HostAccessFixtureOptions {
    readonly loading?: boolean;
    readonly error?: string | null;
}

function createHostAccessService(
    options: HostAccessFixtureOptions = {},
): HostAccessAdminService {
    const service = new HostAccessAdminService();
    service.connect({
        loaded: signal(!options.loading && !options.error),
        loading: signal(Boolean(options.loading)),
        saving: signal(false),
        error: signal(options.error ?? null),
        revision: signal(1),
        policies: signal(SHOWCASE_CONSOLE_FIXTURE_POLICIES),
        targets: signal(SHOWCASE_CONSOLE_FIXTURE_TARGETS),
        principals: signal(SHOWCASE_CONSOLE_FIXTURE_PRINCIPALS),
        savePolicy: async (policy) => {
            showcaseConsoleAccessSavePolicy(policy);
            return true;
        },
        removePolicy: async (policyId) => {
            void policyId;
            return true;
        },
        reload: async () => {
            showcaseConsoleAccessReload();
        },
    });
    return service;
}

export const SHOWCASE_CONSOLE_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: HostCommandService,
        useValue: createHostCommandService(),
    },
    {
        provide: HostAccessAdminService,
        useValue: createHostAccessService(),
    },
];

export const SHOWCASE_CONSOLE_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: HostCommandService,
        useValue: createHostCommandService(),
    },
    {
        provide: HostAccessAdminService,
        useValue: createHostAccessService({ loading: true }),
    },
];

export const SHOWCASE_CONSOLE_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: HostCommandService,
        useValue: createHostCommandService(),
    },
    {
        provide: HostAccessAdminService,
        useValue: createHostAccessService({
            error: "Access policies could not be loaded from the host.",
        }),
    },
];

export const SHOWCASE_CONSOLE_FAILING_ACTION_PROVIDERS: Provider[] = [
    {
        provide: HostCommandService,
        useValue: createHostCommandService({ fail: true }),
    },
    {
        provide: HostAccessAdminService,
        useValue: createHostAccessService(),
    },
];
