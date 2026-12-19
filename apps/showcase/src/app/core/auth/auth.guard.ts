import { inject } from "@angular/core";
import { Router } from "@angular/router";
import type { CanMatchFn } from "@angular/router";
import { AuthService } from "../state/auth.service";

export const authGuard: CanMatchFn = async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const session = await auth.initialize();
    if (session) {
        return true;
    }
    return auth.startAuthorization(router.url);
};
