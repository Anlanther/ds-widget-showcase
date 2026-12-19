import { HttpClient } from "@angular/common/http";
import { Service, inject, signal } from "@angular/core";
import {
    DsColorScheme,
    DsDensity,
    DsDesignSystemService,
    DsThemeId,
} from "@design-system/ui";
import { firstValueFrom } from "rxjs";
import {
    parseDesignSystemPreferences,
    type DesignSystemPreferences,
} from "./design-system-preferences";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Design system preferences could not be saved.";
}

@Service()
export class DesignSystemPreferencesService {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly http = inject(HttpClient);
    private readonly errorState = signal<string | null>(null, {
        debugName: "preferences.error",
    });
    private loadPromise: Promise<void> | null = null;
    private saveChain: Promise<void> = Promise.resolve();

    readonly error = this.errorState.asReadonly();

    load(): Promise<void> {
        if (this.loadPromise) {
            return this.loadPromise;
        }
        this.loadPromise = this.fetchPreferences().finally(() => {
            this.loadPromise = null;
        });
        return this.loadPromise;
    }

    reset(): void {
        this.designSystem.reset();
    }

    setTheme(theme: DsThemeId): void {
        this.designSystem.setTheme(theme);
        this.save();
    }

    setColorScheme(colorScheme: DsColorScheme): void {
        this.designSystem.setColorScheme(colorScheme);
        this.save();
    }

    setDensity(density: DsDensity): void {
        this.designSystem.setDensity(density);
        this.save();
    }

    private async fetchPreferences(): Promise<void> {
        try {
            const payload = await firstValueFrom(
                this.http.get<unknown>("/api/me/preferences"),
            );
            this.apply(parseDesignSystemPreferences(payload));
            this.errorState.set(null);
        } catch (error: unknown) {
            this.errorState.set(toErrorMessage(error));
        }
    }

    private apply(preferences: DesignSystemPreferences): void {
        this.designSystem.reset();
        if (preferences.theme) {
            this.designSystem.setTheme(preferences.theme);
        }
        if (preferences.colorScheme) {
            this.designSystem.setColorScheme(preferences.colorScheme);
        }
        if (preferences.density) {
            this.designSystem.setDensity(preferences.density);
        }
    }

    private save(): void {
        const preferences: DesignSystemPreferences = {
            theme: this.designSystem.theme(),
            colorScheme: this.designSystem.colorScheme(),
            density: this.designSystem.density(),
        };
        this.saveChain = this.saveChain
            .catch(() => undefined)
            .then(async () => {
                try {
                    await firstValueFrom(
                        this.http.put<unknown>(
                            "/api/me/preferences",
                            preferences,
                        ),
                    );
                    this.errorState.set(null);
                } catch (error: unknown) {
                    this.errorState.set(toErrorMessage(error));
                }
            });
    }
}
