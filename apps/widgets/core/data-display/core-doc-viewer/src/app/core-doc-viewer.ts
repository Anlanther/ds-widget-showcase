import { DOCUMENT } from "@angular/common";
import { Component, computed, inject, input, signal } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { DsBadge, DsButton, DsEmptyState } from "@design-system/ui";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetContent } from "@widget-frame/widget-frame";
import {
    CORE_DOC_VIEWER_EMPTY_DESCRIPTION,
    CORE_DOC_VIEWER_EMPTY_HEADING,
    CORE_DOC_VIEWER_FALLBACK_HINT,
    CORE_DOC_VIEWER_INVALID_DESCRIPTION,
    CORE_DOC_VIEWER_INVALID_HEADING,
    CORE_DOC_VIEWER_PDF_BADGE,
    CORE_DOC_VIEWER_WEB_BADGE,
} from "./constants/core-doc-viewer.constants";
import {
    parseCoreDocViewerSource,
    type CoreDocViewerSource,
} from "./models/core-doc-viewer.model";

@Component({
    selector: "app-core-doc-viewer",
    imports: [WidgetContent, DsBadge, DsButton, DsEmptyState],
    templateUrl: "./core-doc-viewer.html",
    styleUrl: "./core-doc-viewer.scss",
    host: {
        "data-test": "core-doc-viewer-root",
    },
})
export class CoreDocViewer {
    private readonly document = inject(DOCUMENT);
    private readonly sanitizer = inject(DomSanitizer);
    private readonly reloadToken = signal(0);

    readonly host = input.required<WidgetHostInputs>();

    protected readonly source = computed<CoreDocViewerSource | undefined>(
        () => parseCoreDocViewerSource(this.host().dialog?.context),
        { debugName: "coreDocViewer.source" },
    );
    protected readonly hasContext = computed(
        () => Boolean(this.host().dialog?.context),
        { debugName: "coreDocViewer.hasContext" },
    );
    private readonly frameSrc = computed(() => {
        const source = this.source();
        if (!source) {
            return null;
        }
        const token = this.reloadToken();
        if (token === 0) {
            return source.url;
        }
        try {
            const url = new URL(source.url);
            url.searchParams.set("_dsViewerReload", String(token));
            return url.toString();
        } catch {
            return source.url;
        }
    });
    protected readonly safeFrameSrc = computed(() => {
        const src = this.frameSrc();
        return src ? this.sanitizer.bypassSecurityTrustResourceUrl(src) : null;
    });
    protected readonly emptyHeading = CORE_DOC_VIEWER_EMPTY_HEADING;
    protected readonly emptyDescription = CORE_DOC_VIEWER_EMPTY_DESCRIPTION;
    protected readonly invalidHeading = CORE_DOC_VIEWER_INVALID_HEADING;
    protected readonly invalidDescription = CORE_DOC_VIEWER_INVALID_DESCRIPTION;
    protected readonly pdfBadge = CORE_DOC_VIEWER_PDF_BADGE;
    protected readonly webBadge = CORE_DOC_VIEWER_WEB_BADGE;
    protected readonly fallbackHint = CORE_DOC_VIEWER_FALLBACK_HINT;

    protected reload(): void {
        this.reloadToken.update((token) => token + 1);
    }

    protected openInNewTab(): void {
        const source = this.source();
        if (!source) {
            return;
        }
        this.document.defaultView?.open(
            source.url,
            "_blank",
            "noopener,noreferrer",
        );
    }

    protected kindBadge(source: CoreDocViewerSource): string {
        return source.kind === "pdf" ? this.pdfBadge : this.webBadge;
    }
}
