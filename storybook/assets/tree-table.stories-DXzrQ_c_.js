import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,In as i,M as a,N as o,O as s,Q as c,S as l,X as u,jn as d,z as f}from"./angular-platform-DAXuvqrY.js";import{n as p,r as m}from"./table-BY4PkaDr.js";import{i as h,r as g,t as _}from"./hierarchy-core-Dlm641bz.js";import{n as v,t as y}from"./hierarchical-table-Dis-ZCXs.js";var b;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RyZWUtdGFibGUvdHJlZS10YWJsZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RyZWUtdGFibGUvdHJlZS10YWJsZS5odG1s=e((()=>{b=`<ds-hierarchical-table
    mode="tree"
    [columns]="columnsForTable()"
    [rows]="normalizedRows()"
    [cellTemplates]="cellTemplates()"
    [sort]="sort()"
    [selectable]="selectable()"
    [loading]="loading()"
    [loadingText]="loadingText()"
    [emptyText]="emptyText()"
    [ariaLabel]="ariaLabel()"
    [dense]="dense()"
    [striped]="striped()"
    [hoverable]="hoverable()"
    [bordered]="bordered()"
    [stickyHeader]="stickyHeader()"
    [maxHeight]="maxHeight()"
    [size]="size()"
    (sortChange)="sort.set($event)"
    (rowActivate)="onActivate($event)"
    (rowToggle)="onToggle($event)"
/>
`})))()}var x;function init_tree_table(){return(init_tree_table=e((()=>{x=`:host{font-family:var(--ds-font-family);display:block}`})))()}function toHierarchyNodes(e){return e.map(e=>({id:e.id,data:e,disabled:e.disabled,children:e.children?.length?toHierarchyNodes(e.children):void 0}))}function collectBranchIds(e){let t=[],visit=e=>{for(let n of e)n.children?.length&&(t.push(n.id),visit(n.children))};return visit(e),t}function indexNodes(e){let t=new Map,visit=e=>{for(let n of e)t.set(n.id,n),n.children?.length&&visit(n.children)};return visit(e),t}var S;function init_tree_table$1(){return(init_tree_table$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RyZWUtdGFibGUvdHJlZS10YWJsZS5odG1s(),init_tree_table(),a(),h(),v(),m(),S=class DsTreeTable{cellDirectives=s(p);nodes=o([]);columns=o([]);expandedIds=t([]);selectedId=t(null);sort=t(null);readonly=o(!1);ariaLabel=o(void 0);dense=o(!1);striped=o(!1);hoverable=o(!0);bordered=o(!0);stickyHeader=o(!0);loading=o(!1);loadingText=o(`Loading data`);emptyText=o(`No data`);maxHeight=o(void 0);size=o(void 0);nodeToggle=r();nodeSelect=r();hierarchyNodes=f(()=>toHierarchyNodes(this.nodes()));expandedSet=f(()=>new Set(this.expandedIds()));nodeIndex=f(()=>indexNodes(this.nodes()));columnsForTable=f(()=>this.columns().map(e=>({id:e.id,header:e.header,sortable:e.sortable,align:e.align,width:e.width})));cellTemplates=f(()=>{let e=new Map;for(let t of this.cellDirectives())e.set(t.column(),t.template);return e});rollupMaps=f(()=>{let e=new Map;for(let t of this.columns())t.rollup&&e.set(t.id,g(this.hierarchyNodes(),(e,n)=>{let r=e.data;return r.children?.length?t.rollup?.(n):this.rawValue(r.data,r,t)}));return e});normalizedRows=f(()=>_(this.hierarchyNodes(),this.expandedSet()).map(e=>{let t=e.node.data,n={};for(let e of this.columns()){let r=this.rollupMaps().get(e.id),i=r?r.get(t.id):this.rawValue(t.data,t,e),a=e.format?e.format(i,t):i==null?``:String(i);n[e.id]=a??``}return{id:e.id,kind:`row`,data:t.data,level:e.level,hasChildren:e.hasChildren,expanded:e.isExpanded,selected:this.selectedId()===t.id,disabled:!!t.disabled,cells:n}}));selectable=f(()=>!this.readonly());expandAll(){this.expandedIds.set(collectBranchIds(this.nodes()))}collapseAll(){this.expandedIds.set([])}onToggle(e){let t=this.nodeIndex().get(e.id);if(!t)return;let n=!this.expandedSet().has(t.id),r=this.expandedIds();this.expandedIds.set(n?[...r,t.id]:r.filter(e=>e!==t.id)),this.nodeToggle.emit({node:t,expanded:n})}onActivate(e){if(this.readonly())return;let t=this.nodeIndex().get(e.id);t&&(this.selectedId.set(t.id),this.nodeSelect.emit(t.data))}rawValue(e,t,n){return n.value?n.value(e,t):e[n.id]}static propDecorators={cellDirectives:[{type:l,args:[p,{isSignal:!0}]}],nodes:[{type:u,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],columns:[{type:u,args:[{isSignal:!0,alias:`columns`,required:!1}]}],expandedIds:[{type:u,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:c,args:[`expandedIdsChange`]}],selectedId:[{type:u,args:[{isSignal:!0,alias:`selectedId`,required:!1}]},{type:c,args:[`selectedIdChange`]}],sort:[{type:u,args:[{isSignal:!0,alias:`sort`,required:!1}]},{type:c,args:[`sortChange`]}],readonly:[{type:u,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],dense:[{type:u,args:[{isSignal:!0,alias:`dense`,required:!1}]}],striped:[{type:u,args:[{isSignal:!0,alias:`striped`,required:!1}]}],hoverable:[{type:u,args:[{isSignal:!0,alias:`hoverable`,required:!1}]}],bordered:[{type:u,args:[{isSignal:!0,alias:`bordered`,required:!1}]}],stickyHeader:[{type:u,args:[{isSignal:!0,alias:`stickyHeader`,required:!1}]}],loading:[{type:u,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingText:[{type:u,args:[{isSignal:!0,alias:`loadingText`,required:!1}]}],emptyText:[{type:u,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],maxHeight:[{type:u,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],nodeToggle:[{type:c,args:[`nodeToggle`]}],nodeSelect:[{type:c,args:[`nodeSelect`]}]}},S=d([n({selector:`ds-tree-table`,imports:[y],template:b,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[x]})],S)})))()}var C,w,T,E,D,O,k,A,j,M;function init_tree_table_stories(){return(init_tree_table_stories=e((()=>{init_tree_table$1(),C=new Intl.NumberFormat(`en-US`,{style:`currency`,currency:`USD`,maximumFractionDigits:0}),w=[{id:`acme`,data:{name:`Acme Holdings`,type:`Organization`,owner:`Board`,status:`Active`,budget:0,headcount:0},children:[{id:`product`,data:{name:`Product & Technology`,type:`Program`,owner:`Maya Chen`,status:`Active`,budget:0,headcount:0},children:[{id:`web`,data:{name:`Web Experience`,type:`Project`,owner:`Liam Patel`,status:`Active`,budget:42e4,headcount:8}},{id:`design`,data:{name:`Design System`,type:`Project`,owner:`Sofia Alvarez`,status:`Active`,budget:28e4,headcount:5}},{id:`mobile`,data:{name:`Mobile App`,type:`Project`,owner:`Noah Kim`,status:`At risk`,budget:51e4,headcount:10}}]},{id:`payments`,data:{name:`Payments`,type:`Program`,owner:`Priya Nair`,status:`Active`,budget:605e3,headcount:12}}]},{id:`ops`,data:{name:`Customer Operations`,type:`Organization`,owner:`Ava Thompson`,status:`Active`,budget:28e4,headcount:18},children:[{id:`support`,data:{name:`Support`,type:`Team`,owner:`Grace Miller`,status:`Active`,budget:16e4,headcount:12}},{id:`onboarding`,data:{name:`Onboarding`,type:`Team`,owner:`Daniel Park`,status:`Active`,budget:12e4,headcount:6}}]}],T=[{id:`name`,header:`Name`,sortable:!0},{id:`type`,header:`Type`},{id:`owner`,header:`Owner`},{id:`status`,header:`Status`},{id:`budget`,header:`Budget`,align:`end`,format:e=>C.format(Number(e??0)),rollup:e=>e.reduce((e,t)=>e+Number(t??0),0)},{id:`headcount`,header:`Headcount`,align:`end`,format:e=>String(e??0),rollup:e=>e.reduce((e,t)=>e+Number(t??0),0)}],E={title:`Data/Tree table`,parameters:{docs:{description:{component:"`ds-tree-table` from `@design-system/data` renders a hierarchical data table with expandable rows, sortable headers, selection, rollup values, and cell templates on the shared hierarchy core.\n\n### When to use\n\n- Use for a collapsible hierarchy that is primarily read as a table with columns, sorting, and aggregate or rollup values.\n\n### When not to use\n\n- Use `ds-tree` for reorderable or editable trees, `ds-table` for flat tables, and `ds-grouped-table` for flat rows grouped by fields.\n\n### How to use\n\n- Set `nodes`, `columns`, two-way `expandedIds`, `selectedId`, and `sort`, plus `readonly`, table visual flags, `stickyHeader`, `maxHeight`, and `loading`/`emptyText`; use `DsTableCell` templates for custom cells and `expandAll()`/`collapseAll()` for programmatic expansion.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/data/docs/design-system-components-data.md\n- libs/design-system/tree/docs/design-system-components-tree.md"}}},args:{expandedIds:[`acme`,`product`,`ops`],selectedId:null,readonly:!1,dense:!1,striped:!1,maxHeight:`420px`},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e,nodes:w,columns:T},moduleMetadata:{imports:[S]},template:`
            <ds-tree-table
                [nodes]="nodes"
                [columns]="columns"
                [(expandedIds)]="expandedIds"
                [(selectedId)]="selectedId"
                [readonly]="readonly"
                [dense]="dense"
                [striped]="striped"
                [maxHeight]="maxHeight"
                [size]="size"
                ariaLabel="Portfolio structure"
            />
        `})},D={},O={args:{expandedIds:[]}},k={args:{readonly:!0}},A={args:{dense:!0,striped:!0,expandedIds:[`acme`,`product`,`ops`,`support`]}},j={args:{size:`sm`}},M=[`Default`,`Collapsed`,`Readonly`,`Invariant`,`Compact`],D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    expandedIds: []
  }
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true
  }
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  args: {
    dense: true,
    striped: true,
    expandedIds: ["acme", "product", "ops", "support"]
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...j.parameters?.docs?.source}}}})))()}init_tree_table_stories();export{O as Collapsed,j as Compact,D as Default,A as Invariant,k as Readonly,M as __namedExportsOrder,E as default};