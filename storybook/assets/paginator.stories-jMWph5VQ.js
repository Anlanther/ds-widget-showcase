import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./paginator-CrwlrZ94.js";var r,i,a,o,s;function init_paginator_stories(){return(init_paginator_stories=e((()=>{t(),r={title:`Data/Paginator`,parameters:{docs:{description:{component:"`ds-paginator` from `@design-system/data` renders page navigation with range text, page-size selection, and numbered page buttons.\n\n### When to use\n\n- Use with paged tables or collections when users need to move between pages or change the page size.\n\n### When not to use\n\n- Use `ds-tabs` or router links for navigating between app pages.\n- Omit the paginator when all items fit on one page.\n\n### How to use\n\n- Set `length`, two-way `pageIndex` and `pageSize`, `pageSizeOptions`, `showPageSize`, `showRangeLabel`, `showFirstLastButtons`, `disabled`, `ariaLabel`, and label inputs; listen to `page` for page or page-size changes.\n- It has no projection slots.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/data/docs/design-system-components-data.md"}}},args:{length:120,pageIndex:1,pageSize:10,showPageSize:!0,showRangeLabel:!0,showFirstLastButtons:!0,disabled:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e},moduleMetadata:{imports:[n]},template:`
            <ds-paginator
                [length]="length"
                [(pageIndex)]="pageIndex"
                [(pageSize)]="pageSize"
                [showPageSize]="showPageSize"
                [showRangeLabel]="showRangeLabel"
                [showFirstLastButtons]="showFirstLastButtons"
                [disabled]="disabled"
                [size]="size"
            />
        `})},i={},a={args:{length:0}},o={args:{disabled:!0}},s=[`Default`,`Empty`,`Disabled`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    length: 0
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...o.parameters?.docs?.source}}}})))()}init_paginator_stories();export{i as Default,o as Disabled,a as Empty,s as __namedExportsOrder,r as default};