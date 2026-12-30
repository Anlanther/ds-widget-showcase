export interface DsCitationMetaItem {
    readonly label: string;
    readonly value: string;
}

export interface DsCitationPreview {
    readonly title?: string;
    readonly kind?: string;
    readonly icon?: string;
    readonly description?: string;
    readonly snippet?: string;
    readonly metadata?: readonly DsCitationMetaItem[];
}

export interface DsCitationPreviewContext {
    readonly $implicit: DsCitationPreview | undefined;
}
