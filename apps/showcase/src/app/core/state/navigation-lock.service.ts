import { Service, inject, signal } from "@angular/core";
import { DsSnackbarService } from "@design-system/overlays";

export const NAVIGATION_LOCKED_REASON =
    "Navigation is locked by the showcase host.";

/**
 * Host-wide navigation lock controlled by host commands.
 * State is session-only and resets on logout.
 */
@Service()
export class NavigationLockService {
    private readonly snackbar = inject(DsSnackbarService);
    private readonly lockedState = signal(false, {
        debugName: "navigationLock.locked",
    });

    readonly locked = this.lockedState.asReadonly();

    setLocked(locked: boolean): void {
        this.lockedState.set(locked);
    }

    reset(): void {
        this.lockedState.set(false);
    }

    showBlockedFeedback(): void {
        this.snackbar.show(NAVIGATION_LOCKED_REASON, {
            variant: "warning",
            duration: 3000,
        });
    }
}
