import { Component, computed, inject, input, output } from "@angular/core";
import {
    DsBadge,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsIcon,
    DsIconButton,
} from "@design-system/ui";
import { DsInline } from "@design-system/layout";
import { DsTooltip } from "@design-system/overlays";
import type { AppCardItem } from "../../models/app-card.model";
import { AppCategoriesStore } from "../../state/app-categories/app-categories.store";

@Component({
    selector: "app-app-card",
    imports: [
        DsBadge,
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsIcon,
        DsIconButton,
        DsInline,
        DsTooltip,
    ],
    templateUrl: "./app-card.html",
    styleUrl: "./app-card.scss",
})
export class AppCard {
    private readonly appCategories = inject(AppCategoriesStore);

    readonly app = input.required<AppCardItem>();
    readonly favourite = input<boolean>(false);
    readonly editable = input<boolean>(false);
    readonly removable = input<boolean>(false);
    readonly accessEditable = input<boolean>(false);

    readonly open = output<void>();
    readonly favouriteToggle = output<void>();
    readonly editRequested = output<void>();
    readonly removeRequested = output<void>();
    readonly accessRequested = output<void>();

    protected readonly accentTone = computed(
        () => this.appCategories.resolveAccentTone(this.app().category),
        { debugName: "appCard.accentTone" },
    );
    protected readonly openLabel = computed(
        () =>
            this.app().locked
                ? `${this.app().name} is locked`
                : this.app().readOnly
                  ? `Open ${this.app().name} in read-only mode`
                  : `Open ${this.app().name}`,
        { debugName: "appCard.openLabel" },
    );
    protected readonly favouriteLabel = computed(
        () =>
            `${this.favourite() ? "Remove" : "Add"} ${this.app().name} ${
                this.favourite() ? "from" : "to"
            } favourites`,
        { debugName: "appCard.favouriteLabel" },
    );
    protected readonly tagsTooltip = computed(
        () => this.app().tags.join(", "),
        { debugName: "appCard.tagsTooltip" },
    );

    protected requestOpen(): void {
        if (this.app().locked) {
            return;
        }
        this.open.emit();
    }
}
