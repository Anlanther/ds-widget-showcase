export interface DesignSystemComponentDoc {
    readonly packageName: string;
    readonly className: string;
    readonly selector: string;
}

export interface CustomComponentDoc {
    readonly name: string;
    readonly path: string;
    readonly purpose: string;
}

export interface StoryGuideEntry {
    readonly name: string;
    readonly description: string;
}
