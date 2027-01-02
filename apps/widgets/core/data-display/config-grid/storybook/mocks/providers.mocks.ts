import type { Provider } from "@angular/core";
import {
    CoreDemoService,
    type CoreDemoGridConfig,
} from "@core-demo-service/core-demo-service";
import { interopFixtureProvider } from "@interop/storybook";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import {
    CONFIG_GRID_ENDPOINT_MESSAGE,
    CONFIG_GRID_FIXTURE,
} from "./fixtures.mocks";
import { configGridConfigRequest } from "./spies.mocks";

export const CONFIG_GRID_PENDING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_GRID_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getGridConfig: (url: string) => {
                configGridConfigRequest(url);
                return NEVER;
            },
        } as unknown as CoreDemoService,
    },
];

export const CONFIG_GRID_FAILING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_GRID_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getGridConfig: (url: string) => {
                configGridConfigRequest(url);
                return throwError(
                    () => new Error("Mock grid config failed to load."),
                );
            },
        } as unknown as CoreDemoService,
    },
];

export const CONFIG_GRID_FIXTURE_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_GRID_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getGridConfig: (url: string): Observable<CoreDemoGridConfig> => {
                configGridConfigRequest(url);
                return of(CONFIG_GRID_FIXTURE);
            },
        } as unknown as CoreDemoService,
    },
];
