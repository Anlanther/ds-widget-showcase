function storybookDocumentUrl(name: string): string {
    if (typeof document !== "undefined") {
        return new URL(name, document.baseURI).toString();
    }
    return `http://localhost:4500/${name}`;
}

export const CORE_DOC_VIEWER_PDF_CONTEXT: Readonly<Record<string, string>> = {
    url: storybookDocumentUrl("index.json?view=pdf"),
    title: "Mock source document",
    kind: "pdf",
};

export const CORE_DOC_VIEWER_WEB_CONTEXT: Readonly<Record<string, string>> = {
    url: storybookDocumentUrl("index.json?view=web"),
    title: "Workspace reference page",
    kind: "web",
};

export const CORE_DOC_VIEWER_INVALID_CONTEXT: Readonly<Record<string, string>> =
    {
        url: "javascript:alert('invalid')",
        title: "Invalid source",
    };
