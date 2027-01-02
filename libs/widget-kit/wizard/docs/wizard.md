# Wizard Stepper Dialog

`@widget-kit/wizard` provides a domain-agnostic stepper dialog shell for widget-owned modal workflows.
It composes `ds-dialog`, `ds-stepper`, and `ds-step` from the design system and adds validation-gated navigation, lazy step content, and standard footer actions.

## Exported symbols

- `WkStepperDialog` (`wk-stepper-dialog`) - stepper dialog shell with heading, error banner, lazy step content, and Cancel, Back, Next, and Submit footer actions.
- `WkStepperFlow` - signal-based navigation and validation controller.
- `WkStepContent` (`ng-template[wkStepContent]`) - marks an `ng-template` as the content for one step id.
- `WkStepDefinition` and `WkStepperFlowOptions` - step metadata and flow configuration.

## When to use

- Use for widget-owned modal workflows that guide users through ordered steps with validation, such as order edits, configuration, routing, and report scheduling.
- Use one dialog component per flow and mount it conditionally with `@if` so each open starts with fresh state.

## When not to use

- Use `HostCommandType.WidgetDialogOpen` for another widget presented in a host-owned dialog, as described by ADR 0012.
- Use `ds-tabs` for peer sections or `ds-expansion-panel` for collapsible detail sections instead of a stepper.

## How to use

1. Define `WkStepDefinition[]` with stable ids, labels, optional descriptions, and `validate` callbacks that read the dialog component signals or Signal Forms field state.
2. Create a `WkStepperFlow` with `{ steps: () => this.stepDefinitions(), isDirty?: () => ... }`.
3. Render `wk-stepper-dialog` with `[(open)]`, `heading`, `description`, `flow`, optional `busy` and `error`, and consumer dialog inputs such as `maxWidth` and `beforeClose`.
   `initialWidth` sets the dialog width cap as `min(100vw - 2 * --ds-space-8, initialWidth)` unless `maxWidth` overrides it.
   `layout` defaults to `stacked`; set `layout="rail"` to place vertical steps beside the step content above `md` and pair it with a wide enough `initialWidth`.
4. Supply one `<ng-template wkStepContent="<id>">` per step. Keep step data in the dialog component signals or Signal Forms because inactive templates are destroyed when switching steps.
5. Handle `(submitted)` by calling the domain service, setting `busy`, closing the dialog on success, and setting `error` on failure. Handle `(cancelled)` or `(openChange)` to clear the parent open state.
6. Keep domain service calls in the dialog component. The wizard injects no service, calls no `HttpClient`, and never uses `rxResource`; consumers use `resource()` with `firstValueFrom()` and their domain service.

## Validation behavior

- `WkStepperFlow.isCompleted(stepId)` returns the step validation result and is bound to `ds-step.completed`, so `linear` navigation blocks forward jumps past invalid steps.
- `isInvalid(stepId)` returns true only after the step has been attempted through Next or Submit and its validation fails, and is bound to `ds-step.invalid`.
- Next and Submit stay clickable when not busy so validation errors can surface.
- Back is disabled on the first step, and user close is blocked while `busy` is true or when the consumer `beforeClose` guard returns false.
- The wizard reuses `ds-dialog` focus management, Escape and backdrop behavior, and bottom-sheet presentation below `sm`.
- `ds-stepper` provides keyboard navigation and horizontal scrolling below `md`.
- The rail layout collapses to a stacked single column below `md`.

## Accessibility and test IDs

- The dialog accessible name comes from `heading`.
- Invalid steps expose `aria-invalid` through `DsStep.invalid`.
- Error banners use `role="alert"`.
- Footer actions render `data-test="wkwizard-cancel"`, `wkwizard-back`, `wkwizard-next`, `wkwizard-submit`, and the error banner uses `wkwizard-error`.
- Consumer step content uses the owning widget test-id scope.

## Related

- `@design-system/navigation` `ds-stepper` and `ds-step`
- `@design-system/overlays` `ds-dialog`
- [ADR 0004](../../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md)
- [ADR 0012](../../../../docs/adr/0012-widget-dialogs.md)
