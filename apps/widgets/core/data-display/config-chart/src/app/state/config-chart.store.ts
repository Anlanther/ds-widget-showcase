import {
    Injectable,
    computed,
    inject,
    resource,
    signal,
    untracked,
} from "@angular/core";
import { firstValueFrom } from "rxjs";
import { CoreDemoService } from "@core-demo-service/core-demo-service";
import type { CoreDemoChartConfig } from "@core-demo-service/core-demo-service";
import { isCoreDemoConfigChartEndpointUrl } from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import { buildConfigChartOptions } from "./config-chart-options";

@Injectable()
export class ConfigChartStore {
    private readonly demoService = inject(CoreDemoService);

    private readonly endpointUrlState = signal<string | null>(null, {
        debugName: "configChartStore.endpointUrl",
    });

    private readonly configResource = resource({
        loader: () => {
            const url = untracked(() => this.endpointUrlState());
            if (!url) {
                return Promise.resolve(null);
            }
            return firstValueFrom(this.demoService.getChartConfig(url));
        },
        debugName: "configChartStore.config",
    });

    readonly endpointUrl = this.endpointUrlState.asReadonly();
    readonly config = computed<CoreDemoChartConfig | null>(
        () => {
            if (this.configResource.error()) {
                return null;
            }
            return this.configResource.value() ?? null;
        },
        { debugName: "configChartStore.config" },
    );
    readonly loading = computed(
        () =>
            this.endpointUrlState() !== null && this.configResource.isLoading(),
        { debugName: "configChartStore.loading" },
    );
    readonly error = computed(
        () => {
            const error = this.configResource.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "The chart config endpoint could not be loaded.";
        },
        { debugName: "configChartStore.error" },
    );
    readonly options = computed<WkChartOptions | null>(
        () => {
            const config = this.config();
            return config ? buildConfigChartOptions(config) : null;
        },
        { debugName: "configChartStore.options" },
    );

    loadEndpoint(url: string): boolean {
        if (!isCoreDemoConfigChartEndpointUrl(url)) {
            return false;
        }
        this.endpointUrlState.set(url.trim());
        this.configResource.reload();
        return true;
    }

    reload(): void {
        if (!this.endpointUrlState()) {
            return;
        }
        this.configResource.reload();
    }
}
