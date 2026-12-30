export type CoreDocViewerKind = "pdf" | "web";

export interface CoreDocViewerSource {
    readonly url: string;
    readonly title: string;
    readonly kind: CoreDocViewerKind;
}

function inferKind(
    url: URL,
    explicitKind: string | undefined,
): CoreDocViewerKind {
    const requested = explicitKind?.trim().toLowerCase();
    if (requested === "pdf") {
        return "pdf";
    }
    if (requested === "web") {
        return "web";
    }
    return url.pathname.toLowerCase().endsWith(".pdf") ? "pdf" : "web";
}

export function parseCoreDocViewerSource(
    context: Readonly<Record<string, string>> | undefined,
): CoreDocViewerSource | undefined {
    if (!context) {
        return undefined;
    }
    const rawUrl = context["url"]?.trim();
    if (!rawUrl) {
        return undefined;
    }
    let url: URL;
    try {
        url = new URL(rawUrl);
    } catch {
        return undefined;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        return undefined;
    }
    const title = context["title"]?.trim() || url.hostname || "Source";
    return {
        url: url.toString(),
        title,
        kind: inferKind(url, context["kind"]),
    };
}
