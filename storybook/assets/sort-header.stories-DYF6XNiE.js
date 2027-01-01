import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./sort-header-Dtv01BlK.js";var r,i,a,o,s;function init_sort_header_stories(){return(init_sort_header_stories=e((()=>{t(),r={title:`Data/Sort Header`,parameters:{docs:{description:{component:"`ds-sort-header` from `@design-system/data` is a standalone sortable header button with direction chevrons, used by `ds-table` and custom headers.\n\n### When to use\n\n- Use with `ds-table` sortable columns or in custom table headers that need the shared sort affordance and accessibility behavior.\n\n### When not to use\n\n- Use `ds-button` as a generic control when you do not need sort direction semantics.\n- Use `ds-table` with `sortable: true` columns for ordinary tables.\n\n### How to use\n\n- Set required `columnId`, optional `label` or projected label content, `direction`, `startDirection`, `disabled`, and `ariaLabel`; listen to `sortRequest` for the next direction.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/data/docs/design-system-components-data.md"}}},args:{columnId:`name`,label:`Name`,direction:`asc`,disabled:!1},argTypes:{direction:{control:`inline-radio`,options:[null,`asc`,`desc`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e},moduleMetadata:{imports:[n]},template:`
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