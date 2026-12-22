import { Component, computed, inject, output } from "@angular/core";
import { DsBadge, DsButton, DsEmptyState, DsPageHeader } from "@design-system/ui";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import { AccessService } from "../../core/state/access.service";
import { AppCard } from "./components/app-card/app-card";
import type { AppCardItem } from "./models/app-card.model";
import { catalogAppToCard } from "./models/app-card.model";
import type { CatalogApp } from "./models/catalog-app.model";
import { decorateAppCard } from "./state/app-access";
import { AppCatalogStore } from "./state/app-catalog/app-catalog.store";
import { buildSuggestedAppCards } from "./state/suggested-apps";
import { UserAppsStore } from "./state/user-apps.store";

@Component({
    selector: "app-my-apps",
    imports: [
        DsBadge,
        DsButton,
        DsEmptyState,
        DsGridList,
        DsGridTile,
        DsInline,
        DsPageHeader,
        AppCard,
    ],
    templateUrl: "./my-apps.html",
    styleUrl: "./my-apps.scss",
})
export class MyApps {
    private readonly userApps = inject(UserAppsStore);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly access = inject(AccessService);

    readonly openDirectory = output<void>();
    readonly openApp = output<AppCardItem>();

    private readonly visibleApps = computed<readonly CatalogApp[]>(
        () =>
            this.appCatalog
                .apps()
                .filter(
                    (app) => this.access.appDecision(app.id).level !== "hidden",
                ),
        { debugName: "myApps.visibleApps" },
    );
    protected readonly favouriteAppIds = computed<ReadonlySet<string>>(
        () => new Set(this.userApps.favouriteAppIds()),
        { debugName: "myApps.favouriteAppIds" },
    );
    private readonly decoratedCards = computed<ReadonlyMap<string, AppCardItem>>(
        () => {
            const cards = new Map<string, AppCardItem>();
            for (const app of this.visibleApps()) {
                const card = decorateAppCard(
                    catalogAppToCard(app),
                    this.access.appDecision(app.id),
                );
                if (card) {
                    cards.set(card.id, card);
                }
            }
            return cards;
        },
        { debugName: "myApps.decoratedCards" },
    );
    protected readonly favouriteCards = computed<readonly AppCardItem[]>(
        () => {
            const cards: AppCardItem[] = [];
            for (const id of this.userApps.favouriteAppIds()) {
                const card = this.decoratedCards().get(id);
                if (card) {
                    cards.push(card);
                }
            }
            return cards.sort((first, second) =>
                first.name.localeCompare(second.name),
            );
        },
        { debugName: "myApps.favouriteCards" },
    );
    protected readonly suggestedCards = computed<readonly AppCardItem[]>(
        () =>
            buildSuggestedAppCards(
                this.visibleApps(),
                this.favouriteAppIds(),
            ).flatMap((card) => {
                const decorated = decorateAppCard(
                    card,
                    this.access.appDecision(card.id),
                );
                return decorated ? [decorated] : [];
            }),
        { debugName: "myApps.suggestedCards" },
    );
    protected readonly suggestedEmptyMessage = computed(
        () =>
            this.visibleApps().length === 0
                ? "No apps are available in the catalog."
                : "You have already favourited every available app.",
        { debugName: "myApps.suggestedEmptyMessage" },
    );
    protected readonly summary = computed(
        () => {
            const favourites = this.favouriteCards().length;
            const total = this.visibleApps().length;
            const favouriteLabel =
                favourites === 1 ? "favourite" : "favourites";
            const appLabel = total === 1 ? "app" : "apps";
            return `${favourites} ${favouriteLabel} · ${total} ${appLabel} available`;
        },
        { debugName: "myApps.summary" },
    );

    protected open(card: AppCardItem): void {
        if (card.locked) {
            return;
        }
        this.openApp.emit(card);
    }

    protected toggleFavourite(card: AppCardItem): void {
        this.userApps.toggleFavourite(card.id);
    }
}
