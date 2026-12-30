import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./citation-chip-BCi3hoWS.js";var r,i,a,o,s,c,l,u,d,f;function init_citation_chip_stories(){return(init_citation_chip_stories=e((()=>{t(),{fn:r}=__STORYBOOK_MODULE_TEST__,i=r().mockName(`citation-chip.activated`),a={title:`Overlays/Citation Chip`,args:{label:`Workspace lookup notes`,marker:1,icon:`file`,size:`md`,disabled:!1,linger:!1,placement:`bottom-start`,preview:{title:`Workspace lookup notes`,kind:`PDF`,icon:`file`,snippet:`A short excerpt from the source that gives enough context before opening the full document.`,metadata:[{label:`Page`,value:`4`},{label:`Section`,value:`Lookup results`}]}},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},placement:{control:`select`,options:[`top`,`bottom`,`left`,`right`,`bottom-start`,`bottom-end`]},preview:{control:`object`},linger:{control:`boolean`},disabled:{control:`boolean`}},render:e=>({props:{...e,onActivated:i},moduleMetadata:{imports:[n]},template:`
            <div style="padding: var(--ds-space-8);">
                <ds-citation-chip
                    [label]="label"
                    [marker]="marker"
                    [icon]="icon"
                    [size]="size"
                    [disabled]="disabled"
                    [linger]="linger"
                    [placement]="placement"
                    [preview]="preview"
                    (activated)="onActivated($event)"
                />
            </div>
        `})},o={},s={args:{linger:!0}},c={args:{preview:void 0,marker:void 0}},l={args:{disabled:!0}},u={args:{size:`lg`}},d={render:()=>({props:{},moduleMetadata:{imports:[n]},template:`
            <div style="padding: var(--ds-space-8);">
                <ds-citation-chip
                    label="Mock source document"
                    marker="2"
                    icon="globe"
                    [previewTemplate]="customPreview"
                />
                <ng-template #customPreview let-preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-2);">
                        <span style="font-size: var(--ds-font-size-xs); color: var(--ds-color-text-muted);">
                            WEBSITE
                        </span>
                        <strong>{{ preview?.title ?? "Mock source document" }}</strong>
                        <span style="color: var(--ds-color-text-muted);">
                            Custom preview content can be as small or as large as
                            the consumer needs.
                        </span>
                    </div>
                </ng-template>
            </div>
        `})},f=[`Default`,`Lingering`,`WithoutPreview`,`Disabled`,`LargeDensity`,`CustomPreviewTemplate`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    linger: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    preview: undefined,
    marker: undefined
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {},
    moduleMetadata: {
      imports: [DsCitationChip]
    },
    template: \`
            <div style="padding: var(--ds-space-8);">
                <ds-citation-chip
                    label="Mock source document"
                    marker="2"
                    icon="globe"
                    [previewTemplate]="customPreview"
                />
                <ng-template #customPreview let-preview>
                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-2);">
                        <span style="font-size: var(--ds-font-size-xs); color: var(--ds-color-text-muted);">
                            WEBSITE
                        </span>
                        <strong>{{ preview?.title ?? "Mock source document" }}</strong>
                        <span style="color: var(--ds-color-text-muted);">
                            Custom preview content can be as small or as large as
                            the consumer needs.
                        </span>
                    </div>
                </ng-template>
            </div>
        \`
  })
}`,...d.parameters?.docs?.source}}}})))()}init_citation_chip_stories();export{d as CustomPreviewTemplate,o as Default,l as Disabled,u as LargeDensity,s as Lingering,c as WithoutPreview,f as __namedExportsOrder,a as default};