import { Injectable, computed, signal } from "@angular/core";
import type { WidgetMetadata } from "@shared-state/shared-state";
import type {
    WidgetPlacementDragSource,
    WidgetPlacementDragState,
    WidgetPlacementDropPreview,
    WidgetPlacementDropTarget,
    WidgetPlacementPoint,
} from "./widget-placement-drag.model";

@Injectable()
export class WidgetPlacementDragStore {
    private readonly targets = new Set<WidgetPlacementDropTarget>();
    private readonly state = signal<WidgetPlacementDragState | null>(null, {
        debugName: "widgetPlacementDrag.state",
    });

    readonly active = this.state.asReadonly();
    readonly dragging = computed(() => this.state() !== null, {
        debugName: "widgetPlacementDrag.dragging",
    });
    readonly preview = computed(() => this.state()?.preview ?? null, {
        debugName: "widgetPlacementDrag.preview",
    });

    registerTarget(target: WidgetPlacementDropTarget): () => void {
        this.targets.add(target);
        return () => {
            this.targets.delete(target);
            const current = this.state();
            if (current?.preview?.workspaceId === target.workspaceId) {
                this.state.set({ ...current, preview: null });
            }
        };
    }

    start(
        source: WidgetPlacementDragSource,
        point: WidgetPlacementPoint,
    ): void {
        this.state.set({ ...source, pointer: point, preview: null });
    }

    move(point: WidgetPlacementPoint): void {
        const current = this.state();
        if (!current) {
            return;
        }
        const preview = this.resolvePreview(
            current.workspaceId,
            current.metadata,
            point,
        );
        this.state.set({ ...current, pointer: point, preview });
    }

    finish(): WidgetPlacementDropPreview | null {
        const preview = this.state()?.preview ?? null;
        this.state.set(null);
        return preview;
    }

    cancel(): void {
        this.state.set(null);
    }

    private resolvePreview(
        workspaceId: string,
        definition: WidgetMetadata,
        point: WidgetPlacementPoint,
    ): WidgetPlacementDropPreview | null {
        for (const target of this.targets) {
            if (target.workspaceId !== workspaceId) {
                continue;
            }
            const preview = target.resolveDrop(
                point.x,
                point.y,
                definition,
            );
            if (preview) {
                return preview;
            }
        }
        return null;
    }
}
