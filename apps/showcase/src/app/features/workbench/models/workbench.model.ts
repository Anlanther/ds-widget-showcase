import type { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";
import type { WidgetFrameConfig } from "@shared-state/shared-state";
import type { WorkspaceLayoutMode } from "../../apps/models/catalog-app.model";

export type { WorkspaceLayoutMode } from "../../apps/models/catalog-app.model";

export interface WidgetInstanceMetadata {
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

export interface WorkspaceWidget {
    readonly type: string;
    readonly metadata: WidgetInstanceMetadata;
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly frame?: WidgetFrameConfig;
    readonly layout: WidgetLayout;
}

export interface WidgetEditorValue {
    readonly type: string;
    readonly metadata: WidgetInstanceMetadata;
    readonly size: WidgetSize;
    readonly frame?: WidgetFrameConfig;
}

export interface WidgetSeedConfig {
    readonly uuid: string;
    readonly type: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly frame?: WidgetFrameConfig;
    readonly preset?: string;
}

export interface WorkspaceMetadata {
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}

export interface WorkspaceConfig extends WorkspaceMetadata {
    readonly id: string;
    readonly key: string;
    readonly layoutMode: WorkspaceLayoutMode;
    readonly widgets: readonly WidgetSeedConfig[];
    readonly widgetTypes?: readonly string[];
}

export interface TabConfig {
    readonly id: string;
    readonly label: string;
    readonly icon: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly workspaces: readonly WorkspaceConfig[];
}
