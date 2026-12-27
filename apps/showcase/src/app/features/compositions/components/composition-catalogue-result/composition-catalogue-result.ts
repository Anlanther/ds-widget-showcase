import { Component, input, output } from "@angular/core";
import { DsBadge, DsButton, DsCard, DsCardFooter } from "@design-system/ui";
import { DsInline } from "@design-system/layout";
import type { CatalogueSearchEntry } from "../../models/composition.model";

@Component({
    selector: "app-composition-catalogue-result",
    imports: [DsBadge, DsButton, DsCard, DsCardFooter, DsInline],
    templateUrl: "./composition-catalogue-result.html",
    styleUrl: "./composition-catalogue-result.scss",
})
export class CompositionCatalogueResult {
    readonly entry = input.required<CatalogueSearchEntry>();
    readonly placed = input(false);
    readonly canAdd = input(false);

    readonly addRequested = output<CatalogueSearchEntry>();
}
