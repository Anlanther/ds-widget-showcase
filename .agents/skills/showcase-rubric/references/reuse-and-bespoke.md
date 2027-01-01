# Reuse and Bespoke Logic

Use this reference when auditing duplication, near-duplicate components, reimplemented host behavior or bespoke logic.
Treat findings as candidates with evidence; the developer decides whether to reuse, promote or keep local with a rationale.

## Inventory shared surfaces first

Before accepting new local code, inspect existing shared surfaces:

- `docs/design-system.md` and `libs/design-system/**/src/index.ts` for generic components, tokens, styles and pipes.
- `docs/shared-widget-components.md`, `libs/widget-kit/*/src/index.ts` and `sharedPackages` records in `configuration/projects/*.json` for shared widget components and toolkits.
- `libs/<domain>-service/` for typed domain services and fixtures.
- `libs/interop/docs/message-catalog.md` and host commands for existing message and command contracts.
- `docs/loading-states.md` for shared loading, unavailable, error, empty and retry states.
- `apps/showcase/docs/` for host shell, navigation, notifications, dialogs, state and catalog behavior.

Use `find_path` and `grep` to compare names, selectors, exports and purpose, not only file names.

## Host reimplementation checks

Inspect for local code that duplicates host or shared behavior:

- Custom modal, dialog, sheet, notification, toast, snackbar or popover logic instead of shared design system or host dialog patterns.
- Local access checks using role, group, persona or team names instead of `AccessService`, capabilities or backend decisions.
- `localStorage` for application state, or direct `/api` calls from components instead of documented persistence and service patterns.
- Custom event buses, `window` events or message strings instead of `@interop/interop` and the message catalog.
- Static widget imports, widget kinds or mappings in showcase instead of runtime metadata discovery.
- Local loading, error, empty or retry markup instead of shared patterns.
- Date formatting, timestamps or arithmetic outside `DateService`, or direct Luxon imports.
- Local SCSS recreating tokens, focus rings, surfaces, touch helpers or design system components.

## Similarity checks

- Compare new widget files against sibling widgets and the generated widget structure for copied constants, templates, mocks and styles.
- Compare new local components with design system and widget-kit exports before recommending a new component.
- Compare service fixtures and mock methods with existing domain services and `libs/testing-utils`.
- Compare new constants, message strings and labels with existing constants and the interop catalog.
- Inspect near-duplicate utility files and helper functions with similar names or behavior.

Useful searches include:

```sh
rg -n "new Date|Date\\.now|Date\\.parse|from \"luxon\"|from 'luxon'" apps libs --glob '*.ts'
rg -n "localStorage|sessionStorage|window\\.dispatchEvent|CustomEvent" apps libs --glob '*.ts'
rg -n "showDialog|openDialog|modal|snackbar|toast|Notification" apps/widgets libs/widget-kit --glob '*.ts'
rg -n "role|group|persona|capability" apps/widgets/<domain>/<group>/<widget>/src --glob '*.ts'
```

Inspect matches before reporting; host PKCE uses `sessionStorage` intentionally, and some third-party DOM roles are valid.

## Triage outcomes

For each candidate, choose one outcome and record the evidence and rationale:

- Reuse existing: point to the existing component, service, helper or contract.
- Promote to widget-kit: multiple widgets or domains need the same domain-aware component; use `widget-kit-manager` and record `sharedPackages`.
- Promote to design system: the component is generic UI; use `ds-manager`.
- Move to domain service: the logic is API or data behavior; use `mock-services-manager`.
- Keep local: the behavior is one-off, domain-specific or too coupled to the widget; record the one-line rationale.
- Core request: the needed capability is core-owned and missing; use `references/core-requests.md`.

## Severity and reporting rules

- A duplicated host concern is `REUSE-1`; if it mutates shell or auth state, treat it as a blocker.
- A duplicated shared component or toolkit is `REUSE-2`.
- Duplicated date, formatting, mock, constant, message or style logic is `REUSE-3`.
- Unjustified bespoke logic with no reusable proposal is `REUSE-4`.
- Report candidates with file or line evidence, intended purpose and recommended action; do not mark duplication solely from a name match.
- Do not penalize intentional local code when the rationale is clear and the code does not duplicate a shared capability.
