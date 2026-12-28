import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,E as r,J as i,L as a,Mn as o,N as s,Nt as c,U as l,W as u,X as d,b as f,d as p,j as m,m as h,tt as g}from"./angular-platform-B6_R1CBT.js";import{n as _,t as v}from"./spinner-BWgcTxPs.js";import{n as y,t as b}from"./sort-header-C_m1nCqr.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RhYmxlL3RhYmxlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RhYmxlL3RhYmxlLmh0bWw=e((()=>{x=`<div
    class="ds-table__wrapper"
    [attr.data-bordered]="bordered() ? 'true' : null"
>
    <table
        class="ds-table"
        [attr.aria-label]="caption() ? null : (ariaLabel() ?? null)"
        [attr.data-dense]="dense() ? 'true' : null"
        [attr.data-striped]="striped() ? 'true' : null"
        [attr.data-hoverable]="hoverable() ? 'true' : null"
        [attr.data-sticky]="stickyHeader() ? 'true' : null"
        [attr.data-loading]="loading() ? 'true' : null"
    >
        @if (caption()) {
        <caption class="ds-table__caption">
            {{ caption() }}
        </caption>
        }

        <thead class="ds-table__head">
            <tr>
                @for (column of columns(); track column.id) {
                <th
                    class="ds-table__header-cell"
                    scope="col"
                    [attr.aria-sort]="ariaSort(column)"
                    [attr.data-align]="column.align ?? null"
                    [style.width]="column.width ?? null"
                >
                    @if (column.sortable) {
                    <ds-sort-header
                        [columnId]="column.id"
                        [label]="column.header"
                        [direction]="sortDirection(column.id)"
                        (sortRequest)="onSortRequest(column, $event)"
                    />
                    } @else { {{ column.header }} }
                </th>
                }
            </tr>
        </thead>

        <tbody class="ds-table__body">
            @if (loading()) {
            <tr>
                <td
                    class="ds-table__status"
                    [attr.colspan]="columns().length || 1"
                >
                    <span class="ds-table__status-content">
                        <ds-spinner size="sm" [label]="loadingText()" />
                        <span>{{ loadingText() }}</span>
                    </span>
                </td>
            </tr>
            } @else if (rows().length === 0) {
            <tr>
                <td
                    class="ds-table__status"
                    [attr.colspan]="columns().length || 1"
                >
                    {{ emptyText() }}
                </td>
            </tr>
            } @else { @for (row of rows(); track row; let i = $index) {
            <tr class="ds-table__row">
                @for (column of columns(); track column.id) {
                <td
                    class="ds-table__cell"
                    [attr.data-align]="column.align ?? null"
                >
                    @if (cellTemplate(column.id); as template) {
                    <ng-container
                        [ngTemplateOutlet]="template"
                        [ngTemplateOutletContext]="{
                                            $implicit: cellValue(row, column),
                                            row: row,
                                            value: cellValue(row, column),
                                            column: column,
                                            index: i,
                                        }"
                    />
                    } @else { {{ cellValue(row, column) }} }
                </td>
                }
            </tr>
            } }
        </tbody>
    </table>
</div>

<ng-content />
`})))()}var S;function init_table(){return(init_table=e((()=>{S=`:host{font-family:var(--ds-font-family);display:block}.ds-table__wrapper{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);width:100%;color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);overflow:auto}.ds-table__wrapper[data-bordered=false]{box-shadow:none;border-color:#0000}.ds-table{box-sizing:border-box;border-collapse:collapse;width:100%;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}.ds-table__caption{padding:var(--ds-space-3) var(--ds-space-4);caption-side:top;color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);text-align:left}.ds-table__header-cell{padding:var(--ds-space-3) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface-muted);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);line-height:var(--ds-line-height-tight);text-align:left;white-space:nowrap}.ds-table__cell{padding:var(--ds-space-3) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);vertical-align:middle}.ds-table__body tr:last-child .ds-table__cell{border-bottom:none}.ds-table__header-cell[data-align=center],.ds-table__cell[data-align=center]{text-align:center}.ds-table__header-cell[data-align=end],.ds-table__cell[data-align=end]{text-align:right}.ds-table[data-dense=true] .ds-table__header-cell,.ds-table[data-dense=true] .ds-table__cell{padding:var(--ds-space-1) var(--ds-space-3)}.ds-table[data-striped=true] .ds-table__body .ds-table__row:nth-child(2n){background:var(--ds-color-surface-muted)}@media (hover:hover){.ds-table[data-hoverable=true] .ds-table__body .ds-table__row:hover{background:var(--ds-color-surface-sunken)}}.ds-table[data-sticky=true] .ds-table__header-cell{z-index:var(--ds-z-dropdown);position:sticky;top:0}.ds-table__status{padding:var(--ds-space-6) var(--ds-space-4);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);text-align:center}.ds-table__status-content{align-items:center;gap:var(--ds-space-2);display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-table[data-hoverable=true] .ds-table__body .ds-table__row{transition:none}}`})))()}var C,w;function init_table$1(){return(init_table$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3RhYmxlL3RhYmxlLmh0bWw(),init_table(),p(),t(),_(),y(),C=class DsTableCell{column=m.required({alias:`dsTableCell`});template=c(g);static propDecorators={column:[{type:i,args:[{isSignal:!0,alias:`dsTableCell`,required:!0}]}]}},C=n([u({selector:`[dsTableCell]`})],C),w=class DsTable{cellDirectives=r(C);columns=m([]);rows=m([]);sort=s(null);caption=m(void 0);ariaLabel=m(void 0);dense=m(!1);striped=m(!1);hoverable=m(!0);bordered=m(!0);stickyHeader=m(!1);loading=m(!1);loadingText=m(`Loading data`);emptyText=m(`No data`);size=m(void 0);cellTemplates=a(()=>{let e=new Map;for(let t of this.cellDirectives())e.set(t.column(),t.template);return e});cellTemplate(e){return this.cellTemplates().get(e)??null}cellValue(e,t){if(t.cell)return String(t.cell(e));let n=e[t.id];return n==null?``:String(n)}sortDirection(e){let t=this.sort();return!t||t.columnId!==e?null:t.direction}ariaSort(e){if(!e.sortable)return null;let t=this.sortDirection(e.id);return t===`asc`?`ascending`:t===`desc`?`descending`:`none`}onSortRequest(e,t){e.sortable&&this.sort.set({columnId:e.id,direction:t})}static propDecorators={cellDirectives:[{type:f,args:[C,{isSignal:!0}]}],columns:[{type:i,args:[{isSignal:!0,alias:`columns`,required:!1}]}],rows:[{type:i,args:[{isSignal:!0,alias:`rows`,required:!1}]}],sort:[{type:i,args:[{isSignal:!0,alias:`sort`,required:!1}]},{type:d,args:[`sortChange`]}],caption:[{type:i,args:[{isSignal:!0,alias:`caption`,required:!1}]}],ariaLabel:[{type:i,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],dense:[{type:i,args:[{isSignal:!0,alias:`dense`,required:!1}]}],striped:[{type:i,args:[{isSignal:!0,alias:`striped`,required:!1}]}],hoverable:[{type:i,args:[{isSignal:!0,alias:`hoverable`,required:!1}]}],bordered:[{type:i,args:[{isSignal:!0,alias:`bordered`,required:!1}]}],stickyHeader:[{type:i,args:[{isSignal:!0,alias:`stickyHeader`,required:!1}]}],loading:[{type:i,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingText:[{type:i,args:[{isSignal:!0,alias:`loadingText`,required:!1}]}],emptyText:[{type:i,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],size:[{type:i,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},w=n([l({selector:`ds-table`,imports:[b,v,h],template:x,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[S]})],w)})))()}export{C as n,init_table$1 as r,w as t};