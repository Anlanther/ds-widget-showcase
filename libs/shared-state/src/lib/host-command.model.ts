import type { Signal } from "@angular/core";

export interface HostAppWorkspace {
    readonly id: string;
    readonly label: string;
}

export interface HostAppTarget {
    readonly appId: string;
    readonly name: string;
    readonly icon: string;
    readonly workspaces: readonly HostAppWorkspace[];
}

export type HostNotificationVariant =
    | "neutral"
    | "info"
    | "success"
    | "warning"
    | "danger";

export type HostNotificationSurface = "bell" | "snackbar" | "both";

export interface HostNotificationRequest {
    readonly title?: string;
    readonly message: string;
    readonly variant: HostNotificationVariant;
    readonly surface: HostNotificationSurface;
}

export type HostCommand =
    | {
          readonly type: "app.open";
          readonly appId: string;
          readonly workspaceId?: string;
      }
    | {
          readonly type: "navigation.setLocked";
          readonly locked: boolean;
      }
    | {
          readonly type: "notification.show";
          readonly notification: HostNotificationRequest;
      };

export type HostCommandResult =
    | { readonly ok: true }
    | { readonly ok: false; readonly reason: string };

export interface HostCommandHandler {
    readonly apps: Signal<readonly HostAppTarget[]>;
    readonly navigationLocked: Signal<boolean>;
    execute(command: HostCommand): HostCommandResult;
}
