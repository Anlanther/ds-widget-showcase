import { Component, computed, input, output } from "@angular/core";
import type { ChatSource } from "@chat-service/chat-service";
import { DateService } from "@date-service/date-service";
import {
    DsCitationChip,
    type DsCitationMetaItem,
    type DsCitationPreview,
} from "@design-system/overlays";

@Component({
    selector: "wk-source-list",
    imports: [DsCitationChip],
    templateUrl: "./wk-source-list.html",
    styleUrl: "./wk-source-list.scss",
    host: {
        class: "wk-source-list-host",
        "[attr.data-test]": "testId() ?? null",
    },
})
export class WkSourceList {
    readonly sources = input.required<readonly ChatSource[]>();
    readonly ariaLabel = input<string>("Sources");
    readonly openLabel = input<string>("Open source");
    readonly testId = input<string | undefined>(undefined);

    readonly sourceActivated = output<ChatSource>();

    protected readonly hasSources = computed(() => this.sources().length > 0);

    protected iconFor(source: ChatSource): string {
        return source.kind === "web" ? "globe" : "file";
    }

    protected previewFor(source: ChatSource): DsCitationPreview {
        const metadata: DsCitationMetaItem[] = [];
        if (source.section) {
            metadata.push({ label: "Section", value: source.section });
        }
        if (source.page !== undefined) {
            metadata.push({ label: "Page", value: String(source.page) });
        }
        const published = this.formatPublished(source.publishedAt);
        if (published) {
            metadata.push({ label: "Published", value: published });
        }
        return {
            title: source.title,
            kind: this.kindLabel(source),
            icon: this.iconFor(source),
            ...(source.snippet ? { snippet: source.snippet } : {}),
            ...(metadata.length > 0 ? { metadata } : {}),
        };
    }

    protected onSourceActivated(source: ChatSource): void {
        this.sourceActivated.emit(source);
    }

    private kindLabel(source: ChatSource): string {
        if (source.kind === "pdf") {
            return "PDF";
        }
        if (source.kind === "web") {
            return "Website";
        }
        return "Source";
    }

    private formatPublished(value: string | undefined): string | undefined {
        if (!value || !DateService.isValid(value)) {
            return undefined;
        }
        return DateService.toLocaleDateString(value, {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }
}
