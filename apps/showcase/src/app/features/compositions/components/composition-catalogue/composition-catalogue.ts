import { Component, computed, inject, input, output } from "@angular/core";
import { DsBanner, DsButton, DsEmptyState } from "@design-system/ui";
import { DsInput, DsSelect } from "@design-system/forms";
import type { DsSelectOption, DsSelectValue } from "@design-system/forms";
import { DsInline } from "@design-system/layout";
import type {
    CatalogueSearchEntry,
    CompositionWorkspace,
} from "../../models/composition.model";
import { CompositionsStore } from "../../state/compositions.store";
import { CompositionCatalogueResult } from "../composition-catalogue-result/composition-catalogue-result";

@Component({
    selector: "app-composition-catalogue",
    imports: [
        CompositionCatalogueResult,
        DsBanner,
        DsButton,
        DsEmptyState,
        DsInline,
        DsInput,
        DsSelect,
    ],
    templateUrl: "./composition-catalogue.html",
    styleUrl: "./composition-catalogue.scss",
})
export class CompositionCatalogue {
    private readonly store = inject(CompositionsStore);

    readonly activeWorkspace = input<CompositionWorkspace | undefined>(
        undefined,
    );

    readonly widgetAdded = output<CatalogueSearchEntry>();

    protected readonly entries = this.store.catalogueEntries;
    protected readonly loading = this.store.catalogueLoading;
    protected readonly error = this.store.catalogueError;
    protected readonly query = this.store.catalogueQuery;
    protected readonly domain = this.store.catalogueDomain;
    protected readonly project = this.store.catalogueProject;
    protected readonly revision = this.store.catalogueRevision;

    protected readonly domainOptions = computed<readonly DsSelectOption[]>(
        () => [
            { value: "", label: "All domains" },
            ...this.store.domainOptions().map((domainId) => ({
                value: domainId,
                label: domainId,
            })),
        ],
        { debugName: "compositionCatalogue.domainOptions" },
    );

    protected readonly projectFilterOptions = computed<
        readonly DsSelectOption[]
    >(
        () => [
            { value: "", label: "All projects" },
            ...this.store.projects().map((project) => ({
                value: project.projectId,
                label: project.projectId,
            })),
        ],
        { debugName: "compositionCatalogue.projectFilterOptions" },
    );

    private readonly placedTypes = computed(
        () => new Set(this.activeWorkspace()?.widgetTypes ?? []),
        { debugName: "compositionCatalogue.placedTypes" },
    );

    protected isPlaced(widgetType: string): boolean {
        return this.placedTypes().has(widgetType);
    }

    protected onQueryChange(value: string): void {
        this.store.setCatalogueQuery(value);
    }

    protected onDomainChange(value: DsSelectValue): void {
        this.store.setCatalogueDomain(typeof value === "string" ? value : "");
    }

    protected onProjectChange(value: DsSelectValue): void {
        this.store.setCatalogueProject(typeof value === "string" ? value : "");
    }

    protected clearFilters(): void {
        this.store.clearCatalogueFilters();
    }
}
