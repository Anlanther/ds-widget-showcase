import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type { WidgetKind } from "../../../../../../../libs/shared-state/src";

export type { WidgetKind } from "../../../../../../../libs/shared-state/src";

export interface WidgetConfig {
    readonly id: string;
    readonly kind: WidgetKind;
    readonly title: string;
    readonly subtitle?: string;
    readonly icon: string;
    readonly iconTone?: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly preset?: string;
}

export interface WorkspaceConfig {
    readonly id: string;
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly widgets: readonly WidgetConfig[];
}

export interface TabConfig {
    readonly id: string;
    readonly label: string;
    readonly icon: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly workspaces: readonly WorkspaceConfig[];
}

export interface WidgetRemoteConfig {
    readonly container: string;
    readonly expose: string;
}
