import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

export type WidgetKind =
    | "metrics"
    | "team"
    | "goals"
    | "settings"
    | "activity"
    | "showcase"
    | "tokens"
    | "surfaces"
    | "controls";

export interface WidgetMetadata {
    readonly uuid: string;
    readonly name: string;
    readonly description: string;
    readonly tags: readonly string[];
}

export interface WidgetLayout {
    readonly x: number;
    readonly y: number;
    readonly cols: number;
    readonly rows: number;
}

export interface WidgetSize {
    readonly cols: number;
    readonly rows: number;
}

export interface WidgetConfig {
    readonly kind: WidgetKind;
    readonly metadata: WidgetMetadata;
    readonly icon: string;
    readonly iconTone?: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly preset?: string;
}

export interface WorkspaceWidget extends WidgetConfig {
    readonly layout: WidgetLayout;
}

export interface WidgetMetadataDraft {
    readonly name: string;
    readonly description: string;
    readonly tags: readonly string[];
}

export interface WidgetEditorValue {
    readonly kind: WidgetKind;
    readonly metadata: WidgetMetadata;
    readonly size: WidgetSize;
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
