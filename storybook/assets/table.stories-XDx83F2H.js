import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,r as n,t as r}from"./table-BY4PkaDr.js";var i,a,o,s,c,l,u;function init_table_stories(){return(init_table_stories=e((()=>{n(),i=[{name:`Ada Lovelace`,role:`Engineer`,status:`Active`,commits:128},{name:`Grace Hopper`,role:`Architect`,status:`Active`,commits:96},{name:`Linus Torvalds`,role:`Maintainer`,status:`Away`,commits:74},{name:`Margaret Hamilton`,role:`Lead`,status:`Active`,commits:210}],a=[{id:`name`,header:`Name`,sortable:!0},{id:`role`,header:`Role`,sortable:!0},{id:`status`,header:`Status`,sortable:!1,width:`120px`},{id:`commits`,header:`Commits`,sortable:!0,align:`end`}],o={title:`Data/Table`,parameters:{docs:{description:{component:"`ds-table` from `@design-system/data` is a standalone data table with sorting, loading, empty, and custom cell template support.\n\n### When to use\n\n- Use for flat tabular data with columns, optional sorting, and per-column cell templates.\n\n### When not to use\n\n- Use `ds-tree-table` for hierarchical rows, `ds-grouped-table` for grouped aggregates, and `ds-definition-list` for simple label and value facts.\n\n### How to use\n\n- Set `columns`, `rows`, `sort`, `caption`, `ariaLabel`, and visual flags `dense`, `striped`, `hoverable`, `bordered`, `stickyHeader`, `loading`, `loadingText`, and `emptyText`; project `[dsTableCell]` templates per column with the provided context.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/data/docs/design-system-components-data.md"}}},args:{caption:`Team members`,dense:!1,striped:!0,hoverable:!0,stickyHeader:!1,loading:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e,columns:a,rows:i,sort:{columnId:`name`,direction:`asc`}},moduleMetadata:{imports:[r,t]},template:`
            <ds-table
                [columns]="columns"
                [rows]="rows"
                [(sort)]="sort"
                [caption]="caption"
                [dense]="dense"
                [striped]="striped"
                [hoverable]="hoverable"
                [stickyHeader]="stickyHeader"
                [loading]="loading"
                [size]="size"
            >
                <ng-template dsTableCell="status" let-value>
                    <span
                        [style.color]="
                            value === 'Active'
                                ? 'var(--ds-color-success)'
                                : 'var(--ds-color-warning)'
                        "
                    >
                        {{ value }}
                    </span>
                </ng-template>
            </ds-table>
        `})},s={},c={args:{loading:!0}},l={render:e=>({props:{...e,columns:a,rows:[]},moduleMetadata:{imports:[r]},template:`
            <ds-table
                [columns]="columns"
                [rows]="rows"
                [caption]="caption"
                [dense]="dense"
                [size]="size"
            />
        `})},u=[`Default`,`Loading`,`Empty`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: args => ({
    props: {
      ...args,
      columns,
      rows: []
    },
    moduleMetadata: {
      imports: [DsTable]
    },
    template: \`
            <ds-table
                [columns]="columns"
                [rows]="rows"
                [caption]="caption"
                [dense]="dense"
                [size]="size"
            />
        \`
  })
}`,...l.parameters?.docs?.source}}}})))()}init_table_stories();export{s as Default,l as Empty,c as Loading,u as __namedExportsOrder,o as default};