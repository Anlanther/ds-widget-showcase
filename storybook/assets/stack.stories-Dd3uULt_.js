import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./stack-CnJirOHt.js";var r,i,a;function init_stack_stories(){return(init_stack_stories=e((()=>{t(),r={title:`Layout/Stack`,parameters:{docs:{description:{component:"`ds-stack` from `@design-system/layout` is a vertical flex layout with token spacing and alignment.\n\n### When to use\n\n- Use to stack form fields, text blocks, or card content vertically with consistent gaps.\n\n### When not to use\n\n- Use `ds-inline` for horizontal groups, `ds-grid-list` for responsive tile grids, and `ds-toolbar` for horizontal action bars.\n\n### How to use\n\n- Set `gap`, `align`, and `size`; project content through the default slot.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md"}}},component:n,args:{gap:3,align:`stretch`},argTypes:{gap:{control:`select`,options:[1,2,3,4,5,6,7,8]},align:{control:`select`,options:[`stretch`,`start`,`center`,`end`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[n]},template:`
            <ds-stack [gap]="gap" [align]="align" [size]="size">
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    First item
                </div>
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    Second item
                </div>
                <div style="padding: var(--ds-space-3); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                    Third item
                </div>
            </ds-stack>
        `})},i={},a=[`Default`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}}})))()}init_stack_stories();export{i as Default,a as __namedExportsOrder,r as default};