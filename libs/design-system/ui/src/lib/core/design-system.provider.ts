import {
    EnvironmentProviders,
    inject,
    makeEnvironmentProviders,
    provideEnvironmentInitializer,
} from "@angular/core";
import { DsDesignSystemService } from "./design-system.service";
import { DsDesignSystemConfig } from "./design-system.config";

/**
 * Registers the design system for the application.
 * Pass token overrides, custom density scales, icons, and the initial density.
 */
export function provideDesignSystem(
    config: DsDesignSystemConfig = {},
): EnvironmentProviders {
    return makeEnvironmentProviders([
        provideEnvironmentInitializer(() => {
            inject(DsDesignSystemService).configure(config);
        }),
    ]);
}
