import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,U as o,j as s}from"./angular-platform-B6_R1CBT.js";var c;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s=e((()=>{c=`<div
    class="ds-grid-list"
    role="list"
    [attr.aria-label]="ariaLabel() ?? null"
    [style.grid-template-columns]="columnsCss()"
>
    <ng-content />
</div>
`})))()}var l;function init_grid_list(){return(init_grid_list=e((()=>{l=`:host{font-family:var(--ds-font-family);display:block}.ds-grid-list{gap:var(--ds-grid-gutter);grid-auto-rows:var(--ds-grid-row-height);min-width:0;display:grid}`})))()}var u;function init_grid_list$1(){return(init_grid_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtbGlzdC5odG1s(),init_grid_list(),t(),u=class DsGridList{cols=s(2);gutter=s(`md`);rowHeight=s(`auto`);minColWidth=s(`calc(var(--ds-size-base) * 8)`);size=s(void 0);ariaLabel=s(void 0);columnsCss=i(()=>{let e=this.cols();return e===`auto`?`repeat(auto-fill, minmax(min(100%, ${this.minColWidth()}), 1fr))`:`repeat(${Math.max(1,Math.floor(Number(e))||1)}, minmax(0, 1fr))`});gutterCss=i(()=>{let e=this.gutter();if(typeof e==`number`)return`var(--ds-space-${Math.min(8,Math.max(1,Math.floor(e)))})`;switch(e){case`none`:return`0px`;case`sm`:return`var(--ds-space-2)`;case`lg`:return`var(--ds-space-5)`;default:return`var(--ds-space-3)`}});rowHeightCss=i(()=>{let e=this.rowHeight();return e===`auto`?`auto`:e});static propDecorators={cols:[{type:r,args:[{isSignal:!0,alias:`cols`,required:!1}]}],gutter:[{type:r,args:[{isSignal:!0,alias:`gutter`,required:!1}]}],rowHeight:[{type:r,args:[{isSignal:!0,alias:`rowHeight`,required:!1}]}],minColWidth:[{type:r,args:[{isSignal:!0,alias:`minColWidth`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},u=n([o({selector:`ds-grid-list`,template:c,host:{"[attr.data-ds-density]":`size() ?? null`,"[style.--ds-grid-gutter]":`gutterCss()`,"[style.--ds-grid-row-height]":`rowHeightCss()`},styles:[l]})],u)})))()}var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s=e((()=>{d=`<div class="ds-grid-tile">
    <ng-content />
</div>
`})))()}var f;function init_grid_tile(){return(init_grid_tile=e((()=>{f=`:host{min-width:0;min-height:0;display:block}.ds-grid-tile{box-sizing:border-box;flex-direction:column;min-width:0;height:100%;min-height:0;display:flex;overflow:auto}`})))()}var p;function init_grid_tile$1(){return(init_grid_tile$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvZ3JpZC1saXN0L2dyaWQtdGlsZS5odG1s(),init_grid_tile(),t(),p=class DsGridTile{colspan=s(1);rowspan=s(1);columnSpan=i(()=>`span ${Math.max(1,this.colspan())}`);rowSpan=i(()=>`span ${Math.max(1,this.rowspan())}`);static propDecorators={colspan:[{type:r,args:[{isSignal:!0,alias:`colspan`,required:!1}]}],rowspan:[{type:r,args:[{isSignal:!0,alias:`rowspan`,required:!1}]}]}},p=n([o({selector:`ds-grid-tile`,template:d,host:{"[style.grid-column]":`columnSpan()`,"[style.grid-row]":`rowSpan()`},styles:[f]})],p)})))()}var m,h,g;function init_grid_list_stories(){return(init_grid_list_stories=e((()=>{init_grid_list$1(),init_grid_tile$1(),m={title:`Layout/Grid List`,component:u,args:{cols:3,gutter:`md`,rowHeight:`auto`,size:`md`},argTypes:{gutter:{control:`select`,options:[`none`,`sm`,`md`,`lg`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},cols:{control:`object`},rowHeight:{control:`text`}},render:e=>({props:e,moduleMetadata:{imports:[u,p]},template:`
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