import type { Provider } from "@angular/core";
import {
    CoreDemoService,
    type CoreDemoChartConfig,
} from "@core-demo-service/core-demo-service";
import { interopFixtureProvider } from "@interop/storybook";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import {
    CONFIG_CHART_ENDPOINT_MESSAGE,
    CONFIG_CHART_FIXTURE,
} from "./fixtures.mocks";
import { configChartConfigRequest } from "./spies.mocks";

export const CONFIG_CHART_PENDING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_CHART_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getChartConfig: (url: string) => {
                configChartConfigRequest(url);
                return NEVER;
            },
        } as unknown as CoreDemoService,
    },
];

export const CONFIG_CHART_FAILING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_CHART_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getChartConfig: (url: string) => {
                configChartConfigRequest(url);
                return throwError(
                    () => new Error("Mock chart config failed to load."),
                );
            },
        } as unknown as CoreDemoService,
    },
];

export const CONFIG_CHART_FIXTURE_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [CONFIG_CHART_ENDPOINT_MESSAGE],
    }),
    {
        provide: CoreDemoService,
        useValue: {
            getChartConfig: (url: string): Observable<CoreDemoChartConfig> => {
                configChartConfigRequest(url);
                return of(CONFIG_CHART_FIXTURE);
            },
        } as unknown as CoreDemoService,
    },
];
