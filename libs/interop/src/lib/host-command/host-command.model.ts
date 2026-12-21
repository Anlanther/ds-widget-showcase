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

export enum HostCommandType {
    AppOpen = "app.open",
    NavigationSetLocked = "navigation.setLocked",
    NotificationShow = "notification.show",
}

export interface HostAppOpenPayload {
    readonly appId: string;
    readonly workspaceId?: string;
}

export interface HostNavigationSetLockedPayload {
    readonly locked: boolean;
}

export interface HostNotificationShowPayload {
    readonly notification: HostNotificationRequest;
}

export interface HostCommandPayloadMap {
    readonly [HostCommandType.AppOpen]: HostAppOpenPayload;
    readonly [HostCommandType.NavigationSetLocked]: HostNavigationSetLockedPayload;
    readonly [HostCommandType.NotificationShow]: HostNotificationShowPayload;
}

export type HostCommand<
    TType extends HostCommandType = HostCommandType,
> = {
    readonly [TKey in TType]: {
        readonly type: TKey;
    } & HostCommandPayloadMap[TKey];
}[TType];

export type HostCommandResult =
    | { readonly ok: true }
    | { readonly ok: false; readonly reason: string };

export interface HostCommandHandler {
    readonly apps: Signal<readonly HostAppTarget[]>;
    readonly navigationLocked: Signal<boolean>;
    execute(command: HostCommand): HostCommandResult;
}
