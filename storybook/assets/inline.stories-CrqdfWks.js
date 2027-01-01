import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./inline-7OkkbXc_.js";var r,i,a,o;function init_inline_stories(){return(init_inline_stories=e((()=>{t(),r={title:`Layout/Inline`,parameters:{docs:{description:{component:"`ds-inline` from `@design-system/layout` is a horizontal flex layout with token spacing, alignment, justification, and optional wrapping.\n\n### When to use\n\n- Use to arrange buttons, badges, or small groups horizontally with consistent gaps and alignment.\n\n### When not to use\n\n- Use `ds-stack` for vertical layouts, `ds-toolbar` when content needs start, center, and end areas, and `ds-grid-list` for responsive tile grids.\n\n### How to use\n\n- Set `gap`, `align`, `justify`, `wrap`, and `size`; project content through the default slot.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md"}}},component:n,args:{gap:2,align:`center`,justify:`start`,wrap:!1},argTypes:{gap:{control:`select`,options:[1,2,3,4,5,6,7,8]},align:{control:`select`,options:[`start`,`center`,`end`,`baseline`,`stretch`]},justify:{control:`select`,options:[`start`,`center`,`end`,`between`]},wrap:{control:`boolean`},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[n]},template:`
            <ds-inline
                [gap]="gap"
                [align]="align"
                [justify]="justify"
                [wrap]="wrap"
                [size]="size"
            >
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-primary-border); border-radius: var(--ds-radius-full); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary);">Primary</span>
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-info-border); border-radius: var(--ds-radius-full); background: var(--ds-color-info-subtle); color: var(--ds-color-info);">Info</span>
                <span style="padding: var(--ds-space-2) var(--ds-space-3); border: 1px solid var(--ds-color-border-strong); border-radius: var(--ds-radius-full); color: var(--ds-color-text-muted);">Outline</span>
            </ds-inline>
        `})},i={},a={args:{wrap:!0,justify:`between`}},o=[`Default`,`Wrapped`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    wrap: true,
    justify: "between"
  }
}`,...a.parameters?.docs?.source}}}})))()}init_inline_stories();export{i as Default,a as Wrapped,o as __namedExportsOrder,r as default};