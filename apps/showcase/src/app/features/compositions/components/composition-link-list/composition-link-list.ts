import { Component, input, output } from "@angular/core";
import {
    DsButton,
    DsCard,
    DsCardHeaderAction,
    DsIconButton,
} from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsStack } from "@design-system/layout";
import {
    catalogueEntryLookup,
    deriveRequiredLinks,
    mergeDerivedLinks,
} from "../../models/composition-draft";
import type {
    CatalogueSearchEntry,
    CompositionLink,
} from "../../models/composition.model";

@Component({
    selector: "app-composition-link-list",
    imports: [
        DsButton,
        DsCard,
        DsCardHeaderAction,
        DsIconButton,
        DsInput,
        DsSelect,
        DsStack,
    ],
    templateUrl: "./composition-link-list.html",
    styleUrl: "./composition-link-list.scss",
})
export class CompositionLinkList {
    readonly links = input.required<readonly CompositionLink[]>();
    readonly widgetTypes = input.required<readonly string[]>();
    readonly widgetOptions = input.required<readonly DsSelectOption[]>();
    readonly catalogueEntries =
        input.required<readonly CatalogueSearchEntry[]>();

    readonly linksChanged = output<readonly CompositionLink[]>();

    protected addDerivedLink(): void {
        const lookup = catalogueEntryLookup(this.catalogueEntries());
        this.linksChanged.emit(
            mergeDerivedLinks(
                this.links(),
                deriveRequiredLinks(this.widgetTypes(), lookup),
            ),
        );
    }

    protected updateMessage(linkIndex: number, message: string): void {
        this.linksChanged.emit(
            this.links().map((link, index) =>
                index === linkIndex ? { ...link, message } : link,
            ),
        );
    }

    protected updatePublisher(linkIndex: number, value: DsSelectValue): void {
        if (typeof value !== "string") {
            return;
        }
        this.linksChanged.emit(
            this.links().map((link, index) =>
                index === linkIndex ? { ...link, publisher: value } : link,
            ),
        );
    }

    protected updateSubscribers(linkIndex: number, value: DsSelectValue): void {
        const subscribers = Array.isArray(value)
            ? value.filter((item): item is string => typeof item === "string")
            : typeof value === "string"
              ? [value]
              : [];
        this.linksChanged.emit(
            this.links().map((link, index) =>
                index === linkIndex ? { ...link, subscribers } : link,
            ),
        );
    }

    protected removeLink(linkIndex: number): void {
        this.linksChanged.emit(
            this.links().filter((_, index) => index !== linkIndex),
        );
    }
}
