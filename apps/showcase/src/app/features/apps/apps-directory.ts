import { Component, computed, inject, output, signal } from "@angular/core";
import {
    DsBadge,
    DsButton,
    DsIcon,
    DsIconButton,
    DsSpinner,
} from "@design-system/ui";
import { DsChipList, DsInput, DsSelect } from "@design-system/forms";
import type {
    DsChipListValue,
    DsChipOption,
    DsSelectOption,
    DsSelectValue,
} from "@design-system/forms";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AccessService } from "../../core/state/access.service";
import { AppCard } from "./components/app-card/app-card";
import type { AppCardItem } from "./models/app-card.model";
import { catalogAppId, catalogAppToCard } from "./models/app-card.model";
import { decorateAppCard } from "./state/app-access";
import { UserAppsStore } from "./state/user-apps.store";

const ALL_CATEGORIES = "all";

@Component({
    selector: "app-apps-directory",
    imports: [
        DsBadge,
        DsButton,
        DsChipList,
        DsIcon,
        DsIconButton,
        DsInput,
        DsSelect,
        DsSpinner,
        AppCard,
    ],
    templateUrl: "./apps-directory.html",
    styleUrl: "./apps-directory.scss",
})
export class AppsDirectory {
    private readonly catalog = inject(WidgetCatalog);
    private readonly userApps = inject(UserAppsStore);
    private readonly access = inject(AccessService);

    readonly openApp = output<AppCardItem>();

    protected readonly apps = computed<readonly WidgetMetadata[]>(
        () =>
            this.catalog
                .definitions()
                .filter(
                    (app) =>
                        this.access.appDecision(catalogAppId(app.type))
                            .level !== "hidden",
                )
                .sort((first, second) => first.name.localeCompare(second.name)),
        { debugName: "appsDirectory.apps" },
    );
    protected readonly loading = this.catalog.loading;
    protected readonly hasError = this.catalog.hasError;
    protected readonly failedRemotes = this.catalog.failures;
    protected readonly favouriteAppIds = computed<ReadonlySet<string>>(
        () => new Set(this.userApps.favouriteAppIds()),
        { debugName: "appsDirectory.favouriteAppIds" },
    );

    protected readonly query = signal("", {
        debugName: "appsDirectory.query",
    });
    protected readonly categoryFilter = signal(ALL_CATEGORIES, {
        debugName: "appsDirectory.categoryFilter",
    });
    protected readonly selectedTags = signal<readonly string[]>([], {
        debugName: "appsDirectory.selectedTags",
    });

    protected readonly categoryOptions = computed<readonly DsChipOption[]>(
        () => {
            const categories = Array.from(
                new Set(this.apps().map((app) => app.category)),
            ).sort((first, second) => first.localeCompare(second));
            return [
                { value: ALL_CATEGORIES, label: "All apps" },
                ...categories.map((category) => ({
                    value: category,
                    label: category,
                })),
            ];
        },
        { debugName: "appsDirectory.categoryOptions" },
    );

    protected readonly tagOptions = computed<readonly DsSelectOption[]>(
        () => {
            const tags = new Map<string, string>();
            for (const app of this.apps()) {
                for (const tag of app.tags) {
                    const key = tag.toLowerCase();
                    if (!tags.has(key)) {
                        tags.set(key, tag);
                    }
                }
            }
            return Array.from(tags.values())
                .sort((first, second) => first.localeCompare(second))
                .map((tag) => ({ value: tag, label: tag }));
        },
        { debugName: "appsDirectory.tagOptions" },
    );

    protected readonly hasFilters = computed(
        () =>
            this.query().trim().length > 0 ||
            this.categoryFilter() !== ALL_CATEGORIES ||
            this.selectedTags().length > 0,
        { debugName: "appsDirectory.hasFilters" },
    );

    protected readonly filteredApps = computed<readonly WidgetMetadata[]>(
        () => {
            const term = this.query().trim().toLowerCase();
            const category = this.categoryFilter();
            const selectedTags = this.selectedTags();
            return this.apps().filter((app) => {
                if (category !== ALL_CATEGORIES && app.category !== category) {
                    return false;
                }
                if (
                    selectedTags.length > 0 &&
                    !selectedTags.every((selected) =>
                        app.tags.some(
                            (tag) =>
                                tag.toLowerCase() === selected.toLowerCase(),
                        ),
                    )
                ) {
                    return false;
                }
                if (!term) {
                    return true;
                }
                return [
                    app.name,
                    app.description,
                    app.type,
                    app.category,
                    ...app.tags,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term);
            });
        },
        { debugName: "appsDirectory.filteredApps" },
    );

    protected readonly visibleAppCards = computed<readonly AppCardItem[]>(
        () =>
            this.filteredApps().flatMap((app) => {
                const card = decorateAppCard(
                    catalogAppToCard(app),
                    this.access.appDecision(catalogAppId(app.type)),
                );
                return card ? [card] : [];
            }),
        { debugName: "appsDirectory.visibleAppCards" },
    );

    protected readonly summary = computed(
        () => {
            const total = this.apps().length;
            const shown = this.filteredApps().length;
            if (total === 0) {
                return "No apps registered";
            }
            const label = total === 1 ? "app" : "apps";
            return this.hasFilters()
                ? `Showing ${shown} of ${total} ${label}`
                : `${total} ${label}`;
        },
        { debugName: "appsDirectory.summary" },
    );

    protected onCategoryChange(value: DsChipListValue): void {
        this.categoryFilter.set(
            typeof value === "string" ? value : ALL_CATEGORIES,
        );
    }

    protected onTagsChange(value: DsSelectValue): void {
        if (Array.isArray(value)) {
            this.selectedTags.set([...value]);
            return;
        }
        if (typeof value === "string" && value.length > 0) {
            this.selectedTags.set([value]);
            return;
        }
        this.selectedTags.set([]);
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

    protected clearFilters(): void {
        this.query.set("");
        this.categoryFilter.set(ALL_CATEGORIES);
        this.selectedTags.set([]);
    }

    protected retry(): void {
        this.catalog.reload();
    }
}
