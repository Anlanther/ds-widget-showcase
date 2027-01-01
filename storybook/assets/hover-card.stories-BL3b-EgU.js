import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-lU-jj0SM.js";import{n as r,t as i}from"./hover-card-tJc6G2hV.js";var a,o,s,c,l;function init_hover_card_stories(){return(init_hover_card_stories=e((()=>{t(),r(),a={title:`Overlays/Hover Card`,parameters:{docs:{description:{component:"`dsHoverCard` from `@design-system/overlays` is an attribute directive that opens a large interactive rich preview panel for its host through `DsOverlayService`.\n\n### When to use\n\n- Use for rich hover or focus previews with interactive content such as details, supplementary controls, or multi-line metadata.\n\n### When not to use\n\n- Use `[dsTooltip]` for short text-only hints, `ds-popover` for click-triggered persistent panels, and `ds-dialog` for blocking tasks.\n\n### How to use\n\n- Apply the directive with a required template input `[dsHoverCard]`, and set `dsHoverCardContext`, `dsHoverCardPlacement`, show and hide delays, `dsHoverCardLinger`, `dsHoverCardDisabled`, `dsHoverCardInteractive`, `dsHoverCardLabel`, `dsHoverCardWidth`, and `dsHoverCardMaxHeight`; call `openPreview()` or `closePreview()` for explicit or coarse-pointer control.\n- The directive has no `size` input; the panel inherits density from its anchor.\n\n### Related\n\n- libs/design-system/overlays/docs/design-system-components-overlays-tooltip-hover-card.md"}}},argTypes:{showDelay:{control:`number`},hideDelay:{control:`number`},linger:{control:`boolean`}},render:e=>({props:e,moduleMetadata:{imports:[i,n]},template:`
            <div style="display: flex; gap: var(--ds-space-5); padding: var(--ds-space-8);">
                <button
                    type="button"
                    class="story-button"
                    [dsHoverCard]="preview"
                    dsHoverCardPlacement="bottom-start"
                    dsHoverCardLabel="Release details"
                    [dsHoverCardShowDelay]="showDelay ?? 200"
                    [dsHoverCardHideDelay]="hideDelay ?? 120"
                    [dsHoverCardLinger]="linger ?? false"
                >
                    Hover for a rich preview
                </button>
                <ng-template #preview>
                    <h2 style="margin: 0 0 var(--ds-space-2); font-size: var(--ds-font-size-lg);">
                        Release details
                    </h2>
                    <p style="margin: 0; color: var(--ds-color-text-muted);">
                        This panel stays interactive while the pointer is inside
                        it, can contain long content, and scrolls inside the
                        viewport.
                    </p>
                </ng-template>
            </div>
        `})},o={},s={args:{linger:!0}},c={render:()=>({props:{},moduleMetadata:{imports:[i,n]},template:`
            <div style="padding: var(--ds-space-8);">
                <button
                    type="button"
                    [dsHoverCard]="preview"
                    dsHoverCardPlacement="bottom"
                    dsHoverCardLabel="Long preview"
                    [dsHoverCardLinger]="true"
                >
                    Hover for long content
                </button>
                <ng-template #preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-3);">
                        <h2 style="margin: 0; font-size: var(--ds-font-size-lg);">
                            Long preview content
                        </h2>
                        @for (item of [1, 2, 3, 4, 5, 6, 7, 8]; track item) {
                        <p style="margin: 0; color: var(--ds-color-text-muted);">
                            Paragraph {{ item }} of a preview that is tall enough
                            to scroll inside the viewport-capped panel.
                        </p>
                        }
                    </div>
                </ng-template>
            </div>
        `})},l=[`Default`,`Lingering`,`LongContent`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    linger: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {},
    moduleMetadata: {
      imports: [DsHoverCard, DsButton]
    },
    template: \`
            <div style="padding: var(--ds-space-8);">
                <button
                    type="button"
                    [dsHoverCard]="preview"
                    dsHoverCardPlacement="bottom"
                    dsHoverCardLabel="Long preview"
                    [dsHoverCardLinger]="true"
                >
                    Hover for long content
                </button>
                <ng-template #preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-3);">
                        <h2 style="margin: 0; font-size: var(--ds-font-size-lg);">
                            Long preview content
                        </h2>
                        @for (item of [1, 2, 3, 4, 5, 6, 7, 8]; track item) {
                        <p style="margin: 0; color: var(--ds-color-text-muted);">
                            Paragraph {{ item }} of a preview that is tall enough
                            to scroll inside the viewport-capped panel.
                        </p>
                        }
                    </div>
                </ng-template>
            </div>
        \`
  })
}`,...c.parameters?.docs?.source}}}})))()}init_hover_card_stories();export{o as Default,s as Lingering,c as LongContent,l as __namedExportsOrder,a as default};