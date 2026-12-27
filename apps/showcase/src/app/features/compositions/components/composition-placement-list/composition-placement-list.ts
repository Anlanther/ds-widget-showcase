import { Component, computed, input, output } from "@angular/core";
import {
    DsBadge,
    DsCard,
    DsCardHeaderAction,
    DsEmptyState,
    DsIconButton,
} from "@design-system/ui";
import { DsInput } from "@design-system/forms";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import { catalogueEntryLookup } from "../../models/composition-draft";
import type {
    CatalogueSearchEntry,
    CompositionPlacement,
} from "../../models/composition.model";

type PlacementField = "x" | "y" | "cols" | "rows";

@Component({
    selector: "app-composition-placement-list",
    imports: [
        DsBadge,
        DsCard,
        DsCardHeaderAction,
        DsEmptyState,
        DsGridList,
        DsGridTile,
        DsIconButton,
        DsInline,
        DsInput,
    ],
    templateUrl: "./composition-placement-list.html",
    styleUrl: "./composition-placement-list.scss",
})
export class CompositionPlacementList {
    readonly placements = input.required<readonly CompositionPlacement[]>();
    readonly catalogueEntries =
        input.required<readonly CatalogueSearchEntry[]>();

    readonly placementRemoved = output<string>();
    readonly placementsChanged = output<readonly CompositionPlacement[]>();

    private readonly entries = computed(() =>
        catalogueEntryLookup(this.catalogueEntries()),
    );

    protected widgetLabel(widgetType: string): string {
        return this.entries().get(widgetType)?.metadata.name ?? widgetType;
    }

    protected placementSubtitle(placement: CompositionPlacement): string {
        const entry = this.entries().get(placement.widgetType);
        const parts = [placement.widgetType];
        if (entry?.domainId) {
            parts.push(entry.domainId);
        }
        if (entry?.disabled) {
            parts.push("unavailable");
        }
        return parts.join(" - ");
    }

    protected placementPublishes(
        placement: CompositionPlacement,
    ): readonly string[] {
        return (
            this.entries().get(placement.widgetType)?.metadata.publishes ?? []
        );
    }

    protected placementSubscribes(
        placement: CompositionPlacement,
    ): readonly string[] {
        return (
            this.entries().get(placement.widgetType)?.metadata.subscribes ?? []
        );
    }

    protected removePlacement(placementId: string): void {
        this.placementRemoved.emit(placementId);
    }

    protected updatePlacementField(
        placementId: string,
        field: PlacementField,
        value: string,
    ): void {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed)) {
            return;
        }
        this.placementsChanged.emit(
            this.placements().map((placement) =>
                placement.placementId === placementId
                    ? { ...placement, [field]: parsed }
                    : placement,
            ),
        );
    }
}
