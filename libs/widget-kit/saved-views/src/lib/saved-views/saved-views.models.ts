export interface WkSavedView {
    readonly id: string;
    readonly name: string;
}

export interface WkSavedViewsLimits {
    readonly maxViews: number;
    readonly nameMaxLength: number;
}

export interface WkSavedViewsNameOptions extends WkSavedViewsLimits {
    readonly ignoreId?: string;
}

export type WkSavedViewNameError =
    | "required"
    | "tooLong"
    | "duplicate"
    | "limit";

export interface WkSavedViewsCopy {
    readonly label: string;
    readonly selectPlaceholder: string;
    readonly clearLabel: string;
    readonly saveLabel: string;
    readonly updateLabel: string;
    readonly deleteLabel: string;
    readonly dirtyLabel: string;
    readonly createHeading: string;
    readonly createDescription: string;
    readonly nameLabel: string;
    readonly saveConfirmLabel: string;
    readonly cancelLabel: string;
    readonly deleteHeading: string;
    readonly deleteConfirmLabel: string;
    readonly switchHeading: string;
    readonly switchDescription: string;
    readonly switchConfirmLabel: string;
    readonly nameRequiredError: string;
    readonly nameTooLongError: string;
    readonly nameDuplicateError: string;
    readonly limitReachedError: string;
}

export const WK_SAVED_VIEWS_DEFAULT_LIMITS: WkSavedViewsLimits = {
    maxViews: 25,
    nameMaxLength: 60,
};

export const WK_SAVED_VIEWS_DEFAULT_COPY: WkSavedViewsCopy = {
    label: "Saved view",
    selectPlaceholder: "No saved view",
    clearLabel: "Detach view",
    saveLabel: "Save view",
    updateLabel: "Update view",
    deleteLabel: "Delete view",
    dirtyLabel: "Unsaved changes",
    createHeading: "Save view",
    createDescription: "Save the current state as a new view.",
    nameLabel: "View name",
    saveConfirmLabel: "Save",
    cancelLabel: "Cancel",
    deleteHeading: "Delete view?",
    deleteConfirmLabel: "Delete",
    switchHeading: "Discard unsaved changes?",
    switchDescription:
        "Switching views will discard changes made since the last update.",
    switchConfirmLabel: "Discard and switch",
    nameRequiredError: "Enter a view name.",
    nameTooLongError:
        "View names must be 60 characters or fewer.",
    nameDuplicateError: "A view with this name already exists.",
    limitReachedError:
        "View limit reached. Delete a view before saving a new one.",
};

export function normalizeWkSavedViewName(name: string): string {
    return name.trim();
}

export function validateWkSavedViewName(
    name: string,
    views: readonly WkSavedView[],
    options: Pick<WkSavedViewsNameOptions, "nameMaxLength" | "ignoreId">,
): WkSavedViewNameError | undefined {
    const trimmed = normalizeWkSavedViewName(name);
    if (trimmed.length === 0) {
        return "required";
    }
    if (trimmed.length > options.nameMaxLength) {
        return "tooLong";
    }
    const normalized = trimmed.toLocaleLowerCase();
    if (
        views.some(
            (view) =>
                view.id !== options.ignoreId &&
                view.name.trim().toLocaleLowerCase() === normalized,
        )
    ) {
        return "duplicate";
    }
    return undefined;
}

export function validateWkSavedViewCreation(
    name: string,
    views: readonly WkSavedView[],
    options: WkSavedViewsLimits,
): WkSavedViewNameError | undefined {
    if (views.length >= options.maxViews) {
        return "limit";
    }
    return validateWkSavedViewName(name, views, options);
}

export function defaultWkSavedViewName(
    views: readonly WkSavedView[],
    prefix = "View",
): string {
    const names = new Set(
        views.map((view) => view.name.trim().toLocaleLowerCase()),
    );
    let index = 1;
    while (names.has(`${prefix} ${index}`.toLocaleLowerCase())) {
        index += 1;
    }
    return `${prefix} ${index}`;
}
