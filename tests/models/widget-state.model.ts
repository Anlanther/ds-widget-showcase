export interface WidgetStateEntry {
    readonly schemaVersion?: number;
    readonly state?: {
        readonly messages?: readonly { readonly text?: string }[];
        readonly activeFilters?: {
            readonly country?: readonly string[];
        };
        readonly snapshots?: readonly { readonly name?: string }[];
        readonly activeSnapshotId?: string | null;
        readonly mode?: string;
        readonly pointVisibility?: Readonly<Record<string, boolean>>;
    };
}

export interface WidgetStateSnapshotPayload {
    readonly view?: {
        readonly columnVisibility?: {
            readonly hiddenColIds?: readonly string[];
        };
        readonly pagination?: unknown;
    };
    readonly columnDefinitions?: readonly {
        readonly id: string;
        readonly header: string;
    }[];
}

export interface WorkspaceWidgetEntry {
    readonly type?: string;
    readonly frame?: {
        readonly hideHeader?: boolean;
        readonly transparentBackground?: boolean;
    };
    readonly metadata?: {
        readonly uuid?: string;
    };
}
