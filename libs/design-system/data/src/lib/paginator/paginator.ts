import {
    Component,
    computed,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIconButton } from "@design-system/ui";

export interface DsPageEvent {
    readonly pageIndex: number;
    readonly pageSize: number;
    readonly length: number;
    readonly previousPageIndex: number;
}

export interface DsPaginatorItem {
    readonly index: number;
    readonly label: string;
    readonly ariaLabel: string;
    readonly ellipsis: boolean;
}

/** Pagination control with range text, page size selection, and page buttons. */
@Component({
    selector: "ds-paginator",
    imports: [DsIconButton],
    templateUrl: "./paginator.html",
    styleUrl: "./paginator.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsPaginator {
    /** Total number of items. */
    readonly length = input<number>(0);
    /** Current page index; supports two-way binding and is clamped for rendering. */
    readonly pageIndex = model<number>(0);
    /** Items per page; supports two-way binding. */
    readonly pageSize = model<number>(10);
    /** Page size options merged with the current page size. */
    readonly pageSizeOptions = input<readonly number[]>([5, 10, 25, 50]);
    /** Shows the page size selector. */
    readonly showPageSize = input<boolean>(true);
    /** Shows the range text. */
    readonly showRangeLabel = input<boolean>(true);
    /** Shows first and last page buttons. */
    readonly showFirstLastButtons = input<boolean>(true);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Accessible label on the pagination nav; default Pagination. */
    readonly ariaLabel = input<string>("Pagination");
    /** Visible label and select accessible name for page size. */
    readonly pageSizeLabel = input<string>("Items per page");
    /** Replaces the generated range text when set. */
    readonly rangeLabel = input<string | undefined>(undefined);
    /** Accessible label for the first page button. */
    readonly firstLabel = input<string>("First page");
    /** Accessible label for the previous page button. */
    readonly previousLabel = input<string>("Previous page");
    /** Accessible label for the next page button. */
    readonly nextLabel = input<string>("Next page");
    /** Accessible label for the last page button. */
    readonly lastLabel = input<string>("Last page");

    readonly page = output<DsPageEvent>();

    protected readonly totalPages = computed(() =>
        Math.max(
            1,
            Math.ceil(
                Math.max(0, this.length()) / Math.max(1, this.pageSize()),
            ),
        ),
    );
    protected readonly safePageIndex = computed(() =>
        Math.min(Math.max(0, this.pageIndex()), this.totalPages() - 1),
    );
    protected readonly canPrevious = computed(() => this.safePageIndex() > 0);
    protected readonly canNext = computed(
        () => this.safePageIndex() < this.totalPages() - 1,
    );
    protected readonly startIndex = computed(() =>
        this.length() === 0 ? 0 : this.safePageIndex() * this.pageSize() + 1,
    );
    protected readonly endIndex = computed(() =>
        Math.min(this.length(), (this.safePageIndex() + 1) * this.pageSize()),
    );
    protected readonly rangeText = computed(() => {
        const custom = this.rangeLabel();
        if (custom !== undefined) {
            return custom;
        }
        if (this.length() === 0) {
            return "0 of 0";
        }
        return `${this.startIndex()} - ${this.endIndex()} of ${this.length()}`;
    });
    protected readonly normalizedSizeOptions = computed(() => {
        const options = [...this.pageSizeOptions(), this.pageSize()]
            .filter((value) => Number.isFinite(value) && value > 0)
            .map((value) => Math.floor(value));
        return Array.from(new Set(options)).sort((a, b) => a - b);
    });
    protected readonly pageItems = computed<readonly DsPaginatorItem[]>(() =>
        this.buildPageItems(this.safePageIndex(), this.totalPages()),
    );

    protected goToPage(index: number): void {
        if (this.disabled()) {
            return;
        }
        const next = Math.min(Math.max(0, index), this.totalPages() - 1);
        this.setPage(next);
    }

    protected previous(): void {
        this.goToPage(this.safePageIndex() - 1);
    }

    protected next(): void {
        this.goToPage(this.safePageIndex() + 1);
    }

    protected first(): void {
        this.goToPage(0);
    }

    protected last(): void {
        this.goToPage(this.totalPages() - 1);
    }

    protected onPageSizeChange(event: Event): void {
        if (this.disabled()) {
            return;
        }
        const select = event.target as HTMLSelectElement;
        const nextSize = Math.max(1, Math.floor(Number(select.value)) || 1);
        const previousPageIndex = this.pageIndex();
        const previousPageSize = this.pageSize();
        if (nextSize === previousPageSize) {
            return;
        }
        this.pageSize.set(nextSize);
        this.pageIndex.set(0);
        this.page.emit({
            pageIndex: 0,
            pageSize: nextSize,
            length: this.length(),
            previousPageIndex,
        });
    }

    private setPage(next: number): void {
        const previous = this.pageIndex();
        if (next === this.safePageIndex() && next === previous) {
            return;
        }
        this.pageIndex.set(next);
        this.page.emit({
            pageIndex: next,
            pageSize: this.pageSize(),
            length: this.length(),
            previousPageIndex: previous,
        });
    }

    private buildPageItems(
        current: number,
        total: number,
    ): readonly DsPaginatorItem[] {
        const dots = this.ellipsisItem();
        if (total <= 7) {
            return Array.from({ length: total }, (_, index) =>
                this.pageItem(index),
            );
        }
        const items: DsPaginatorItem[] = [this.pageItem(0)];
        const start = Math.max(1, Math.min(current - 1, total - 4));
        const end = Math.min(total - 2, Math.max(current + 1, 4));
        if (start > 1) {
            items.push(dots);
        }
        for (let index = start; index <= end; index += 1) {
            items.push(this.pageItem(index));
        }
        if (end < total - 2) {
            items.push(dots);
        }
        items.push(this.pageItem(total - 1));
        return items;
    }

    private pageItem(index: number): DsPaginatorItem {
        return {
            index,
            label: String(index + 1),
            ariaLabel: `Page ${index + 1}`,
            ellipsis: false,
        };
    }

    private ellipsisItem(): DsPaginatorItem {
        return {
            index: -1,
            label: "...",
            ariaLabel: "",
            ellipsis: true,
        };
    }
}
