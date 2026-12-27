import { Component, computed, input, signal } from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsButton } from "@design-system/ui";
import {
    DsCheckboxTreeSelection,
    DsCheckboxTreeSelectedItem,
    DsCheckboxTreeSummaryGroup,
} from "../../checkbox-tree.types";

@Component({
    selector: "ds-checkbox-tree-summary",
    imports: [DsButton],
    templateUrl: "./checkbox-tree-summary.html",
    styleUrl: "./checkbox-tree-summary.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsCheckboxTreeSummary {
    private readonly expandedGroups = signal<ReadonlySet<string>>(new Set());

    readonly selection = input<DsCheckboxTreeSelection>({});
    readonly emptyText = input<string>("No filters selected");
    readonly viewLabel = input<string>("View");
    readonly hideLabel = input<string>("Hide");
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly groups = computed<readonly DsCheckboxTreeSummaryGroup[]>(
        () => {
            const groups: DsCheckboxTreeSummaryGroup[] = [];
            for (const items of Object.values(this.selection())) {
                if (!items || items.length === 0) {
                    continue;
                }
                const first = items[0];
                groups.push({
                    rootId: first.rootId,
                    rootName: first.rootName,
                    items,
                });
            }
            return groups;
        },
    );

    protected isExpanded(rootId: string): boolean {
        return this.expandedGroups().has(rootId);
    }

    protected toggleGroup(rootId: string): void {
        const next = new Set(this.expandedGroups());
        if (next.has(rootId)) {
            next.delete(rootId);
        } else {
            next.add(rootId);
        }
        this.expandedGroups.set(next);
    }

    protected toggleLabel(group: DsCheckboxTreeSummaryGroup): string {
        const action = this.isExpanded(group.rootId)
            ? this.hideLabel()
            : this.viewLabel();
        return `${action} ${group.rootName}`;
    }

    protected itemNames(items: readonly DsCheckboxTreeSelectedItem[]): string {
        return items.map((item) => item.name).join(", ");
    }
}
