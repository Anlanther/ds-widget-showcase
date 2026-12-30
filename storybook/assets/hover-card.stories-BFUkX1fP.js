import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-BrZs3S0a.js";import{n as r,t as i}from"./hover-card-Dc7jRnO1.js";var a,o,s,c,l;function init_hover_card_stories(){return(init_hover_card_stories=e((()=>{t(),r(),a={title:`Overlays/Hover Card`,argTypes:{showDelay:{control:`number`},hideDelay:{control:`number`},linger:{control:`boolean`}},render:e=>({props:e,moduleMetadata:{imports:[i,n]},template:`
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