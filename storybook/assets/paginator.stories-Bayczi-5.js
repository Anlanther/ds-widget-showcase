import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./paginator-C4A2auXO.js";var r,i,a,o,s;function init_paginator_stories(){return(init_paginator_stories=e((()=>{t(),r={title:`Data/Paginator`,args:{length:120,pageIndex:1,pageSize:10,showPageSize:!0,showRangeLabel:!0,showFirstLastButtons:!0,disabled:!1,size:`md`},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:{...e},moduleMetadata:{imports:[n]},template:`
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