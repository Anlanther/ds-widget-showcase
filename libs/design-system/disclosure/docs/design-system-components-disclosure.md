# Design System Disclosure Components

The `@design-system/disclosure` package exports the accordion and expansion panel components.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Public API

`src/index.ts` re-exports the following public symbols:

- `DsAccordion` - accordion component (`ds-accordion`).
- `DsExpansionPanel` - expansion panel component (`ds-expansion-panel`).
- `DsExpansionPanelAction` - header action directive (`[dsExpansionPanelAction]`).
- `DsExpansionPanelVariant` - variant type `"default" | "flat" | "outlined"`.

`DS_ACCORDION` and `DsAccordionCoordinator` in `accordion.token.ts` are the internal coordination contract between the accordion and its panels, and they are not re-exported from `src/index.ts`.

```ts
import { DsAccordion, DsExpansionPanel } from "@design-system/disclosure";
```

## Components

### `ds-accordion`

Container that coordinates the expanded state of its projected `ds-expansion-panel` children.

#### When to use

- Use to coordinate two or more `ds-expansion-panel` sections, including single-open and multiple-open disclosure groups.

| Kind  | Name    | Type      | Notes                                                                                |
| ----- | ------- | --------- | ------------------------------------------------------------------------------------ |
| Input | `multi` | `boolean` | Default `false`; when `false`, expanding a panel collapses any other expanded panel. |
| Input | `size`  | `DsSize`  | Inherits surrounding density when omitted; sets `data-ds-density` on the host.       |

The accordion projects its children through the default `<ng-content />` slot.
It queries `DsExpansionPanel` content children and provides itself as `DS_ACCORDION`.
When `multi` is `false`, `onPanelExpanded(panel)` sets `expanded` to `false` on every other expanded panel.
The accordion exposes no outputs of its own.

### `ds-expansion-panel`

Collapsible panel with a titled header, optional leading icon, optional header action slot, and a collapsible body region.

`DsExpansionPanelVariant` is `"default" | "flat" | "outlined"`.
`DsExpansionPanelAction` is an attribute directive with selector `[dsExpansionPanelAction]` used to mark header action content.

#### When to use

- Use for collapsible sections such as settings groups, FAQs, and progressive disclosure of detail content; wrap panels in `ds-accordion` when only one panel should be open at a time.

| Kind   | Name         | Type                      | Notes                                                                                 |
| ------ | ------------ | ------------------------- | ------------------------------------------------------------------------------------- |
| Input  | `title`      | `string` (required)       | Header title text.                                                                    |
| Input  | `subtitle`   | `string \| undefined`     | Optional secondary header text rendered when provided.                                |
| Input  | `icon`       | `string \| undefined`     | Optional leading icon name rendered through `ds-icon`.                                |
| Input  | `expanded`   | `boolean` (two-way)       | Default `false`; supports `[(expanded)]`.                                             |
| Input  | `disabled`   | `boolean`                 | Default `false`; disables the trigger button and blocks `toggle()` and `expand()`.    |
| Input  | `hideToggle` | `boolean`                 | Default `false`; hides the trailing chevron icon.                                     |
| Input  | `variant`    | `DsExpansionPanelVariant` | Default `default`; sets `data-variant` on the panel section.                          |
| Input  | `size`       | `DsSize`                  | Inherits surrounding density when omitted; sets `data-ds-density` on the host.        |
| Output | `opened`     | `void`                    | Emitted when the panel changes from collapsed to expanded through its methods.        |
| Output | `closed`     | `void`                    | Emitted when the panel changes from expanded to collapsed through its methods.        |
| Output | `toggled`    | `boolean`                 | Emitted with the new expanded state when the panel state changes through its methods. |

The component exposes `toggle()`, `expand()`, and `collapse()` methods.
`toggle()` and `expand()` do nothing while `disabled` is `true`, while `collapse()` does not check `disabled`.
State changes emit `opened`, `closed`, and `toggled` only when the expanded value actually changes.
Expanding a panel notifies the surrounding accordion coordinator through `DS_ACCORDION`.

Projection slots:

- The default `<ng-content />` slot renders inside the panel body.
- `[dsExpansionPanelAction]` renders in the header action area beside the trigger when matching content is present.

Accessibility and interaction:

- The header trigger is a native `button` with `type="button"`, `aria-expanded`, `aria-controls`, and the `disabled` binding.
- The content region uses `role="region"`, `aria-labelledby` pointing at the trigger id, and `hidden` while collapsed.
- Trigger and content ids are generated from a per-instance fallback id.
- The optional leading icon and the trailing `chevron-down` icon are marked `aria-hidden="true"`.
- The trailing chevron receives an expanded class while `expanded` is `true`.
- The panel section reflects state through `data-variant`, `data-expanded`, and `data-disabled` attributes.
- The header trigger uses a touch-sized hit area on coarse pointers, and hover styling is gated behind `hover: hover` so taps do not leave sticky hover states.
