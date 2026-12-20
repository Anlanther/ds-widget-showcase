import { Component, computed, inject, output, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import {
    DsBadge,
    DsButton,
    DsEmptyState,
    DsPageHeader,
} from "@design-system/ui";
import { DsGridList, DsGridTile, DsInline } from "@design-system/layout";
import { AccessService } from "../../core/state/access.service";
import { AppCard } from "./components/app-card/app-card";
import { CreateAppDialog } from "./components/create-app-dialog/create-app-dialog";
import { BUILT_IN_APPS } from "./constants/built-in-apps.constants";
import type { AppCardItem } from "./models/app-card.model";
import { createdAppToCard } from "./models/app-card.model";
import type { BuiltInApp } from "./models/built-in-app.model";
import { builtInAppToCard } from "./models/built-in-app.model";
import type { CreateAppValue } from "./models/user-app.model";
import { decorateAppCard } from "./state/app-access";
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
        CreateAppDialog,
    ],
    templateUrl: "./my-apps.html",
    styleUrl: "./my-apps.scss",
})
export class MyApps {
    private readonly userApps = inject(UserAppsStore);
    private readonly access = inject(AccessService);

    readonly openDirectory = output<void>();
    readonly openApp = output<AppCardItem>();

    protected readonly dialogOpen = signal(false, {
        debugName: "myApps.dialogOpen",
    });

    private readonly builtInApps = computed<readonly BuiltInApp[]>(
        () =>
            BUILT_IN_APPS.filter(
                (app) => this.access.appDecision(app.id).level !== "hidden",
            ),
        { debugName: "myApps.builtInApps" },
    );
    protected readonly favouriteAppIds = computed<ReadonlySet<string>>(
        () => new Set(this.userApps.favouriteAppIds()),
        { debugName: "myApps.favouriteAppIds" },
    );
    protected readonly createdCards = computed<readonly AppCardItem[]>(
        () =>
            [...this.userApps.createdApps()]
                .sort(
                    (first, second) =>
                        DateService.compare(second.createdAt, first.createdAt) ||
                        first.name.localeCompare(second.name),
                )
                .map(createdAppToCard),
        { debugName: "myApps.createdCards" },
    );
    protected readonly favouriteCards = computed<readonly AppCardItem[]>(
        () => {
            const builtInCards = new Map(
                this.builtInApps().flatMap((app) => {
                    const card = decorateAppCard(
                        builtInAppToCard(app),
                        this.access.appDecision(app.id),
                    );
                    return card ? [[card.id, card] as const] : [];
                }),
            );
            const createdCards = new Map(
                this.createdCards().map((card) => [card.id, card]),
            );
            const cards: AppCardItem[] = [];
            for (const id of this.userApps.favouriteAppIds()) {
                const card = builtInCards.get(id) ?? createdCards.get(id);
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
                this.builtInApps(),
                this.favouriteAppIds(),
                this.userApps.createdApps(),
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
            this.builtInApps().length === 0
                ? "No built-in apps are available."
                : "You have already favourited every available app.",
        { debugName: "myApps.suggestedEmptyMessage" },
    );
    protected readonly summary = computed(
        () => {
            const favourites = this.favouriteCards().length;
            const created = this.createdCards().length;
            const favouriteLabel =
                favourites === 1 ? "favourite" : "favourites";
            const createdLabel = created === 1 ? "app" : "apps";
            return `${favourites} ${favouriteLabel} · ${created} created ${createdLabel}`;
        },
        { debugName: "myApps.summary" },
    );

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

    protected open(card: AppCardItem): void {
        if (card.locked) {
            return;
        }
        this.openApp.emit(card);
    }

    protected toggleFavourite(card: AppCardItem): void {
        this.userApps.toggleFavourite(card.id);
    }

    protected removeApp(card: AppCardItem): void {
        this.userApps.removeCreatedApp(card.id);
    }
}
