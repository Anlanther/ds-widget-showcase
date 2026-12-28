import type { WidgetMetadata } from "@shared-state/shared-state";
import type { WidgetLayout } from "../../models/workbench.model";

export interface WidgetPlacementPoint {
    readonly x: number;
    readonly y: number;
}

export interface WidgetPlacementDragSource {
    readonly appId: string;
    readonly workspaceId: string;
    readonly metadata: WidgetMetadata;
}

export interface WidgetPlacementDropBounds {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}

export type WidgetPlacementDropKind = "grid" | "stack";

export interface WidgetPlacementDropPreview {
    readonly workspaceId: string;
    readonly kind: WidgetPlacementDropKind;
    readonly layout: WidgetLayout;
    readonly bounds?: WidgetPlacementDropBounds;
}

export interface WidgetPlacementDropTarget {
    readonly workspaceId: string;
    resolveDrop(
        clientX: number,
        clientY: number,
        definition: WidgetMetadata,
    ): WidgetPlacementDropPreview | null;
}

export interface WidgetPlacementDragState extends WidgetPlacementDragSource {
    readonly pointer: WidgetPlacementPoint;
    readonly preview: WidgetPlacementDropPreview | null;
}
