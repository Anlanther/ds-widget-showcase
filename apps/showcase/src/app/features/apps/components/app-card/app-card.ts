import { Component, computed, input, output } from "@angular/core";
import {
    DsBadge,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsIcon,
    DsIconButton,
} from "@design-system/ui";
import type { AppCardItem } from "../../models/app-card.model";

@Component({
    selector: "app-app-card",
    imports: [
        DsBadge,
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsIcon,
        DsIconButton,
    ],
    templateUrl: "./app-card.html",
    styleUrl: "./app-card.scss",
})
export class AppCard {
    readonly app = input.required<AppCardItem>();
    readonly favourite = input<boolean>(false);
    readonly removable = input<boolean>(false);

    readonly open = output<void>();
    readonly favouriteToggle = output<void>();
    readonly removeRequested = output<void>();

    protected readonly favouriteLabel = computed(
        () =>
            `${this.favourite() ? "Remove" : "Add"} ${this.app().name} ${
                this.favourite() ? "from" : "to"
            } favourites`,
        { debugName: "appCard.favouriteLabel" },
    );
}
