import { Service, inject } from "@angular/core";
import {
    DsColorScheme,
    DsDensity,
    DsDesignSystemService,
    DsThemeId,
} from "@design-system/ui";
import {
    storeDesignSystemColorScheme,
    storeDesignSystemDensity,
    storeDesignSystemTheme,
} from "./design-system-preferences";

@Service()
export class DesignSystemPreferencesService {
    private readonly designSystem = inject(DsDesignSystemService);

    setTheme(theme: DsThemeId): void {
        this.designSystem.setTheme(theme);
        storeDesignSystemTheme(theme);
    }

    setColorScheme(colorScheme: DsColorScheme): void {
        this.designSystem.setColorScheme(colorScheme);
        storeDesignSystemColorScheme(colorScheme);
    }

    setDensity(density: DsDensity): void {
        this.designSystem.setDensity(density);
        storeDesignSystemDensity(density);
    }
}
