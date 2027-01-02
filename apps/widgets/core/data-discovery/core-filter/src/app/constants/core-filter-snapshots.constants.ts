export const CORE_FILTER_SNAPSHOTS_STATE_KEY = "snapshots";

export const CORE_FILTER_SNAPSHOTS_SCHEMA_VERSION = 1;

export const CORE_FILTER_SNAPSHOT_LIMIT = 25;

export const CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH = 60;

export const CORE_FILTER_FEATURE_SAVE_STATES = "saveStates";

export const CORE_FILTER_SNAPSHOT_COPY = {
    label: "Saved snapshot",
    selectPlaceholder: "No saved snapshot",
    clearLabel: "Detach snapshot",
    saveLabel: "Save snapshot",
    updateLabel: "Update snapshot",
    deleteLabel: "Delete snapshot",
    dirtyLabel: "Unsaved changes",
    createHeading: "Save snapshot",
    createDescription: "Save the current filters as a new snapshot.",
    nameLabel: "Snapshot name",
    saveConfirmLabel: "Save",
    cancelLabel: "Cancel",
    deleteHeading: "Delete snapshot?",
    deleteConfirmLabel: "Delete",
    switchHeading: "Discard unsaved changes?",
    switchDescription:
        "Switching snapshots will discard filter changes made since the last update.",
    switchConfirmLabel: "Discard and switch",
    nameRequiredError: "Enter a snapshot name.",
    nameTooLongError: `Snapshot names must be ${CORE_FILTER_SNAPSHOT_NAME_MAX_LENGTH} characters or fewer.`,
    nameDuplicateError: "A snapshot with this name already exists.",
    limitReachedError:
        "Snapshot limit reached. Delete a snapshot before saving a new one.",
} as const;
