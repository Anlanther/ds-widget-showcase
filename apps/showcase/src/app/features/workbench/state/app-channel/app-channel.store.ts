import {
    DestroyRef,
    Injectable,
    computed,
    effect,
    inject,
    resource,
    signal,
    untracked,
} from "@angular/core";
import type { Signal } from "@angular/core";
import { InteropService, PRIVATE_APP_CHANNEL } from "@interop/interop";
import type { AppChannelSelection } from "@interop/interop";
import { AccessService } from "../../../../core/state/access.service";
import { AppChannelPersistence } from "./app-channel.persistence";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "App channel could not be saved.";
}

/**
 * Route-scoped persisted app channel selections.
 * Loads per-user selections, overlays local edits, saves them to the backend,
 * and keeps the shared runtime routing service in sync.
 */
@Injectable()
export class AppChannelStore {
    private readonly persistence = inject(AppChannelPersistence);
    private readonly channelService = inject(InteropService);
    private readonly access = inject(AccessService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly persisted = resource({
        loader: () => this.persistence.load(),
        debugName: "appChannel.persisted",
    });
    private readonly edited = signal<ReadonlyMap<string, AppChannelSelection>>(
        new Map(),
        { debugName: "appChannel.edited" },
    );
    private readonly removedApps = signal<ReadonlySet<string>>(new Set(), {
        debugName: "appChannel.removedApps",
    });
    private readonly saveErrorState = signal<string | null>(null, {
        debugName: "appChannel.saveError",
    });
    private readonly channels = computed(
        () => {
            const removed = this.removedApps();
            const merged = new Map<string, AppChannelSelection>();
            for (const [appId, selection] of this.persisted.value() ?? []) {
                if (!removed.has(appId)) {
                    merged.set(appId, selection);
                }
            }
            for (const [appId, selection] of this.edited()) {
                if (!removed.has(appId)) {
                    merged.set(appId, selection);
                }
            }
            return merged;
        },
        { debugName: "appChannel.channels" },
    );
    private saveChain: Promise<void> = Promise.resolve();

    readonly loading = this.persisted.isLoading;
    readonly loadError = this.persisted.error;
    readonly saveError = this.saveErrorState.asReadonly();

    constructor() {
        effect(
            () => {
                const channels = this.channels();
                untracked(() =>
                    this.channelService.replaceAppChannels(channels),
                );
            },
            { debugName: "appChannel.syncRuntime" },
        );
        this.destroyRef.onDestroy(() => {
            this.channelService.resetAppChannels();
        });
    }

    channelForApp(appId: string): AppChannelSelection {
        return this.channels().get(appId) ?? PRIVATE_APP_CHANNEL;
    }

    selectChannel(appId: Signal<string>): Signal<AppChannelSelection> {
        return computed(() => this.channelForApp(appId()), {
            debugName: "appChannel.selectedChannel",
        });
    }

    removeApp(appId: string): void {
        let changed = false;
        this.edited.update((current) => {
            if (!current.has(appId)) {
                return current;
            }
            changed = true;
            const next = new Map(current);
            next.delete(appId);
            return next;
        });
        this.removedApps.update((current) => {
            if (current.has(appId)) {
                return current;
            }
            changed = true;
            const next = new Set(current);
            next.add(appId);
            return next;
        });
        if (changed) {
            this.persist(this.channels());
        }
    }

    setAppChannel(appId: string, selection: AppChannelSelection): boolean {
        if (!this.access.canSwitchAppChannel()) {
            return false;
        }
        this.edited.update((current) => {
            const next = new Map(current);
            next.set(appId, selection);
            return next;
        });
        this.channelService.setAppChannel(appId, selection);
        this.persist(this.channels());
        return true;
    }

    private persist(channels: ReadonlyMap<string, AppChannelSelection>): void {
        this.saveChain = this.saveChain
            .catch(() => undefined)
            .then(async () => {
                try {
                    await this.persistence.save(channels);
                    this.saveErrorState.set(null);
                } catch (error: unknown) {
                    this.saveErrorState.set(toErrorMessage(error));
                }
            });
    }
}
