import { Component, computed, inject, resource, signal } from "@angular/core";
import { Router } from "@angular/router";
import {
    DsBadge,
    DsBanner,
    DsButton,
    DsEmptyState,
    DsIcon,
    DsIconTile,
} from "@design-system/ui";
import { OAuthApi } from "../../core/backend/oauth-api";
import type { OAuthPersona } from "../../core/backend/oauth.model";
import { AuthService } from "../../core/state/auth.service";

@Component({
    selector: "app-authorize-page",
    imports: [DsBadge, DsBanner, DsButton, DsEmptyState, DsIcon, DsIconTile],
    templateUrl: "./authorize-page.html",
    styleUrl: "./authorize-page.scss",
})
export class AuthorizePage {
    private readonly auth = inject(AuthService);
    private readonly oauth = inject(OAuthApi);
    private readonly router = inject(Router);
    private readonly personasResource = resource({
        loader: () => this.oauth.listPersonas(),
        debugName: "authorize.personasResource",
    });

    protected readonly personas = computed(
        () => this.personasResource.value() ?? [],
        { debugName: "authorize.personas" },
    );
    protected readonly personasLoading = this.personasResource.isLoading;
    protected readonly personasError = computed(() => {
        const error = this.personasResource.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "The mock identities could not be loaded.";
    });
    protected readonly hasPendingRequest = this.auth.hasPendingAuthorization();
    protected readonly authorizingPersonaId = signal<string | null>(null, {
        debugName: "authorize.authorizingPersonaId",
    });
    protected readonly error = signal<string | null>(null, {
        debugName: "authorize.error",
    });

    protected retryPersonas(): void {
        this.personasResource.reload();
    }

    protected async continueAs(persona: OAuthPersona): Promise<void> {
        if (this.authorizingPersonaId()) {
            return;
        }
        this.authorizingPersonaId.set(persona.id);
        this.error.set(null);
        try {
            await this.auth.authorizeWithPersona(persona.id);
        } catch (error: unknown) {
            this.error.set(
                error instanceof Error
                    ? error.message
                    : "The mock sign-in could not be completed.",
            );
        } finally {
            this.authorizingPersonaId.set(null);
        }
    }

    protected restart(): void {
        void this.router.navigateByUrl("/");
    }
}
