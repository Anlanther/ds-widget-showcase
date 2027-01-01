# Mockup and Handoff

Use this reference when generating a showcase review mockup under `/demo`, iterating on an existing mockup, or implementing an approved mockup from `/demo`.
A mockup is a local approval artifact and acceptance reference, never a source file.
`/demo` is ignored by Git; mockups are never committed or indexed, committed docs and source code never link to or depend on their files, and `showcase-rubric` does not audit them.

## Inputs and outputs

- Input: an external HTML prototype, workflow prompt, existing app change the user wants reviewed visually, or an existing `/demo/<slug>/index.html` draft.
- Outputs: `/demo/<slug>/index.html`, `/demo/<slug>/generated.html` and `/demo/<slug>/handoff.md`.
- Use the proposed or existing app slug for `<slug>`; ask when it is not obvious.
- The canonical machine-readable brief is a `<script type="application/json" id="showcase-handoff">` block embedded in `index.html`.
- `handoff.md` is the readable mirror of that brief; keep both in sync.
- Read only the skill references the mockup touches: `references/platform-mapping.md`, `references/gap-analysis.md`, `references/layout-rules.md`, `references/widget-selection.md`, `references/permissions-and-identity.md` and `references/interop-and-channels.md`.
- Read `libs/design-system/tokens/tokens.css` for current token values, `configuration/widgets/*.json` and relevant widget metadata for existing widget types, and `libs/interop/docs/message-catalog.md` when the mockup implies cross-widget messages.

## Reviewer-facing mockup

Build the mockup as a single self-contained HTML file that opens from `file://` with no build step and no network access.

- Inline all CSS, JavaScript and SVG.
- Do not load external fonts, icons, stylesheets, scripts, images or telemetry.
- Show a small visible preview notice: this is a mockup with mock data, not the live product.
- Keep reviewer copy in clear markup or an obviously marked copy block so non-technical reviewers can edit text without reading scripts.
- Use synthetic data only; never embed secrets, tokens, personal data or internal-only links.
- Present interactions as preview-only and list them in the handoff brief.

### Showcase shape

Approximate how the requirement would appear in showcase instead of restyling the source HTML.

- Showcase shell: approximate host-owned chrome such as the top bar, workspace navigation, notifications, dialogs and user area, and label it as a host-owned approximation in comments and in the brief.
- Do not fake authentication or present a live role switch as supported behavior; record it as a mock-only affordance or a GAP.
- Workspaces: use showcase workspace semantics from `references/platform-mapping.md` and layout from `references/layout-rules.md`, including the 12-column grid, widget sizing heuristics, fit or scroll layout mode and compact full-width stack below 900 pixels.
- Widgets: show widget frames with titles and realistic content; reuse existing widget names and capabilities where they fit, and label placeholders for new widgets in the brief.
- Tokens: use values from `libs/design-system/tokens/tokens.css` for surfaces, text, borders, accents, status colors and focus rings; do not invent a separate palette.
- States: show loading, empty, error and retry states where they affect the review, and approximate readOnly, locked and hidden access states.
- Interop and host behavior: simulated event logs, toasts, navigation and dialogs map to message intents, host commands or GAPs in the brief.
- Accessibility and mobile: use semantic landmarks, labels, visible keyboard focus, touch-sized controls and a layout that works at compact width.

## Reviewer and implementer content

Keep the reviewer view clean and put implementation detail in the handoff brief.

- The reviewer view may show the preview notice, mock data, visible states and a short note about unsupported behavior when the review depends on it.
- The brief records mapping, mock-only affordances, GAPs and acceptance criteria.
- Never present an unsupported platform capability as working production behavior; list it as mock-only with a disposition.

## Handoff brief

Use `templates/mockup-handoff.md` for the readable sidecar and embed the same data as JSON in `index.html`.
Record at least these fields:

- `schemaVersion`, `generatedAt` and `source`: kind (HTML, prompt, existing app or mockup), path and hash.
- `app`: slug, name and proposed owner project.
- `workspaces`: stable temp key, label, `layoutMode` and widget keys in display order.
- `widgets`: temp key, name, source (existing or new), existing widget type when reused, purpose, default columns and rows, `publishes`, `subscribes`, data entities and shared component candidates.
- `entities`: entity name, proposed service and sensitivity.
- `interop` and `hostCommands`: intent, candidate type or wire value, identifier payloads, publishers and subscribers.
- `permissions`: persona, app access, workspace access, widget access and capabilities.
- `mockOnly`: feature, disposition (platform feature, GAP or drop) and GAP ID when applicable.
- `gaps`: ID, requirement, classification, owner skill and status, using the `references/gap-analysis.md` taxonomy.
- `acceptance`: verifiable criteria visible in the mockup.

Precedence rule:

- The visible mockup and copy are authoritative for approved requirements.
- The brief is authoritative for structural mapping.
- If they conflict, raise the conflict with the user instead of choosing silently.

## Iteration and regeneration

- `/demo/<slug>/generated.html` is the untouched baseline from the last generation.
- `/demo/<slug>/index.html` is the user-owned draft after first generation.
- On a revision request, diff `generated.html` against `index.html` before writing.
- If they match, regenerate both files and refresh the brief.
- If they differ, ask whether to merge into `index.html`, write a new version or discard edits; never overwrite manual edits silently.
- After a structural edit during review, flag affected brief fields as stale and reconcile them during implementation.

## Implement an approved mockup

1. Read `/demo/<slug>/index.html`, its embedded `#showcase-handoff` brief and `handoff.md`.
2. If the brief is missing or malformed, reconstruct it from the mockup and ask the user to confirm it before planning.
3. Re-verify the brief against the live widget inventory, message catalog, services, policies, tokens and layout rules.
4. Reconcile review edits: compare the mockup with `generated.html` and the brief, and record changed copy, added or removed widgets and changed assumptions.
5. Produce the App Plan or Change Plan and GAP register with the normal templates, carrying mockup GAP IDs and listing mock-only affordances with their disposition.
6. Ask for confirmation before any source-controlled edit.
7. Implement through the owning skills; use the mockup as the acceptance reference.
8. Never copy mockup HTML, CSS or scripts into showcase and never import from `/demo`.
9. Update the app doc, validate and run `showcase-rubric` on the implemented change; `showcase-rubric` does not audit the mockup itself.

## Mockup checklist

Check the mockup before presenting it or using it for implementation:

- Single self-contained file, offline, no network requests and no external assets.
- Preview notice present; synthetic data only; no secrets or personal data.
- Host chrome labeled as host-owned approximation; no fake auth or live role switching.
- Token-driven surfaces and text from `libs/design-system/tokens/tokens.css`.
- Compact mobile layout below 900 pixels and accessible names and focus.
- Existing widgets reused or new widget placeholders labeled in the brief.
- Visibility, locked and readOnly approximations recorded; UI hiding is not security.
- Interop and host behavior mapped to messages, host commands or GAPs.
- Mock-only items and GAPs recorded with dispositions and owner skills.
- Embedded JSON parses and matches `handoff.md`.
- Provenance, `generated.html` baseline and manual edit state recorded.

Use these rubric rule IDs as checks without running `showcase-rubric` on the mockup:

- `UI-1` to `UI-4` for design system reuse, tokens, compact mobile and accessibility.
- `REUSE-1` and `REUSE-2` for host chrome approximation and widget reuse.
- `ACCESS-1` for visibility-only permissions and no hardcoded role logic.
- `STATE-3` and `STATE-4` for state ownership and shared loading, empty and error patterns.
- `INTEROP-1` and `INTEROP-2` for typed messages and host commands.
- `COMPOSE-1` and `COMPOSE-2` for stable workspace keys, widget order and GAP recording.
- `DOC-3` for app doc and GAP register updates at implementation time.

## Boundaries

- Do not add mockup files to Git, docs indexes or ownership records.
- Do not link to or depend on files under `/demo` from committed docs, app documents or source code.
- Do not treat mockup markup, CSS or scripts as implementation code.
- Do not run `showcase-rubric` on the mockup; run it on the implemented showcase change.
- Do not implement platform gaps automatically; keep them in the GAP register with confirmation status.
