# Saved Views Widget Kit

`@widget-kit/saved-views` (`libs/widget-kit/saved-views`) owns the shared saved-view presentation and validation for widgets.
Widgets keep their own persisted state slices, domain models, feature gating, and snapshot payloads; this library owns the selector, actions, confirmation dialogs, copy/limit inputs, and pure name/creation validation.

## Models and helpers

- `WkSavedView` is the minimal saved-view shape: a stable `id` and a `name`.
- `WkSavedViewsLimits` carries `maxViews` and `nameMaxLength`.
- `WkSavedViewsCopy` holds every visible and accessible string so widgets keep their own product copy.
- `WK_SAVED_VIEWS_DEFAULT_COPY` and `WK_SAVED_VIEWS_DEFAULT_LIMITS` provide generic defaults.
- `normalizeWkSavedViewName()`, `validateWkSavedViewName()`, `validateWkSavedViewCreation()`, and `defaultWkSavedViewName()` are pure validation and default-name helpers shared with widget state stores.
- `WkSavedViewNameError` is `"required" | "tooLong" | "duplicate" | "limit"`.

## `wk-saved-views`

`WkSavedViews` renders a `ds-select` with clear support, compact `ds-icon-button` Save, Update, and Delete actions, optional dirty and limit hints, and `ds-dialog` create, delete, and dirty-switch confirmations.

Inputs:

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `views` | `readonly WkSavedView[]` (required) | Available saved views. |
| Input | `activeViewId` | `string \| null` | Default `null`; active saved view id. |
| Input | `dirty` | `boolean` | Default `false`; marks the active view as modified. |
| Input | `canCreate` | `boolean` | Default `true`; combines with host feature access and read-only state. |
| Input | `canUpdate` | `boolean` | Default `true`; Update requires an active dirty view. |
| Input | `canDelete` | `boolean` | Default `true`; Delete requires an active view. |
| Input | `atLimit` | `boolean` | Default `false`; disables Save and reports the limit error. |
| Input | `nameMaxLength` | `number` | Default `60`; maximum saved view name length. |
| Input | `defaultNamePrefix` | `string` | Default `View`; prefix for generated default names. |
| Input | `copy` | `WkSavedViewsCopy` | Defaults to `WK_SAVED_VIEWS_DEFAULT_COPY`. |
| Input | `testIdPrefix` | `string` | Default `wk-saved-views`; composes `-controls`, `-select`, `-save`, `-update`, `-delete`, `-dirty`, `-limit`, `-create-dialog`, `-name`, `-create-cancel`, `-create-confirm`, `-delete-dialog`, `-delete-cancel`, `-delete-confirm`, `-switch-dialog`, `-switch-cancel`, and `-switch-confirm` test IDs. |

Outputs:

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Output | `create` | `string` | Trimmed new view name after dialog validation. |
| Output | `update` | `void` | Writes current state back to the active view. |
| Output | `remove` | `string` | Deletes the active view id after confirmation. |
| Output | `activate` | `string \| null` | Switches or detaches the active view after dirty confirmation. |

Selecting another view while `dirty` is true opens the switch confirmation dialog; the selector displays the pending choice until confirmed or cancelled.
Creating a view validates required, maximum length, and duplicate names before emitting `create`; the consumer store still validates again before persisting.
Deleting the active view clears the active selection while the widget keeps its current state.
The component stays presentational: it never injects widget state services or feature access, and the consumer maps outputs to its own store intents.

## Consumers

- `core-filter` uses `WkSavedViews` inside its content header with the `cfilter-snapshot` test ID prefix and its own snapshot copy, limit, and name length.
- Future grid and chart saved-view features can reuse the component and helpers with their own persisted slices and view models.

## Validation

```sh
npm run lint:styles
npx nx run-many -t lint -p widget-kit-saved-views,widgets-core-filter,showcase --skip-nx-cache
npx nx run-many -t build -p widget-kit-saved-views,widgets-core-filter,showcase --skip-nx-cache
npx nx run widgets-core-filter:e2e
```
