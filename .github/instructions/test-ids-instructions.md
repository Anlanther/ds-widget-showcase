Add stable `data-test` attributes to showcase and widget templates so Playwright locators are short, unique, and independent of visible text.

## Attribute and value format

Use one attribute, `data-test`, with values in lowercase kebab-case:

```html
data-test="<scope>-<target>"</target></scope>
```

- `<scope>` identifies the owning shell area, showcase feature, shared shell, or widget. It is globally distinct and at most 10 characters long.
- `<target>` identifies the element purpose or stable item key, such as `heading`, `empty-state`, `open-button`, `save-button`, `input-title`, `row-<stable-id>`, `tab-<stable-id>`, or `option-<stable-id>`.
- Values are stable strings. Never include indexes, counts, visible text, or localized copy.
- List items append a stable model ID or enum key in kebab-case, for example `app-card-orders` or `wmenu-add-core-grid`.
- A component template uses unique values for its own elements. When the same component or widget renders multiple times, scope tests with an ancestor test ID instead of making every nested value globally unique.

## Scope table

Use the existing scope for an owner. Add a new short alias to this table when an owner needs one and keep it at most 10 characters.

| Scope        | Owner                                              |
| ------------ | -------------------------------------------------- |
| `shell`      | Showcase shell, tabs, user menu, help, lock status |
| `notif`      | Notification center and notification panel         |
| `auth`       | Authorize and auth callback pages                  |
| `apps`       | Apps page, Directory view, and view tabs           |
| `my-apps`    | My apps view                                       |
| `app-card`   | App card component                                 |
| `appedit`    | App editor dialog                                  |
| `workspace`  | Workspace page                                     |
| `wmenu`      | Widget menu                                        |
| `wsidebar`   | Workspace sidebar                                  |
| `wsgrid`     | Workspace grid and Gridster host                   |
| `wsedit`     | Workspace editor dialog                            |
| `wgedit`     | Widget editor dialog                               |
| `wdialog`    | Host-owned widget dialog host and content          |
| `channel`    | Channel selector                                   |
| `widget`     | Remote widget wrapper and unavailable placeholder  |
| `wframe`     | Shared widget frame                                |
| `wgrid`      | Shared widget-kit grid cells, tooltips, overlays   |
| `wkchart`    | Shared widget-kit chart component                  |
| `core-grid`  | Core Grid widget                                   |
| `core-chart` | Core Chart widget                                  |
| `cfilter`    | Core Filter widget                                 |
| `sendmsg`    | Send Message widget                                |
| `recvmsg`    | Receive Message widget                             |
| `msglog`     | Message Logger widget                              |
| `sconsole`   | Showcase Console widget                            |
| `core-chat`  | Core Chat widget                                   |
| `wkchat`     | Shared widget-kit chat components                  |
| `secsearch`  | Security Search research widget                    |
| `credrat`    | Credit Ratings research widget                     |
| `pfexpo`     | Portfolio Exposure widget                          |
| `ordblot`    | Order Blotter trading execution widget             |
| `composer`   | Compositions page, list and toolbar                |
| `compedit`   | Composition editor and placements                  |
| `compcat`    | Composition catalogue search and results           |
| `compimp`    | Composition import dialog                          |
| `compexp`    | Composition export dialog                          |
| `lifecycle`  | Widget Lifecycle console page                      |

## Placement rules

- Put `data-test` on the interactive or asserted element, not an unrelated wrapper.
- Do not assert visibility on a `data-test` host that uses `display: contents`, such as `ds-dialog`, `wdialog-root`, or dialog wrapper components; locate the open dialog by role with its heading, for example `getByRole("dialog", { name: "Create app" })` or `getByRole("dialog", { name: "Order ORD-2026-1001" })`, or target elements inside it.
- Locate widget dialog resize controls by their accessible separator names, such as `Resize dialog width`, `Resize dialog height`, and `Resize dialog width and height`; locate window frame controls (`wframe-move`, `wframe-maximize`, `wframe-close`) and maximize, restore, and close actions by their accessible button labels.
- Keep `wdialog-content` on the remote widget mount inside the dialog window and `wframe-root` on the host-owned frame root.
- For a design system component, place `data-test` on the component host. When the test must interact with an inner native control, scope from that host, for example `page.getByTestId("sconsole-message").locator("input")`.
- Keep `role`, `aria-label`, and visible text intact. `data-test` is additive and does not replace accessibility names.
- Widget components set their content root test ID through the component host metadata using `<scope>-root`; the host-owned frame carries `data-test="wframe-root"` and widget content uses `app-widget-content`.
- `ds-tabs` and `ds-nav-list` items accept an optional `testId`, and `ds-button-toggle-group` options accept an optional `testId`; set it from the owner so tabs, navigation entries, and toggle options render `data-test` on their interactive buttons. Interact with those test IDs directly instead of using a nested `button` locator.
- Dynamic keys use stable model IDs, slugs, or metadata types, never array indexes.
- Use `widget-unavailable` for the disabled or unavailable widget placeholder so release and disable tests can assert it without matching visible text.
- Release, rollback and availability checks without a UI assert the stable local backend paths, project IDs, release IDs and widget types directly instead of adding selectors to non-user-facing controls.
- Composition authoring tests use stable workflow IDs, widget types and placement IDs in `composer-*`, `compedit-*`, `compcat-*`, `compimp-*` and `compexp-*` test IDs, never list indexes or visible copy for list items.

## Playwright usage

Playwright configs set `testIdAttribute: "data-test"` in `use`, so tests use `getByTestId` directly.
Place new specs in the concern folders and register them in the owning project record's `e2eSuites` following [testing.md](../../docs/testing.md):

```ts
await page.getByTestId("apps-directory").getByTestId("app-card-orders").click();
await page.getByTestId("wmenu-add-core-grid").click();
await page.getByTestId("sconsole-message").locator("input").fill("Hello");
```

Prefer `getByTestId` for application and widget elements. Keep role locators for overlay options and third-party internals that do not expose a `data-test` attribute.
