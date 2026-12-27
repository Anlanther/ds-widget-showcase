# Mobile and Touch Instructions

Applies to UI components, overlays, forms, widgets, showcase, and any styling or interaction code that can be seen or used on phones and tablets.

## Tokens and Sass helpers

- Use `--ds-touch-target-min` (44px) for coarse-pointer hit areas, and use `ds.touch-target`, `ds.touch-target-square`, or `ds.touch-hit-area` instead of fixed mobile dimensions.
- Apply `ds.form-text-size` to text inputs and native selects so text is at least `--ds-form-font-size-min` (16px) on coarse pointers and below `sm`.
- Gate hover-only styling inside `ds.hover-capable`, and use `ds.pointer-coarse` instead of raw pointer or hover media queries.
- Keep active, focus, and selected states outside hover-only blocks so touch users still see them.
- Use `ds.breakpoint-down` and `ds.breakpoint-up` with the shared breakpoints `sm` 520px, `md` 720px, and `lg` 900px.
- Use `ds.safe-area-offset`, `ds.safe-area-padding-bottom`, and `ds.safe-area-padding-top` for full-bleed and bottom-anchored surfaces.
- Use `100dvh` for full-height mobile layouts and add an `@supports (height: 100dvh)` fallback instead of declaring a duplicate fixed-height property.

## Responsive behavior

- In TypeScript, use `DS_BREAKPOINTS`, `dsBreakpointDownQuery`, and `dsBreakpointUpQuery` from `@design-system/tokens`, and `DsMediaQueryService.matches(query)` from `@design-system/ui`; do not read `window.innerWidth` or duplicate breakpoint media queries.
- Keep overlay panels viewport-capped and internally scrollable, clamp menus within the viewport, and present dialogs as bottom sheets below `sm`.
- Keep widget dialogs as bottom sheets below `sm`: render them in the host-owned window frame, disable dragging, hide resize and maximize controls, ignore explicit dialog dimensions, preserve body scrolling and safe-area behavior, keep the close control at the touch target minimum, and keep close confirmation usable at narrow widths.
- Provide pointer-based drag or explicit move controls for touch when desktop uses HTML5 drag-and-drop, and never rely on hover-only affordances.
- Keep essential controls visible at narrow widths; wrap or stack toolbars, paginators, and action rows instead of hiding them behind overflow or hover.
- Keep in-page secondary `ds-tabs` reachable and horizontally scrollable on narrow viewports, and verify hidden keep-alive view panels stay inert and do not cause horizontal overflow.
- Keep chat and thread actions such as copy, feedback, regenerate, send, stop, and scroll-to-latest visible on coarse pointers; never reveal them only on hover.
- Set viewport meta with `viewport-fit=cover` and `interactive-widget=resizes-content` only when safe-area padding is applied, and never set `maximum-scale=1` or `user-scalable=no`.

## Verification

- Verify affected UI at `390x844` portrait and `844x390` landscape with `hasTouch` and `isMobile` enabled, and confirm no horizontal overflow at 320px width.
- Confirm interactive controls have at least a 44px hit area, text inputs render at least 16px, and overlays stay inside the viewport.
- Run `npm run test:visual`, and add or update `tests/shell/mobile.spec.ts` when changing responsive behavior, the compact workbench layout, dialogs, menus, or touch interactions.
- Add mobile coverage for widget dialog bottom-sheet presentation, disabled movement, hidden resize and maximize controls, touch-sized close controls, confirmation behavior, and no horizontal overflow.
- Keep the Compositions page, composition editor, catalogue search results and import/export dialogs usable on phones: stack the list and editor below `lg`, wrap toolbar and form controls, keep text areas and inputs at mobile form text sizes, and add mobile coverage for changed authoring flows in `tests/shell/mobile.spec.ts`.
