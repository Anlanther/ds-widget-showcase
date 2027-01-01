# Design System Display and Feedback Components

These are the display, status, and feedback components exported by `@design-system/ui`.
Shared conventions and core primitives live in [design-system-components.md](./design-system-components.md), container components live in [design-system-components-containers.md](./design-system-components-containers.md), and chat primitives live in [design-system-components-chat.md](./design-system-components-chat.md).

Every component on this page except `[dsRipple]` accepts the `size` input of type `DsSize`, which applies a local density scale and inherits the surrounding density when omitted.
Inputs are Angular signal inputs; defaults are stated per row.

## Components

### `ds-icon-tile`

Tone-colored square or circular icon container built on `ds-icon`.

#### When to use

- Use to give an icon visual emphasis in headers, cards, empty states, and metric contexts.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `icon` | `string` (required) | Icon registry key. |
| Input | `tone` | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `primary`; uses shared tone tokens. |
| Input | `scale` | `sm \| md \| lg` | Default `md`; maps to control height, 1.5x base size, and 2x base. |
| Input | `label` | `string` | Adds `role="img"` and an accessible label; hidden otherwise. |

### `ds-empty-state`

Centered empty, loading, or error state with optional icon tile, heading, description, and projected actions.

#### When to use

- Use when a collection, widget, or page section has no data, is loading, or cannot show content.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `loading` | `boolean` | Default `false`; renders `ds-spinner` instead of the icon tile. |
| Input | `loadingLabel` | `string` | Default `Loading`; accessible label for the spinner. |
| Input | `icon` | `string` | Optional icon shown in a large `ds-icon-tile`. |
| Input | `tone` | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `neutral`; controls the icon tile tone. |
| Input | `heading` | `string` | Optional heading rendered as `h2`. |
| Input | `description` | `string` | Optional supporting text. |
| Input | `framed` | `boolean` | Default `false`; adds the dashed border and surface background. |
| Input | `fill` | `boolean` | Default `false`; stretches to fill a flex parent with scrolling if needed. |

Projected content renders as the centered action area and is hidden when empty.
Full-body widget states set both `fill` and `framed`; see [loading-states.md](../../../../docs/loading-states.md).

### `ds-banner`

Inline status or alert callout with an optional icon, content, and action slot.

#### When to use

- Use for persistent inline feedback, validation summaries, or contextual notices that sit within page or widget content.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `tone` | `info \| success \| warning \| danger` | Default `info`; uses subtle, border, and foreground tone tokens. |
| Input | `icon` | `string` | Optional leading icon. |
| Input | `role` | `status \| alert \| note` | Default `status`. |

Use the `dsBannerAction` directive on projected action controls.

### `ds-page-header`

Page or section heading group with a description and end-aligned projected content.

#### When to use

- Use at the top of a page or major section for the primary heading, supporting description, and summary or action content.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `heading` | `string` (required) | Rendered as `h1`, `h2`, or `h3` based on `level`. |
| Input | `headingId` | `string` | Optional id for the heading element. |
| Input | `description` | `string` | Optional supporting paragraph. |
| Input | `level` | `1 \| 2 \| 3` | Default `1`; selects the heading tag and size. |

Projected content renders on the end side for summaries, badges, and actions.

### `ds-progress`

#### When to use

- Use for determinate task or upload progress and indeterminate busy states that need a visible progress bar.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `value` | `number` | Default `0`; clamped between `0` and `max`. |
| Input | `max` | `number` | Default `100`. |
| Input | `label` | `string` | Header label; also used as a fallback `aria-label`. |
| Input | `showValue` | `boolean` | Displays the rounded percentage. |
| Input | `variant` | `primary \| success \| warning \| danger` | Default `primary`. |
| Input | `indeterminate` | `boolean` | Animates an indeterminate fill and omits `aria-valuenow`. |
| Input | `ariaLabel` | `string` | Accessible label for the progressbar. |

### `ds-ripple`

Attribute directive `[dsRipple]` that renders a pointer-triggered ripple animation on its host.

#### When to use

- Use to add press feedback to interactive hosts such as buttons and icon buttons.

| Kind | Name | Type | Notes |
| --- | --- | --- | --- |
| Input | `dsRippleDisabled` | `boolean` | Default `false`; disables ripple creation. |
| Input | `dsRippleCentered` | `boolean` | Default `false`; originates the ripple from the host center. |
| Input | `dsRippleUnbounded` | `boolean` | Default `false`; enlarges the ripple beyond the host bounds. |
| Input | `dsRippleClip` | `boolean` | Default `true`; sets `overflow: hidden` on the host when needed. |
| Input | `dsRippleColor` | `string` | Optional CSS colour; defaults to the host `currentColor`. |
| Input | `dsRippleRadius` | `number` | Optional radius in pixels; overrides the computed ripple size. |

The directive spawns a ripple on `pointerdown`, and from the center on Enter or Space.
It skips ripples when disabled, when the host is disabled, or when `prefers-reduced-motion: reduce` is active.
It reads `--ds-motion-duration-normal` and `--ds-motion-easing-standard` from the host for animation timing.
