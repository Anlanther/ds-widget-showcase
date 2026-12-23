# Testing Conventions

Showcase and widget templates expose stable `data-test` attributes for Playwright locators.
The full rule set lives in [.github/instructions/test-ids-instructions.md](../.github/instructions/test-ids-instructions.md); this document summarizes the convention and Playwright usage.

## Test attribute format

Use one attribute, `data-test`, with lowercase kebab-case values:

```html
data-test="<scope>-<target>"</target></scope>
```

- `<scope>` is a globally distinct owner ID of at most 10 characters.
- `<target>` is the element purpose or a stable model key, never an index, count, or visible text.
- Repeated components and widgets are scoped by an ancestor test ID rather than globally unique nested values.

## Scope IDs

| Scope        | Owner                                              |
| ------------ | -------------------------------------------------- |
| `shell`      | Showcase shell, tabs, user menu, help, lock status |
| `notif`      | Notification center and notification panel         |
| `auth`       | Authorize and auth callback pages                  |
| `apps`       | Apps directory                                     |
| `my-apps`    | My Apps page                                       |
| `app-card`   | App card component                                 |
| `appedit`    | App editor dialog                                  |
| `workspace`  | Workspace page                                     |
| `wmenu`      | Widget menu                                        |
| `wsidebar`   | Workspace sidebar                                  |
| `wsgrid`     | Workspace grid and Gridster host                   |
| `wsedit`     | Workspace editor dialog                            |
| `wgedit`     | Widget editor dialog                               |
| `channel`    | Channel selector                                   |
| `widget`     | Remote widget wrapper                              |
| `wframe`     | Shared widget frame                                |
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

Add a new short alias to the table when a new owner needs one, keeping it at most 10 characters.

## Placement

- Put `data-test` on the interactive or asserted element.
- Do not assert visibility on `data-test` hosts that use `display: contents`, such as `ds-dialog`; locate open dialogs by role and heading instead.
- For design system components, place `data-test` on the component host; scope to an inner native control when needed.
- Widget root components set `data-test="<scope>-root"` in component host metadata and annotate `app-widget-frame` with `data-test="wframe-root"`.
- `ds-tabs` and `ds-nav-list` accept a `testId` on each tab or nav item so dynamic entries render `data-test` on the interactive button.
- Keep accessibility names and roles unchanged; `data-test` is additive.

## Playwright configuration

Root and widget Playwright configs set `use.testIdAttribute: "data-test"`, so tests use `getByTestId` directly:

```ts
await page.getByTestId("apps-directory").getByTestId("app-card-orders").click();
await page.getByTestId("wmenu-add-core-grid").click();
await page.getByTestId("sconsole-message").locator("input").fill("Hello");
```

Prefer `getByTestId` for application and widget elements. Keep role locators for overlay options and third-party DOM such as AG Grid and Gridster internals.

## Mobile coverage

`tests/mobile.spec.ts` runs the showcase flows at phone portrait (`390 × 844`) and landscape (`844 × 390`) viewports with touch and mobile emulation.
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, and existing app, auth, and dialog elements.
Compact workspace assertions in `tests/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
