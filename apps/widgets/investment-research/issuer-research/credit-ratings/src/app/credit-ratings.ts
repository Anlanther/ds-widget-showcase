import {
    Component,
    computed,
    inject,
    input,
    resource,
    signal,
} from "@angular/core";
import { DsBadge, DsCard, DsEmptyState } from "@design-system/ui";
import { DsDatePipe } from "@design-system/pipes";
import { DsInline } from "@design-system/layout";
import { ResearchService } from "@research-service/research-service";
import type { CreditRating } from "@research-service/research-service";
import { widgetHostIdentity } from "@shared-state/shared-state";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame } from "@widget-frame/widget-frame";
import { WkInstrumentPanel } from "@widget-kit/instrument";
import { firstValueFrom } from "rxjs";
import { CREDIT_RATINGS_NO_SELECTION_MESSAGE } from "./constants/credit-ratings.constants";

@Component({
    selector: "app-credit-ratings",
    imports: [
        DsBadge,
        DsCard,
        DsDatePipe,
        DsEmptyState,
        DsInline,
        WidgetFrame,
        WkInstrumentPanel,
    ],
    templateUrl: "./credit-ratings.html",
    styleUrl: "./credit-ratings.scss",
    host: {
        "data-test": "credrat-root",
    },
})
export class CreditRatings {
    readonly host = input.required<WidgetHostInputs>();

    protected readonly identity = widgetHostIdentity(this.host);
    private readonly research = inject(ResearchService);

    protected readonly noSelectionMessage = CREDIT_RATINGS_NO_SELECTION_MESSAGE;
    protected readonly selectedInstrumentId = signal<string | null>(null, {
        debugName: "creditRatings.selectedInstrumentId",
    });
    protected readonly ratingResource = resource({
        params: () => this.selectedInstrumentId(),
        loader: ({ params }) =>
            params
                ? firstValueFrom(this.research.getCreditRating(params))
                : Promise.resolve(undefined),
        debugName: "creditRatings.rating",
    });
    protected readonly rating = computed<CreditRating | undefined>(
        () => this.ratingResource.value() ?? undefined,
        { debugName: "creditRatings.rating" },
    );
    protected readonly errorMessage = computed(() => {
        const error = this.ratingResource.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "The credit rating could not be loaded.";
    });

    protected reload(): void {
        this.ratingResource.reload();
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }
}
