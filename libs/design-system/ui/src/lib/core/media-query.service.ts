import { DOCUMENT } from "@angular/common";
import { DestroyRef, Signal, Service, inject, signal } from "@angular/core";

/**
 * Provides cached, signal-based media query matches for responsive component logic.
 * Breakpoint widths shared with Sass live in `DS_BREAKPOINTS` from `@design-system/tokens`.
 */
@Service()
export class DsMediaQueryService {
    private readonly document = inject(DOCUMENT);
    private readonly destroyRef = inject(DestroyRef);
    private readonly queries = new Map<string, Signal<boolean>>();

    matches(query: string): Signal<boolean> {
        let result = this.queries.get(query);
        if (!result) {
            result = this.create(query);
            this.queries.set(query, result);
        }
        return result;
    }

    private create(query: string): Signal<boolean> {
        const view = this.document.defaultView;
        if (!view) {
            return signal(false).asReadonly();
        }
        const media = view.matchMedia(query);
        const value = signal(media.matches);
        const listener = (event: MediaQueryListEvent): void => {
            value.set(event.matches);
        };
        media.addEventListener("change", listener);
        this.destroyRef.onDestroy(() => {
            media.removeEventListener("change", listener);
        });
        return value.asReadonly();
    }
}
