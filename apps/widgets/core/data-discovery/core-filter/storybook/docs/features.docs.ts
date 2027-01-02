export const FEATURES: readonly string[] = [
    "Adds and removes country, date, industry, company, and rating filters in stacked or horizontal layouts.",
    "Saved snapshot controls, add filter, clear all, and the layout toggle sit in the widget frame header for both modes, with a headerless strip fallback when the host hides the frame header.",
    "Horizontal mode renders filters as wrapping tiles with preconfigured per-filter min and max sizes and stacks them full width at narrow container widths.",
    "The layout mode persists per placement under the layout widget state slice with schema version 1, while filter and snapshot state stay unchanged.",
    "Country uses a multiple select, date a ds-datepicker, industry and company autocompletes, and rating three ds-toggle switches.",
    "Country and industry options load from the shared CoreDemoService per active filter, with independent loading, error, and retry states.",
    "Company selections appear as removable ds-chip entries and are excluded from autocomplete suggestions.",
    "Active filter count, footer summary, and Broadcast filters enablement derive from the store state.",
    "Broadcast filters publishes an InteropMessageType.Info summary on the app channel and emits a notify host action.",
    "Persisted filter state survives reload through PersistedWidgetState with host seed and default fallback.",
    "Saved filter snapshots persist per placement under the snapshots key and use the shared WkSavedViews component from @widget-kit/saved-views for create, switch, update, delete, and detach actions.",
    "Admin-controlled saveStates feature permissions hide or disable snapshot actions and are enforced by the local backend.",
];
