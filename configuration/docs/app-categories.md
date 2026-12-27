# App Categories

`configuration/app-categories.json` is the canonical controlled list of app categories shared by reviewed app seeds, the local backend catalog, and showcase.
It also maps each category to a configurable accent palette key used for app card accent lines.

## Schema

| Field                     | Type   | Rules                                                                                                      |
| ------------------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| `schemaVersion`           | number | Must be `1`.                                                                                               |
| `defaultCategory`         | string | Must match one canonical category `label`; the default is `General`.                                       |
| `categories`              | array  | Non-empty list of category entries.                                                                        |
| `categories[].id`         | string | Stable kebab-case identifier, unique across the registry.                                                  |
| `categories[].label`      | string | Canonical category label stored as the app `category` value, unique after trimming and case normalization. |
| `categories[].accentTone` | string | Kebab-case key from the design token `accents` palette.                                                    |

Matching trims surrounding whitespace and compares labels case-insensitively, so `data governance` resolves to `Data Governance`.
The stored and returned category value is always the canonical `label`.

## Categories

| ID                | Canonical label   | Accent tone |
| ----------------- | ----------------- | ----------- |
| `analytics`       | `Analytics`       | `cyan`      |
| `workflow`        | `Workflow`        | `amber`     |
| `reporting`       | `Reporting`       | `blue`      |
| `data-governance` | `Data Governance` | `teal`      |
| `finance`         | `Finance`         | `green`     |
| `risk`            | `Risk`            | `red`       |
| `people`          | `People`          | `pink`      |
| `portfolio`       | `Portfolio`       | `indigo`    |
| `regulatory`      | `Regulatory`      | `violet`    |
| `research`        | `Research`        | `sky`       |
| `trading`         | `Trading`         | `orange`    |
| `treasury`        | `Treasury`        | `emerald`   |
| `messaging`       | `Messaging`       | `magenta`   |
| `developer-tools` | `Developer tools` | `purple`    |
| `assistant`       | `Assistant`       | `rose`      |
| `general`         | `General`         | `neutral`   |

`General` is the default category and maps to the neutral accent, which also acts as the fallback when an app category or accent key is missing or unknown.
Accent keys are generic palette names from `libs/design-system/tokens/themes/*.json`, not business category names.

## Consumers

- [tools/projects/records/app-categories.mjs](../../tools/projects/records/app-categories.mjs) loads and validates the registry, resolves canonical labels, and is shared by seed validation, the local backend, and `projects:check`.
- [tools/projects/records/app-seeds.mjs](../../tools/projects/records/app-seeds.mjs) requires each reviewed `configuration/apps/<workflow-id>/app.json` category to match a canonical label and stores the canonical label.
- [tools/local-backend/catalog.mjs](../../tools/local-backend/catalog.mjs) rejects unknown create and update categories with `400`, canonicalizes matching input, and normalizes legacy stored categories to a canonical label or the default category instead of dropping apps.
- `GET /api/app-categories` returns `{ schemaVersion, defaultCategory, categories }` to the signed-in showcase session.
- Showcase loads the endpoint through the route-scoped `AppCategoriesStore` and uses it for the app editor category select and app card accent resolution.

## Change procedure

1. Edit `configuration/app-categories.json` to add, rename, or remap a category.
2. Keep `id` and `label` labels unique, use kebab-case `id` and `accentTone` values, and keep `defaultCategory` pointing at an existing label.
3. When a new `accentTone` key is required, add it to every token library in `libs/design-system/tokens/themes/` with matching `dark.accents` keys and run `npx nx run design-system-tokens:generate`.
4. Update reviewed app seeds, tests, and any documentation that lists categories or accent mappings.
5. Run `npx nx run projects:check`, `npx nx run projects:test`, `npx nx run local-backend:test`, and `npx nx run design-system-tokens:check-generated`.
6. Call `POST /api/dev/reset` or delete `tmp/local-backend/state.json` and restart the local backend when changed seeds or legacy state normalization must be picked up.

See [ADR 0002](../../docs/adr/0002-design-system-tokens-styling-and-accents.md) for the decision, [design-system-tokens.md](../../libs/design-system/tokens/docs/design-system-tokens.md) for the accent palette and `--ds-accent-width`, and [local-backend.md](../../tools/local-backend/docs/local-backend.md) for endpoint and validation behavior.
