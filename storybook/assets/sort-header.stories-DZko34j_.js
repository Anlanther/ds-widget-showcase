import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./sort-header-C_m1nCqr.js";var r,i,a,o,s;function init_sort_header_stories(){return(init_sort_header_stories=e((()=>{t(),r={title:`Data/Sort Header`,args:{columnId:`name`,label:`Name`,direction:`asc`,disabled:!1,size:`md`},argTypes:{direction:{control:`inline-radio`,options:[null,`asc`,`desc`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:{...e},moduleMetadata:{imports:[n]},template:`
            <div style="padding: var(--ds-space-4); background: var(--ds-color-surface-muted); border-bottom: 1px solid var(--ds-color-border);">
                <ds-sort-header
                    [columnId]="columnId"
                    [label]="label"
                    [direction]="direction"
                    [disabled]="disabled"
                    [size]="size"
                    (sortRequest)="direction = $event"
                />
            </div>
        `})},i={},a={args:{direction:`desc`}},o={args:{direction:null}},s=[`Ascending`,`Descending`,`Inactive`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    direction: "desc"
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    direction: null
  }
}`,...o.parameters?.docs?.source}}}})))()}init_sort_header_stories();export{i as Ascending,a as Descending,o as Inactive,s as __namedExportsOrder,r as default};