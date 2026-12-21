import { Service, computed, signal } from "@angular/core";
import type {
    HostAppTarget,
    HostCommand,
    HostCommandHandler,
    HostCommandResult,
} from "./host-command.model";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "The host command could not be completed.";
}

/**
 * Shared host capability bridge.
 * The showcase host registers a handler and widgets execute typed host commands
 * without importing host code. When no host is connected, commands fail safely.
 */
@Service()
export class HostCommandService {
    private readonly handlerState = signal<HostCommandHandler | null>(null, {
        debugName: "hostCommand.handler",
    });

    readonly connected = computed(() => this.handlerState() !== null, {
        debugName: "hostCommand.connected",
    });
    readonly apps = computed<readonly HostAppTarget[]>(
        () => this.handlerState()?.apps() ?? [],
        { debugName: "hostCommand.apps" },
    );
    readonly navigationLocked = computed(
        () => this.handlerState()?.navigationLocked() ?? false,
        { debugName: "hostCommand.navigationLocked" },
    );

    /**
     * Registers the host handler. Calling the returned function disconnects only
     * when this handler is still the active one.
     */
    connect(handler: HostCommandHandler): () => void {
        this.handlerState.set(handler);
        return () => {
            if (this.handlerState() === handler) {
                this.handlerState.set(null);
            }
        };
    }

    execute(command: HostCommand): HostCommandResult {
        const handler = this.handlerState();
        if (!handler) {
            return {
                ok: false,
                reason: "The showcase host is not connected.",
            };
        }
        try {
            return handler.execute(command);
        } catch (error: unknown) {
            return { ok: false, reason: toErrorMessage(error) };
        }
    }
}
