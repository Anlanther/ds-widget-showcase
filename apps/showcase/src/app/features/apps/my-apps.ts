import { Component, computed, inject, output, signal } from "@angular/core";
import {
    DsBadge,
    DsButton,
    DsIcon,
    DsIconButton,
    DsSpinner,
} from "@design-system/ui";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AppCard } from "./components/app-card/app-card";
import { CreateAppDialog } from "./components/create-app-dialog/create-app-dialog";
import type { AppCardItem } from "./models/app-card.model";
import {
    catalogAppId,
    catalogAppToCard,
    createdAppToCard,
} from "./models/app-card.model";
import type { CreateAppValue } from "./models/user-app.model";
import { buildSuggestedAppCards } from "./state/suggested-apps";
import { UserAppsStore } from "./state/user-apps.store";

@Component({
    selector: "app-my-apps",
    imports: [
        DsBadge,
        DsButton,
        DsIcon,
        DsIconButton,
        DsSpinner,
        AppCard,
        CreateAppDialog,
    ],
    templateUrl: "./my-apps.html",
    styleUrl: "./my-apps.scss",
})
export class MyApps {
    private readonly catalog = inject(WidgetCatalog);
    private readonly userApps = inject(UserAppsStore);

    readonly openDirectory = output<void>();

    protected readonly loading = this.catalog.loading;
    protected readonly hasError = this.catalog.hasError;
    protected readonly failedRemotes = this.catalog.failures;
    protected readonly dialogOpen = signal(false);

    private readonly catalogApps = computed<readonly WidgetMetadata[]>(() =>
        [...this.catalog.definitions()].sort((first, second) =>
            first.name.localeCompare(second.name),
        ),
    );
    protected readonly favouriteAppIds = computed<ReadonlySet<string>>(
        () => new Set(this.userApps.favouriteAppIds()),
    );
    protected readonly createdCards = computed<readonly AppCardItem[]>(() =>
        [...this.userApps.createdApps()]
            .sort(
                (first, second) =>
                    second.createdAt.localeCompare(first.createdAt) ||
                    first.name.localeCompare(second.name),
            )
            .map(createdAppToCard),
    );
    protected readonly favouriteCards = computed<readonly AppCardItem[]>(() => {
        const catalogCards = new Map(
            this.catalogApps().map((app) => [
                catalogAppId(app.type),
                catalogAppToCard(app),
            ]),
        );
        const createdCards = new Map(
            this.createdCards().map((card) => [card.id, card]),
        );
        const cards: AppCardItem[] = [];
        for (const id of this.userApps.favouriteAppIds()) {
            const card = catalogCards.get(id) ?? createdCards.get(id);
            if (card) {
                cards.push(card);
            }
        }
        return cards.sort((first, second) =>
            first.name.localeCompare(second.name),
        );
    });
    protected readonly suggestedCards = computed<readonly AppCardItem[]>(() =>
        buildSuggestedAppCards(
            this.catalogApps(),
            this.favouriteAppIds(),
            this.userApps.createdApps(),
        ),
    );
    protected readonly suggestedEmptyMessage = computed(() =>
        this.catalogApps().length === 0
            ? "Start an app remote to register apps for suggestions."
            : "You have already favourited every available app.",
    );
    protected readonly summary = computed(() => {
        const favourites = this.favouriteCards().length;
        const created = this.createdCards().length;
        const favouriteLabel = favourites === 1 ? "favourite" : "favourites";
        const createdLabel = created === 1 ? "app" : "apps";
        return `${favourites} ${favouriteLabel} · ${created} created ${createdLabel}`;
    });

    protected openCreateDialog(): void {
        this.dialogOpen.set(true);
    }

    protected onDialogOpenChange(open: boolean): void {
        this.dialogOpen.set(open);
    }

    protected onAppCreated(value: CreateAppValue): void {
        this.userApps.createApp(value);
        this.dialogOpen.set(false);
    }

    protected toggleFavourite(card: AppCardItem): void {
        this.userApps.toggleFavourite(card.id);
    }

    protected removeApp(card: AppCardItem): void {
        this.userApps.removeCreatedApp(card.id);
    }

    protected retry(): void {
        this.catalog.reload();
    }
}
