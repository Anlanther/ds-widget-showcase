import { Component, inject, signal } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { DsButton, DsEmptyState, DsIcon } from "@design-system/ui";
import { AuthService } from "../../core/state/auth.service";

type CallbackStatus = "working" | "error";

@Component({
    selector: "app-auth-callback-page",
    imports: [DsButton, DsEmptyState, DsIcon],
    templateUrl: "./auth-callback-page.html",
    styleUrl: "./auth-callback-page.scss",
})
export class AuthCallbackPage {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    protected readonly status = signal<CallbackStatus>("working", {
        debugName: "authCallback.status",
    });
    protected readonly error = signal<string | null>(null, {
        debugName: "authCallback.error",
    });

    constructor() {
        const code = this.route.snapshot.queryParamMap.get("code");
        const state = this.route.snapshot.queryParamMap.get("state");
        void this.complete(code, state);
    }

    protected restart(): void {
        void this.router.navigateByUrl("/", { replaceUrl: true });
    }

    private async complete(
        code: string | null,
        state: string | null,
    ): Promise<void> {
        if (!code || !state) {
            this.fail(
                "The sign-in callback is missing its authorization code.",
            );
            return;
        }
        try {
            const returnUrl = await this.auth.completeAuthorization(
                code,
                state,
            );
            await this.router.navigateByUrl(returnUrl, { replaceUrl: true });
        } catch (error: unknown) {
            this.fail(
                error instanceof Error
                    ? error.message
                    : "The sign-in response could not be validated.",
            );
        }
    }

    private fail(message: string): void {
        this.error.set(message);
        this.status.set("error");
    }
}
