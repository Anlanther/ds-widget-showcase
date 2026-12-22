import { Service } from "@angular/core";

interface HighlightApi {
    getLanguage(name: string): unknown;
    highlight(
        code: string,
        options: { language: string; ignoreIllegals?: boolean },
    ): { value: string };
}

@Service()
export class WkCodeHighlighter {
    private api: Promise<HighlightApi | null> | null = null;

    async highlight(code: string, language: string): Promise<string | null> {
        if (!language) {
            return null;
        }
        const api = await this.load();
        if (!api || !api.getLanguage(language)) {
            return null;
        }
        try {
            return api.highlight(code, {
                language,
                ignoreIllegals: true,
            }).value;
        } catch {
            return null;
        }
    }

    private load(): Promise<HighlightApi | null> {
        if (!this.api) {
            this.api = import("highlight.js/lib/common")
                .then(
                    (module) =>
                        ((module as { default?: unknown }).default ??
                            module) as HighlightApi,
                )
                .catch(() => null);
        }
        return this.api;
    }
}
