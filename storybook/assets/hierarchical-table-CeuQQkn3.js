import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,M as i,N as a,Pn as o,Q as s,X as c,g as l,kn as u,p as d,z as f}from"./angular-platform-BXBICozA.js";import{n as p,t as m}from"./icon-CqtTqNL5.js";import{n as h,t as g}from"./spinner-IWvGzFWS.js";import{n as _,t as v}from"./sort-header-3LW7N-wo.js";var y;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL2hpZXJhcmNoaWNhbC10YWJsZS9oaWVyYXJjaGljYWwtdGFibGUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL2hpZXJhcmNoaWNhbC10YWJsZS9oaWVyYXJjaGljYWwtdGFibGUuaHRtbA=e((()=>{y=`<div
    class="ds-hierarchical-table__wrapper"
    [attr.data-bordered]="bordered() ? 'true' : null"
>
    <div
        class="ds-hierarchical-table__scroll"
        [style.max-height]="maxHeight() ?? null"
    >
        <table
            class="ds-hierarchical-table"
            [attr.aria-label]="ariaLabel() ?? null"
            [attr.data-dense]="dense() ? 'true' : null"
            [attr.data-striped]="striped() ? 'true' : null"
            [attr.data-hoverable]="hoverable() ? 'true' : null"
            [attr.data-sticky]="stickyHeader() ? 'true' : null"
            [attr.data-mode]="mode()"
            [attr.role]="mode() === 'tree' ? 'treegrid' : 'table'"
        >
            <thead class="ds-hierarchical-table__head">
                <tr>
                    @for (column of columns(); track column.id) {
                    <th
                        class="ds-hierarchical-table__header-cell"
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

            <tbody class="ds-hierarchical-table__body">
                @if (loading()) {
                <tr>
                    <td
                        class="ds-hierarchical-table__status"
                        [attr.colspan]="columns().length || 1"
                    >
                        <span class="ds-hierarchical-table__status-content">
                            <ds-spinner size="sm" [label]="loadingText()" />
                            <span>{{ loadingText() }}</span>
                        </span>
                    </td>
                </tr>
                } @else if (rows().length === 0) {
                <tr>
                    <td
                        class="ds-hierarchical-table__status"
                        [attr.colspan]="columns().length || 1"
                    >
                        {{ emptyText() }}
                    </td>
                </tr>
                } @else { @for (row of rows(); track row.id) { @if ( row.kind
                === "group" ) {
                <tr
                    class="ds-hierarchical-table__row ds-hierarchical-table__row--group"
                    [class.ds-hierarchical-table__row--disabled]="row.disabled"
                    [attr.aria-level]="row.level + 1"
                    [attr.aria-expanded]="row.hasChildren ? row.expanded : null"
                    [attr.aria-disabled]="row.disabled ? 'true' : null"
                    [attr.tabindex]="row.disabled ? null : 0"
                    (click)="onRowClick(row)"
                    (keydown)="onRowKeydown($event, row)"
                >
                    <td
                        class="ds-hierarchical-table__cell ds-hierarchical-table__cell--group"
                        [attr.colspan]="groupCellSpan()"
                        [style.--ds-hierarchy-level]="row.level"
                    >
                        <div class="ds-hierarchical-table__group">
                            <button
                                type="button"
                                class="ds-hierarchical-table__toggle"
                                tabindex="-1"
                                [attr.aria-label]="
                                    row.expanded
                                        ? 'Collapse ' + (row.groupLabel ?? '')
                                        : 'Expand ' + (row.groupLabel ?? '')
                                "
                                (click)="onToggle($event, row)"
                            >
                                <ds-icon
                                    [name]="
                                        row.expanded
                                            ? 'chevron-down'
                                            : 'chevron-right'
                                    "
                                    size="sm"
                                    aria-hidden="true"
                                />
                            </button>
                            @if (row.groupFieldLabel) {
                            <span class="ds-hierarchical-table__group-field">
                                {{ row.groupFieldLabel }}
                            </span>
                            }
                            <span class="ds-hierarchical-table__group-label">
                                {{ row.groupLabel }}
                            </span>
                            @if (row.groupCount !== undefined) {
                            <span class="ds-hierarchical-table__group-count">
                                {{ row.groupCount }} {{ row.groupCount === 1 ?
                                "row" : "rows" }}
                            </span>
                            }
                        </div>
                    </td>
                    @for (column of aggregateColumns(); track column.id) {
                    <td
                        class="ds-hierarchical-table__cell ds-hierarchical-table__cell--num ds-hierarchical-table__cell--group-total"
                    >
                        {{ cellValue(row, column) }}
                    </td>
                    }
                </tr>
                } @else {
                <tr
                    class="ds-hierarchical-table__row"
                    [class.ds-hierarchical-table__row--selected]="row.selected"
                    [class.ds-hierarchical-table__row--disabled]="row.disabled"
                    [attr.aria-level]="row.level + 1"
                    [attr.aria-expanded]="row.hasChildren ? row.expanded : null"
                    [attr.aria-selected]="row.selected"
                    [attr.aria-disabled]="row.disabled ? 'true' : null"
                    [attr.tabindex]="row.disabled || !selectable() ? null : 0"
                    (click)="onRowClick(row)"
                    (keydown)="onRowKeydown($event, row)"
                >
                    @for (column of columns(); track column.id; let i = $index)
                    {
                    <td
                        class="ds-hierarchical-table__cell"
                        [class.ds-hierarchical-table__cell--tree]="
                            mode() === 'tree' && i === 0
                        "
                        [attr.data-align]="column.align ?? null"
                        [style.--ds-hierarchy-level]="
                            mode() === 'tree' && i === 0 ? row.level : null
                        "
                    >
                        @if (mode() === "tree" && i === 0) {
                        <div class="ds-hierarchical-table__tree">
                            @if (row.hasChildren) {
                            <button
                                type="button"
                                class="ds-hierarchical-table__toggle"
                                tabindex="-1"
                                [attr.aria-label]="
                                    row.expanded ? 'Collapse' : 'Expand'
                                "
                                (click)="onToggle($event, row)"
                            >
                                <ds-icon
                                    [name]="
                                        row.expanded
                                            ? 'chevron-down'
                                            : 'chevron-right'
                                    "
                                    size="sm"
                                    aria-hidden="true"
                                />
                            </button>
                            } @else {
                            <span
                                class="ds-hierarchical-table__toggle-spacer"
                                aria-hidden="true"
                            ></span>
                            } @if (cellTemplate(column.id); as template) {
                            <ng-container
                                [ngTemplateOutlet]="template"
                                [ngTemplateOutletContext]="
                                    cellContext(row, column)
                                "
                            />
                            } @else {
                            <span class="ds-hierarchical-table__tree-label">
                                {{ cellValue(row, column) }}
                            </span>
                            }
                        </div>
                        } @else if (cellTemplate(column.id); as template) {
                        <ng-container
                            [ngTemplateOutlet]="template"
                            [ngTemplateOutletContext]="cellContext(row, column)"
                        />
                        } @else { {{ cellValue(row, column) }} }
                    </td>
                    }
                </tr>
                } } }
            </tbody>
        </table>
    </div>
</div>
`})))()}var b;function init_hierarchical_table(){return(init_hierarchical_table=e((()=>{b=`:host{font-family:var(--ds-font-family);display:block}.ds-hierarchical-table__wrapper{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);width:100%;color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);overflow:hidden}.ds-hierarchical-table__wrapper[data-bordered=false]{box-shadow:none;border-color:#0000}.ds-hierarchical-table__scroll{-webkit-overflow-scrolling:touch;width:100%;overflow:auto}.ds-hierarchical-table{box-sizing:border-box;border-collapse:collapse;width:100%;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}.ds-hierarchical-table__header-cell{z-index:var(--ds-z-dropdown);padding:var(--ds-space-3) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface-muted);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);line-height:var(--ds-line-height-tight);text-align:left;white-space:nowrap;position:sticky;top:0}.ds-hierarchical-table__header-cell[data-align=center]{text-align:center}.ds-hierarchical-table__header-cell[data-align=end],.ds-hierarchical-table__cell--num{text-align:right}.ds-hierarchical-table__row{border-bottom:1px solid var(--ds-color-border);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);outline:none}.ds-hierarchical-table__row:last-child{border-bottom:none}@media (hover:hover){.ds-hierarchical-table[data-hoverable=true] .ds-hierarchical-table__row:not(.ds-hierarchical-table__row--group):hover{background:var(--ds-color-surface-sunken)}}.ds-hierarchical-table__row:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-hierarchical-table__row--group{background:var(--ds-color-surface-muted)}.ds-hierarchical-table__row--group[aria-level="2"]{background:var(--ds-color-surface-sunken)}@media (hover:hover){.ds-hierarchical-table__row--group:hover{background:var(--ds-color-surface-sunken)}}.ds-hierarchical-table__row--selected{background:var(--ds-color-primary-subtle)}.ds-hierarchical-table__row--disabled{opacity:.55}.ds-hierarchical-table__cell{padding:var(--ds-space-3) var(--ds-space-4);vertical-align:middle}.ds-hierarchical-table[data-dense=true] .ds-hierarchical-table__header-cell,.ds-hierarchical-table[data-dense=true] .ds-hierarchical-table__cell{padding:var(--ds-space-1) var(--ds-space-3)}.ds-hierarchical-table[data-striped=true] .ds-hierarchical-table__body .ds-hierarchical-table__row:nth-child(2n):not(.ds-hierarchical-table__row--group){background:var(--ds-color-surface-muted)}.ds-hierarchical-table__cell--tree{padding-inline-start:calc(var(--ds-space-4) + var(--ds-hierarchy-level,0) * var(--ds-space-5))}.ds-hierarchical-table__tree{align-items:center;gap:var(--ds-space-2);min-width:0;display:flex}.ds-hierarchical-table__tree-label{text-overflow:ellipsis;white-space:nowrap;font-weight:var(--ds-font-weight-medium);overflow:hidden}.ds-hierarchical-table__toggle,.ds-hierarchical-table__toggle-spacer{width:calc(var(--ds-size-base) * 1.25);height:calc(var(--ds-size-base) * 1.25);flex:none;justify-content:center;align-items:center;display:inline-flex}.ds-hierarchical-table__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:none;padding:0}@media (hover:hover){.ds-hierarchical-table__toggle:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-hierarchical-table__toggle:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-hierarchical-table__cell--group{background:inherit}.ds-hierarchical-table__group{align-items:center;gap:var(--ds-space-2);min-width:0;flex-wrap:wrap;padding-inline-start:calc(var(--ds-hierarchy-level,0) * var(--ds-space-6));display:flex}.ds-hierarchical-table__group-field{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.ds-hierarchical-table__group-label{color:var(--ds-color-text);font-weight:var(--ds-font-weight-semibold);line-height:var(--ds-line-height-tight)}.ds-hierarchical-table__group-count{padding:1px var(--ds-space-2);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);white-space:nowrap;align-items:center;display:inline-flex}.ds-hierarchical-table__cell--group-total{color:var(--ds-color-text);font-weight:var(--ds-font-weight-semibold);font-variant-numeric:tabular-nums;white-space:nowrap}.ds-hierarchical-table__status{padding:var(--ds-space-6) var(--ds-space-4);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);text-align:center}.ds-hierarchical-table__status-content{align-items:center;gap:var(--ds-space-2);display:inline-flex}@media (pointer:coarse){.ds-hierarchical-table__toggle{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}.ds-hierarchical-table__toggle-spacer{width:var(--ds-touch-target-min)}}@media (prefers-reduced-motion:reduce){.ds-hierarchical-table__row,.ds-hierarchical-table__toggle{transition:none}}`})))()}var x;function init_hierarchical_table$1(){return(init_hierarchical_table$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL2hpZXJhcmNoaWNhbC10YWJsZS9oaWVyYXJjaGljYWwtdGFibGUuaHRtbA(),init_hierarchical_table(),d(),i(),p(),h(),_(),x=class DsHierarchicalTable{columns=a([]);rows=a([]);mode=a(`tree`);cellTemplates=a(new Map);sort=t(null);selectable=a(!0);loading=a(!1);loadingText=a(`Loading data`);emptyText=a(`No data`);ariaLabel=a(void 0);dense=a(!1);striped=a(!1);hoverable=a(!0);bordered=a(!0);stickyHeader=a(!1);maxHeight=a(void 0);size=a(void 0);rowActivate=r();rowToggle=r();groupCellSpan=f(()=>{let e=this.columns(),t=e.findIndex(e=>e.aggregate);return Math.max(t<0?e.length:t,1)});aggregateColumns=f(()=>this.columns().slice(this.groupCellSpan()));cellTemplate(e){return this.cellTemplates().get(e)??null}cellValue(e,t){return e.cells[t.id]??``}cellContext(e,t){let n=this.cellValue(e,t);return{$implicit:n,value:n,row:e.data,rowId:e.id,columnId:t.id,level:e.level}}sortDirection(e){let t=this.sort();return!t||t.columnId!==e?null:t.direction}ariaSort(e){if(!e.sortable)return null;let t=this.sortDirection(e.id);return t===`asc`?`ascending`:t===`desc`?`descending`:`none`}onSortRequest(e,t){e.sortable&&this.sort.set({columnId:e.id,direction:t})}onRowClick(e){e.disabled||(e.kind===`group`?this.rowToggle.emit(e):this.selectable()&&this.rowActivate.emit(e))}onRowKeydown(e,t){(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.onRowClick(t))}onToggle(e,t){e.stopPropagation(),t.disabled||this.rowToggle.emit(t)}static propDecorators={columns:[{type:c,args:[{isSignal:!0,alias:`columns`,required:!1}]}],rows:[{type:c,args:[{isSignal:!0,alias:`rows`,required:!1}]}],mode:[{type:c,args:[{isSignal:!0,alias:`mode`,required:!1}]}],cellTemplates:[{type:c,args:[{isSignal:!0,alias:`cellTemplates`,required:!1}]}],sort:[{type:c,args:[{isSignal:!0,alias:`sort`,required:!1}]},{type:s,args:[`sortChange`]}],selectable:[{type:c,args:[{isSignal:!0,alias:`selectable`,required:!1}]}],loading:[{type:c,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingText:[{type:c,args:[{isSignal:!0,alias:`loadingText`,required:!1}]}],emptyText:[{type:c,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],ariaLabel:[{type:c,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],dense:[{type:c,args:[{isSignal:!0,alias:`dense`,required:!1}]}],striped:[{type:c,args:[{isSignal:!0,alias:`striped`,required:!1}]}],hoverable:[{type:c,args:[{isSignal:!0,alias:`hoverable`,required:!1}]}],bordered:[{type:c,args:[{isSignal:!0,alias:`bordered`,required:!1}]}],stickyHeader:[{type:c,args:[{isSignal:!0,alias:`stickyHeader`,required:!1}]}],maxHeight:[{type:c,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:c,args:[{isSignal:!0,alias:`size`,required:!1}]}],rowActivate:[{type:s,args:[`rowActivate`]}],rowToggle:[{type:s,args:[`rowToggle`]}]}},x=u([n({selector:`ds-hierarchical-table`,imports:[m,v,g,l],template:y,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[b]})],x)})))()}export{init_hierarchical_table$1 as n,x as t};