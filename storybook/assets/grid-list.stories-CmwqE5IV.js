import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,jn as o,z as s}from"./angular-platform-DAXuvqrY.js";var c;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s=e((()=>{c=`<div
    class="ds-grid-list"
    role="list"
    [attr.aria-label]="ariaLabel() ?? null"
    [style.grid-template-columns]="columnsCss()"
>
    <ng-content />
</div>
`})))()}var l;function init_grid_list(){return(init_grid_list=e((()=>{l=`:host{font-family:var(--ds-font-family);display:block}.ds-grid-list{gap:var(--ds-grid-gutter);grid-auto-rows:var(--ds-grid-row-height);min-width:0;display:grid}`})))()}var u;function init_grid_list$1(){return(init_grid_list$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s(),init_grid_list(),r(),u=class DsGridList{cols=i(2);gutter=i(`md`);rowHeight=i(`auto`);minColWidth=i(`calc(var(--ds-size-base) * 8)`);size=i(void 0);ariaLabel=i(void 0);columnsCss=s(()=>{let e=this.cols();return e===`auto`?`repeat(auto-fill, minmax(min(100%, ${this.minColWidth()}), 1fr))`:`repeat(${Math.max(1,Math.floor(Number(e))||1)}, minmax(0, 1fr))`});gutterCss=s(()=>{let e=this.gutter();if(typeof e==`number`)return`var(--ds-space-${Math.min(8,Math.max(1,Math.floor(e)))})`;switch(e){case`none`:return`0px`;case`sm`:return`var(--ds-space-2)`;case`lg`:return`var(--ds-space-5)`;default:return`var(--ds-space-3)`}});rowHeightCss=s(()=>{let e=this.rowHeight();return e===`auto`?`auto`:e});static propDecorators={cols:[{type:a,args:[{isSignal:!0,alias:`cols`,required:!1}]}],gutter:[{type:a,args:[{isSignal:!0,alias:`gutter`,required:!1}]}],rowHeight:[{type:a,args:[{isSignal:!0,alias:`rowHeight`,required:!1}]}],minColWidth:[{type:a,args:[{isSignal:!0,alias:`minColWidth`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},u=o([t({selector:`ds-grid-list`,template:c,host:{"[attr.data-ds-density]":`size() ?? null`,"[style.--ds-grid-gutter]":`gutterCss()`,"[style.--ds-grid-row-height]":`rowHeightCss()`},styles:[l]})],u)})))()}var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s=e((()=>{d=`<div class="ds-grid-tile">
    <ng-content />
</div>
`})))()}var f;function init_grid_tile(){return(init_grid_tile=e((()=>{f=`:host{min-width:0;min-height:0;display:block}.ds-grid-tile{box-sizing:border-box;flex-direction:column;min-width:0;height:100%;min-height:0;display:flex;overflow:auto}`})))()}var p;function init_grid_tile$1(){return(init_grid_tile$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s(),init_grid_tile(),r(),p=class DsGridTile{colspan=i(1);rowspan=i(1);columnSpan=s(()=>`span ${Math.max(1,this.colspan())}`);rowSpan=s(()=>`span ${Math.max(1,this.rowspan())}`);static propDecorators={colspan:[{type:a,args:[{isSignal:!0,alias:`colspan`,required:!1}]}],rowspan:[{type:a,args:[{isSignal:!0,alias:`rowspan`,required:!1}]}]}},p=o([t({selector:`ds-grid-tile`,template:d,host:{"[style.grid-column]":`columnSpan()`,"[style.grid-row]":`rowSpan()`},styles:[f]})],p)})))()}var m,h,g;function init_grid_list_stories(){return(init_grid_list_stories=e((()=>{init_grid_list$1(),init_grid_tile$1(),m={title:`Layout/Grid List`,parameters:{docs:{description:{component:"`ds-grid-list` from `@design-system/layout` renders a responsive CSS grid with token gutters and projected `ds-grid-tile` items.\n\n### When to use\n\n- Use for responsive card or tile layouts that need consistent columns, gutters, and optional tile spans.\n\n### When not to use\n\n- Use `ds-stack` or `ds-inline` for simple one-axis layouts, and `ds-table` or `ds-tree-table` for scrollable tabular data.\n\n### How to use\n\n- Set `cols` (number or `auto`), `gutter`, `rowHeight`, `minColWidth`, and `ariaLabel`, and project `ds-grid-tile` items with `colspan`/`rowspan`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md"}}},component:u,args:{cols:3,gutter:`md`,rowHeight:`auto`},argTypes:{gutter:{control:`select`,options:[`none`,`sm`,`md`,`lg`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},cols:{control:`object`},rowHeight:{control:`text`}},render:e=>({props:e,moduleMetadata:{imports:[u,p]},template:`
            <ds-grid-list
                [cols]="cols"
                [gutter]="gutter"
                [rowHeight]="rowHeight"
                [size]="size"
            >
                <ds-grid-tile [colspan]="2">
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Featured tile spanning two columns
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile two
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile three
                    </div>
                </ds-grid-tile>
                <ds-grid-tile>
                    <div style="padding: var(--ds-space-4); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-md); background: var(--ds-color-surface);">
                        Tile four
                    </div>
                </ds-grid-tile>
            </ds-grid-list>
        `})},h={},g=[`Default`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{}`,...h.parameters?.docs?.source}}}})))()}init_grid_list_stories();export{h as Default,g as __namedExportsOrder,m as default};