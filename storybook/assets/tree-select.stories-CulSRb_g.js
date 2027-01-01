import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,In as o,L as s,M as c,Mt as ee,N as l,Nn as te,Ot as u,Q as d,Rt as ne,X as f,jn as p,jt as re,ot as ie,q as m,wt as ae,z as h}from"./angular-platform-DAXuvqrY.js";import{n as g,t as _}from"./icon-Ee1NsuwR.js";import{n as oe,t as v}from"./input-Dx94elw2.js";import{i as y,n as b}from"./forms-DipA68P9.js";import{n as x,t as S}from"./overlay.service-BILAcMQu.js";import{i as C,t as w}from"./hierarchy-core-Dlm641bz.js";import{n as T,t as E}from"./checkbox-tree-summary-DUOtZ_j2.js";import{a as D,i as O,n as se,o as ce,r as le,t as ue}from"./checkbox-tree.utils-CV893_Yy.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L3RyZWUtc2VsZWN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L3RyZWUtc2VsZWN0Lmh0bWw=e((()=>{k=`<div class="ds-tree-select">
    @if (label()) {
    <span class="ds-tree-select__label" [id]="labelId">
        {{ label() }} @if (required()) {
        <span class="ds-tree-select__required" aria-hidden="true">*</span>
        }
    </span>
    }

    <ds-tree-select-trigger
        [triggerId]="triggerId()"
        [open]="open()"
        [disabled]="isDisabled()"
        [invalid]="isInvalid()"
        [readonly]="readonly()"
        [required]="required()"
        [hasValue]="hasValue()"
        [displayText]="displayText()"
        [labelledBy]="label() ? labelId : null"
        [ariaLabel]="label() ? null : (ariaLabel() ?? null)"
        [panelId]="panelId"
        [showClear]="showClear()"
        [clearLabel]="clearLabel()"
        (triggerClicked)="onTriggerClick()"
        (triggerKeydown)="onTriggerKeydown($event)"
        (focused)="onTriggerFocus($event)"
        (blurred)="onTriggerBlur($event)"
        (clearRequested)="clear()"
    />

    @if (error()) {
    <p
        class="ds-tree-select__message ds-tree-select__message--error"
        [id]="errorId"
    >
        {{ error() }}
    </p>
    } @else if (hint()) {
    <p class="ds-tree-select__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <ds-tree-select-panel
        [panelId]="panelId"
        [searchId]="searchId"
        [nodes]="nodes()"
        [selectedIds]="selectedIds()"
        [(query)]="query"
        [(expandedIds)]="expandedIds"
        [multiple]="multiple()"
        [showFilter]="showFilter()"
        [showSummary]="showSummary()"
        [showCounts]="showCounts()"
        [filterLabel]="filterLabel()"
        [filterPlaceholder]="filterPlaceholder()"
        [emptyText]="emptyText()"
        [noResultsText]="noResultsText()"
        [maxHeight]="maxHeight()"
        [size]="size()"
        [disabled]="isDisabled()"
        [readonly]="readonly()"
        [ariaLabel]="ariaLabel()"
        (singleSelected)="selectSingle($event)"
        (multiChanged)="onMultiChanged($event)"
    />
</ng-template>
`})))()}var A;function init_tree_select(){return(init_tree_select=e((()=>{A=`:host{font-family:var(--ds-font-family);display:block}.ds-tree-select{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-tree-select__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-tree-select__required{color:var(--ds-color-danger)}.ds-tree-select__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-tree-select__message--error{color:var(--ds-color-danger)}`})))()}var j;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtcGFuZWwvdHJlZS1zZWxlY3QtcGFuZWwuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtcGFuZWwvdHJlZS1zZWxlY3QtcGFuZWwuaHRtbA=e((()=>{j=`<div
    class="ds-tree-select__panel"
    [id]="panelId()"
    role="dialog"
    aria-label="Choose option"
>
    @if (showFilter()) {
    <ds-input
        class="ds-tree-select__search"
        [id]="searchId()"
        [ariaLabel]="filterLabel()"
        [placeholder]="filterPlaceholder()"
        prefixIcon="search"
        [clearable]="true"
        [size]="size()"
        [disabled]="disabled()"
        [value]="query()"
        (valueChange)="query.set($event)"
    />
    }

    @if (isEmpty()) {
    <div class="ds-tree-select__empty">{{ emptyMessage() }}</div>
    } @else if (multiple()) {
    <ds-tree-select-multi-list
        [rows]="multiRows()"
        [showCounts]="showCounts()"
        [disabled]="disabled()"
        [readonly]="readonly()"
        [ariaLabel]="ariaLabel() ?? 'Options'"
        [maxHeight]="maxHeight()"
        (expandedToggle)="onExpandedToggle($event)"
        (nodeToggled)="onMultiToggle($event)"
    />
    @if (showSummary()) {
    <div class="ds-tree-select__summary">
        <ds-checkbox-tree-summary
            [selection]="multiSelection()"
            [size]="size()"
        />
    </div>
    } } @else {
    <ds-tree-select-single-list
        [rows]="singleRows()"
        [selectedIds]="selectedIds()"
        [disabled]="disabled()"
        [readonly]="readonly()"
        [ariaLabel]="ariaLabel() ?? 'Options'"
        [maxHeight]="maxHeight()"
        (expandedToggle)="onExpandedToggle($event)"
        (nodeSelected)="onSingleSelect($event)"
    />
    }
</div>
`})))()}var M;function init_tree_select_panel(){return(init_tree_select_panel=e((()=>{M=`:host{display:block}.ds-tree-select__panel{box-sizing:border-box;gap:var(--ds-space-1);min-width:100%;max-width:calc(100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 14, 100vh - var(--ds-space-5) * 2);flex-direction:column;display:flex}@supports (height:100dvh){.ds-tree-select__panel{max-height:min(var(--ds-size-base) * 14, 100dvh - var(--ds-space-5) * 2)}}.ds-tree-select__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-tree-select-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow:auto}@keyframes ds-tree-select-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-tree-select__panel{animation:none}}.ds-tree-select__search{padding:var(--ds-space-1);flex:none}.ds-tree-select__empty{padding:var(--ds-space-3);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);text-align:center}.ds-tree-select__summary{padding:var(--ds-space-2);border-top:1px solid var(--ds-color-border)}`})))()}function nodeIndex(e){let t=new Map,visit=e=>{for(let n of e)t.set(n.id,n),n.children?.length&&visit(n.children)};return visit(e),t}function filterTree(e,t){if(!t)return e;let n=[];for(let r of e){if(r.name.toLowerCase().includes(t)){n.push(r);continue}let e=filterTree(r.children??[],t);e.length>0&&n.push({...r,children:e})}return n}function collectBranchIds(e){let t=[],visit=e=>{for(let n of e)n.children?.length&&(t.push(n.id),visit(n.children))};return visit(e),t}function toHierarchyNodes(e){return e.map(e=>({id:e.id,data:e,disabled:e.disabled,children:e.children?.length?toHierarchyNodes(e.children):void 0}))}function normalizeSelectedIds(e,t){return t?Array.isArray(e)?e.filter(e=>typeof e==`string`):typeof e==`string`?[e]:[]:typeof e==`string`?[e]:Array.isArray(e)&&typeof e[0]==`string`?[e[0]]:[]}function normalizeWriteValue(e,t){return t?Array.isArray(e)?e.filter(e=>typeof e==`string`):typeof e==`string`?[e]:[]:typeof e==`string`?e:Array.isArray(e)&&typeof e[0]==`string`?e[0]:null}function treeSelectSingleRows(e,t,n){let r=filterTree(e,t),i=t?new Set(collectBranchIds(r)):n;return w(toHierarchyNodes(r),i)}function treeSelectMultiRows(e,t,n,r){let i=O(t.roots,n),a=n?new Set(collectBranchIds(filterTree(e,n))):r;return se(i,a,n.length>0,new Set)}function init_tree_select_utils(){return(init_tree_select_utils=e((()=>{D(),C()})))()}var N;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtbXVsdGktbGlzdC90cmVlLXNlbGVjdC1tdWx0aS1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtbXVsdGktbGlzdC90cmVlLXNlbGVjdC1tdWx0aS1saXN0Lmh0bWw=e((()=>{N=`<ul
    class="ds-tree-select__list"
    role="tree"
    aria-multiselectable="true"
    [attr.aria-label]="ariaLabel()"
    [style.max-height]="maxHeight()"
>
    @for (node of rows(); track node.id) {
    <li
        class="ds-tree-select__row"
        role="treeitem"
        [attr.aria-level]="node.level + 1"
        [attr.aria-expanded]="node.isLeaf ? null : node.isExpanded"
        [attr.aria-checked]="
            node.isIndeterminate ? 'mixed' : node.isChecked ? 'true' : 'false'
        "
        [attr.aria-disabled]="node.isDisabled ? 'true' : null"
        [style.--ds-tree-level]="node.level"
    >
        @if (node.isLeaf) {
        <span class="ds-tree-select__toggle-spacer" aria-hidden="true"></span>
        } @else {
        <button
            type="button"
            class="ds-tree-select__toggle"
            tabindex="-1"
            [attr.aria-label]="
                node.isExpanded
                    ? 'Collapse ' + node.name
                    : 'Expand ' + node.name
            "
            (click)="onExpandedToggle(node.id)"
        >
            <ds-icon
                [name]="node.isExpanded ? 'chevron-down' : 'chevron-right'"
                size="sm"
                aria-hidden="true"
            />
        </button>
        }
        <button
            type="button"
            class="ds-tree-select__option"
            role="checkbox"
            [attr.aria-checked]="
                node.isIndeterminate
                    ? 'mixed'
                    : node.isChecked
                      ? 'true'
                      : 'false'
            "
            [disabled]="node.isDisabled || disabled() || readonly()"
            (click)="onNodeToggle(node.id)"
        >
            <span
                class="ds-tree-select__checkbox"
                [class.ds-tree-select__checkbox--checked]="node.isChecked"
                [class.ds-tree-select__checkbox--indeterminate]="
                    node.isIndeterminate
                "
                aria-hidden="true"
            >
                @if (node.isIndeterminate) {
                <span class="ds-tree-select__dash"></span>
                } @else if (node.isChecked) {
                <ds-icon name="check" size="sm" />
                }
            </span>
            <span class="ds-tree-select__option-label">
                {{ node.name }}
            </span>
            @if (showCounts() && !node.isLeaf) {
            <span class="ds-tree-select__count">
                ({{ node.selectedCount }}/{{ node.totalCount }})
            </span>
            }
        </button>
    </li>
    }
</ul>
`})))()}var P;function init_tree_select_multi_list(){return(init_tree_select_multi_list=e((()=>{P=`.ds-tree-select__list{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.ds-tree-select__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-tree-select__row{min-height:var(--ds-touch-target-min)}}.ds-tree-select__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-tree-select__row{transition:none}}@media (hover:hover){.ds-tree-select__row:hover{background:var(--ds-color-surface-sunken)}}.ds-tree-select__toggle,.ds-tree-select__toggle-spacer{width:var(--ds-control-height);height:var(--ds-control-height);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tree-select__toggle,.ds-tree-select__toggle-spacer{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tree-select__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none}@media (hover:hover){.ds-tree-select__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-tree-select__toggle:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree-select__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);flex:1;display:flex}@media (pointer:coarse){.ds-tree-select__option{min-height:var(--ds-touch-target-min)}}.ds-tree-select__option{color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-align:left;cursor:pointer;background:0 0;border:none;padding:0}.ds-tree-select__option:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree-select__option:disabled{opacity:.55;cursor:not-allowed}.ds-tree-select__option-label{min-width:0;color:var(--ds-color-text);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}.ds-tree-select__checkbox{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface);color:var(--ds-color-on-primary);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-tree-select__checkbox{transition:none}}.ds-tree-select__checkbox--checked,.ds-tree-select__checkbox--indeterminate{border-color:var(--ds-color-primary);background:var(--ds-color-primary)}.ds-tree-select__dash{width:55%;height:max(2px, var(--ds-icon-size-sm) * .18);border-radius:var(--ds-radius-full);background:currentColor}.ds-tree-select__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);white-space:nowrap;font-variant-numeric:tabular-nums;margin-inline-start:auto}`})))()}var F;function init_tree_select_multi_list$1(){return(init_tree_select_multi_list$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtbXVsdGktbGlzdC90cmVlLXNlbGVjdC1tdWx0aS1saXN0Lmh0bWw(),init_tree_select_multi_list(),c(),g(),F=class DsTreeSelectMultiList{rows=l.required();showCounts=l(!0);disabled=l(!1);readonly=l(!1);ariaLabel=l(`Options`);maxHeight=l(`30vh`);expandedToggle=a();nodeToggled=a();onExpandedToggle(e){this.expandedToggle.emit(e)}onNodeToggle(e){this.nodeToggled.emit(e)}static propDecorators={rows:[{type:f,args:[{isSignal:!0,alias:`rows`,required:!0}]}],showCounts:[{type:f,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],maxHeight:[{type:f,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],expandedToggle:[{type:d,args:[`expandedToggle`]}],nodeToggled:[{type:d,args:[`nodeToggled`]}]}},F=p([i({selector:`ds-tree-select-multi-list`,imports:[_],template:N,styles:[P]})],F)})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QuaHRtbA=e((()=>{I=`<ul
    class="ds-tree-select__list"
    role="tree"
    [attr.aria-label]="ariaLabel()"
    [style.max-height]="maxHeight()"
>
    @for (row of rows(); track row.id) {
    <li
        class="ds-tree-select__row"
        role="treeitem"
        [attr.aria-level]="row.level + 1"
        [attr.aria-expanded]="row.isLeaf ? null : row.isExpanded"
        [attr.aria-selected]="isSelected(row.id)"
        [attr.aria-disabled]="row.node.data.disabled ? 'true' : null"
        [style.--ds-tree-level]="row.level"
    >
        @if (row.hasChildren) {
        <button
            type="button"
            class="ds-tree-select__toggle"
            tabindex="-1"
            [attr.aria-label]="
                row.isExpanded
                    ? 'Collapse ' + row.node.data.name
                    : 'Expand ' + row.node.data.name
            "
            (click)="onExpandedToggle(row.id)"
        >
            <ds-icon
                [name]="row.isExpanded ? 'chevron-down' : 'chevron-right'"
                size="sm"
                aria-hidden="true"
            />
        </button>
        } @else {
        <span class="ds-tree-select__toggle-spacer" aria-hidden="true"></span>
        }
        <button
            type="button"
            class="ds-tree-select__option"
            [disabled]="row.node.data.disabled || disabled() || readonly()"
            (click)="onNodeSelect(row.node.data)"
        >
            <span class="ds-tree-select__option-label">
                {{ row.node.data.name }}
            </span>
            @if (isSelected(row.id)) {
            <ds-icon
                class="ds-tree-select__check"
                name="check"
                size="sm"
                aria-hidden="true"
            />
            }
        </button>
    </li>
    }
</ul>
`})))()}var L;function init_tree_select_single_list(){return(init_tree_select_single_list=e((()=>{L=`.ds-tree-select__list{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.ds-tree-select__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-tree-select__row{min-height:var(--ds-touch-target-min)}}.ds-tree-select__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-tree-select__row{transition:none}}@media (hover:hover){.ds-tree-select__row:hover{background:var(--ds-color-surface-sunken)}}.ds-tree-select__toggle,.ds-tree-select__toggle-spacer{width:var(--ds-control-height);height:var(--ds-control-height);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tree-select__toggle,.ds-tree-select__toggle-spacer{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tree-select__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none}@media (hover:hover){.ds-tree-select__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-tree-select__toggle:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree-select__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);flex:1;display:flex}@media (pointer:coarse){.ds-tree-select__option{min-height:var(--ds-touch-target-min)}}.ds-tree-select__option{color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-align:left;cursor:pointer;background:0 0;border:none;padding:0}.ds-tree-select__option:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree-select__option:disabled{opacity:.55;cursor:not-allowed}.ds-tree-select__option-label{min-width:0;color:var(--ds-color-text);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}.ds-tree-select__check{color:var(--ds-color-primary);flex:none}`})))()}var R;function init_tree_select_single_list$1(){return(init_tree_select_single_list$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QvdHJlZS1zZWxlY3Qtc2luZ2xlLWxpc3QuaHRtbA(),init_tree_select_single_list(),c(),g(),R=class DsTreeSelectSingleList{rows=l.required();selectedIds=l([]);disabled=l(!1);readonly=l(!1);ariaLabel=l(`Options`);maxHeight=l(`30vh`);expandedToggle=a();nodeSelected=a();isSelected(e){return this.selectedIds().includes(e)}onExpandedToggle(e){this.expandedToggle.emit(e)}onNodeSelect(e){this.nodeSelected.emit(e)}static propDecorators={rows:[{type:f,args:[{isSignal:!0,alias:`rows`,required:!0}]}],selectedIds:[{type:f,args:[{isSignal:!0,alias:`selectedIds`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],maxHeight:[{type:f,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],expandedToggle:[{type:d,args:[`expandedToggle`]}],nodeSelected:[{type:d,args:[`nodeSelected`]}]}},R=p([i({selector:`ds-tree-select-single-list`,imports:[_],template:I,styles:[L]})],R)})))()}var z;function init_tree_select_panel$1(){return(init_tree_select_panel$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtcGFuZWwvdHJlZS1zZWxlY3QtcGFuZWwuaHRtbA(),init_tree_select_panel(),c(),oe(),T(),D(),init_tree_select_utils(),init_tree_select_multi_list$1(),init_tree_select_single_list$1(),z=class DsTreeSelectPanel{panelId=l.required();searchId=l.required();nodes=l([]);selectedIds=l([]);query=n(``);expandedIds=n([]);multiple=l(!1);showFilter=l(!0);showSummary=l(!1);showCounts=l(!0);filterLabel=l(`Filter`);filterPlaceholder=l(`Search nodes`);emptyText=l(`No options`);noResultsText=l(`No matches`);maxHeight=l(`30vh`);size=l(void 0);disabled=l(!1);readonly=l(!1);ariaLabel=l(void 0);singleSelected=a();multiChanged=a();normalizedQuery=h(()=>this.query().trim().toLowerCase());expandedSet=h(()=>new Set(this.expandedIds()));singleRows=h(()=>treeSelectSingleRows(this.nodes(),this.normalizedQuery(),this.expandedSet()));multiModel=h(()=>ue(this.nodes(),new Set(this.selectedIds())));multiSelection=h(()=>le(this.multiModel(),this.selectedIds()).selection);multiRows=h(()=>treeSelectMultiRows(this.nodes(),this.multiModel(),this.normalizedQuery(),this.expandedSet()));isEmpty=h(()=>this.multiple()?this.multiRows().length===0:this.singleRows().length===0);emptyMessage=h(()=>this.normalizedQuery().length>0&&this.nodes().length>0?this.noResultsText():this.emptyText());onExpandedToggle(e){let t=this.expandedIds();this.expandedIds.set(t.includes(e)?t.filter(t=>t!==e):[...t,e])}onSingleSelect(e){this.singleSelected.emit(e)}onMultiToggle(e){let t=this.selectedIds(),n=ce(this.multiModel(),t,e);n.length===t.length&&n.every((e,n)=>e===t[n])||this.multiChanged.emit(n)}static propDecorators={panelId:[{type:f,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],searchId:[{type:f,args:[{isSignal:!0,alias:`searchId`,required:!0}]}],nodes:[{type:f,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],selectedIds:[{type:f,args:[{isSignal:!0,alias:`selectedIds`,required:!1}]}],query:[{type:f,args:[{isSignal:!0,alias:`query`,required:!1}]},{type:d,args:[`queryChange`]}],expandedIds:[{type:f,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:d,args:[`expandedIdsChange`]}],multiple:[{type:f,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],showFilter:[{type:f,args:[{isSignal:!0,alias:`showFilter`,required:!1}]}],showSummary:[{type:f,args:[{isSignal:!0,alias:`showSummary`,required:!1}]}],showCounts:[{type:f,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],filterLabel:[{type:f,args:[{isSignal:!0,alias:`filterLabel`,required:!1}]}],filterPlaceholder:[{type:f,args:[{isSignal:!0,alias:`filterPlaceholder`,required:!1}]}],emptyText:[{type:f,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],noResultsText:[{type:f,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],maxHeight:[{type:f,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],singleSelected:[{type:d,args:[`singleSelected`]}],multiChanged:[{type:d,args:[`multiChanged`]}]}},z=p([i({selector:`ds-tree-select-panel`,imports:[v,E,F,R],template:j,styles:[M]})],z)})))()}var B;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtdHJpZ2dlci90cmVlLXNlbGVjdC10cmlnZ2VyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtdHJpZ2dlci90cmVlLXNlbGVjdC10cmlnZ2VyLmh0bWw=e((()=>{B=`<div
    class="ds-tree-select__control"
    [class.ds-tree-select__control--open]="open()"
    [class.ds-tree-select__control--invalid]="invalid()"
    [class.ds-tree-select__control--disabled]="disabled()"
>
    <button
        #triggerEl
        type="button"
        class="ds-tree-select__trigger"
        role="combobox"
        aria-haspopup="dialog"
        [id]="triggerId()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="open() ? panelId() : null"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-readonly]="readonly() ? 'true' : null"
        [disabled]="disabled()"
        (click)="onTriggerClick()"
        (keydown)="onTriggerKeydown($event)"
        (focus)="onTriggerFocus($event)"
        (blur)="onTriggerBlur($event)"
    >
        <span
            class="ds-tree-select__value"
            [class.ds-tree-select__value--placeholder]="!hasValue()"
        >
            {{ displayText() }}
        </span>
        <ds-icon
            class="ds-tree-select__chevron"
            [class.ds-tree-select__chevron--open]="open()"
            name="chevron-down"
            size="sm"
            aria-hidden="true"
        />
    </button>

    @if (showClear()) {
    <button
        type="button"
        class="ds-tree-select__clear"
        [attr.aria-label]="clearLabel()"
        (click)="onClearClick($event)"
    >
        <ds-icon name="x" size="sm" aria-hidden="true" />
    </button>
    }
</div>
`})))()}var V;function init_tree_select_trigger(){return(init_tree_select_trigger=e((()=>{V=`:host{display:block}.ds-tree-select__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-tree-select__control{min-height:var(--ds-touch-target-min)}}.ds-tree-select__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-tree-select__control:focus-within,.ds-tree-select__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-tree-select__control--invalid{border-color:var(--ds-color-danger)}.ds-tree-select__control--invalid:focus-within,.ds-tree-select__control--invalid.ds-tree-select__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-tree-select__control--disabled{opacity:.55}.ds-tree-select__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-tree-select__trigger{min-height:var(--ds-touch-target-min)}}.ds-tree-select__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-tree-select__trigger:focus{outline:none}.ds-tree-select__trigger:disabled{cursor:not-allowed}.ds-tree-select__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-tree-select__value--placeholder{color:var(--ds-color-text-subtle)}.ds-tree-select__chevron{color:var(--ds-color-text-subtle);transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none}.ds-tree-select__chevron--open{transform:rotate(180deg)}.ds-tree-select__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tree-select__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tree-select__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-tree-select__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-tree-select__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}`})))()}var H;function init_tree_select_trigger$1(){return(init_tree_select_trigger$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L2NvbXBvbmVudHMvdHJlZS1zZWxlY3QtdHJpZ2dlci90cmVlLXNlbGVjdC10cmlnZ2VyLmh0bWw(),init_tree_select_trigger(),c(),g(),H=class DsTreeSelectTrigger{hostRef=r(m);triggerRef=s(`triggerEl`);hostElement=this.hostRef.nativeElement;triggerId=l.required();open=l(!1);disabled=l(!1);invalid=l(!1);readonly=l(!1);required=l(!1);hasValue=l(!1);displayText=l.required();labelledBy=l(null);ariaLabel=l(null);panelId=l.required();showClear=l(!1);clearLabel=l(`Clear selection`);triggerClicked=a();triggerKeydown=a();focused=a();blurred=a();clearRequested=a();focus(){this.triggerRef()?.nativeElement.focus()}onTriggerClick(){this.triggerClicked.emit()}onTriggerKeydown(e){this.triggerKeydown.emit(e)}onTriggerFocus(e){this.focused.emit(e)}onTriggerBlur(e){this.blurred.emit(e)}onClearClick(e){e.stopPropagation(),this.clearRequested.emit()}static propDecorators={triggerRef:[{type:t,args:[`triggerEl`,{isSignal:!0}]}],triggerId:[{type:f,args:[{isSignal:!0,alias:`triggerId`,required:!0}]}],open:[{type:f,args:[{isSignal:!0,alias:`open`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!1}]}],hasValue:[{type:f,args:[{isSignal:!0,alias:`hasValue`,required:!1}]}],displayText:[{type:f,args:[{isSignal:!0,alias:`displayText`,required:!0}]}],labelledBy:[{type:f,args:[{isSignal:!0,alias:`labelledBy`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],panelId:[{type:f,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],showClear:[{type:f,args:[{isSignal:!0,alias:`showClear`,required:!1}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],triggerClicked:[{type:d,args:[`triggerClicked`]}],triggerKeydown:[{type:d,args:[`triggerKeydown`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}],clearRequested:[{type:d,args:[`clearRequested`]}]}},H=p([i({selector:`ds-tree-select-trigger`,imports:[_],template:B,styles:[V]})],H)})))()}var DsTreeSelectOverlay;function init_tree_select_overlay(){return(init_tree_select_overlay=e((()=>{DsTreeSelectOverlay=class{overlayService;ref=null;constructor(e){this.overlayService=e}get isOpen(){return this.ref!==null}open(e){let t=null;t=this.overlayService.openTemplate({template:e.template,anchor:e.anchor,placement:e.placement,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!0,density:e.density,onClose:()=>{this.ref===t&&(this.ref=null,e.onClosed())}}),this.ref=t,e.onOpened()}close(e){this.ref?.close(e)}destroy(){this.close(`destroy`),this.ref=null}}})))()}var U,W;function init_tree_select$1(){return(init_tree_select$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUtc2VsZWN0L3RyZWUtc2VsZWN0Lmh0bWw(),init_tree_select(),c(),y(),x(),init_tree_select_panel$1(),init_tree_select_trigger$1(),init_tree_select_overlay(),init_tree_select_utils(),U=0,W=class DsTreeSelect{host=r(m);injector=r(u);overlay=new DsTreeSelectOverlay(r(S));triggerRef=s(H);templateRef=s(`overlayTemplate`);fallbackId=`ds-tree-select-${++U}`;formDisabled=ne(!1);onChange=()=>void 0;onTouched=()=>void 0;nodes=l([]);value=n(null);expandedIds=n([]);query=n(``);open=n(!1);multiple=l(!1);placeholder=l(`Select an option`);label=l(void 0);hint=l(void 0);error=l(void 0);ariaLabel=l(void 0);filterLabel=l(`Filter`);filterPlaceholder=l(`Search nodes`);emptyText=l(`No options`);noResultsText=l(`No matches`);maxHeight=l(`30vh`);showFilter=l(!0);showSummary=l(!1);showCounts=l(!0);clearable=l(!1);clearLabel=l(`Clear selection`);disabled=l(!1);readonly=l(!1);required=l(!1);invalid=l(!1);size=l(void 0);id=l(void 0);placement=l(`bottom-start`);changed=a();opened=a();closed=a();cleared=a();focused=a();blurred=a();triggerId=h(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;panelId=`${this.fallbackId}-panel`;searchId=`${this.fallbackId}-search`;isDisabled=h(()=>this.disabled()||this.formDisabled());isInvalid=h(()=>!!this.error()||this.invalid());selectedIds=h(()=>normalizeSelectedIds(this.value(),this.multiple()));nodeIndex=h(()=>nodeIndex(this.nodes()));hasValue=h(()=>this.selectedIds().length>0);showClear=h(()=>this.clearable()&&this.hasValue()&&!this.isDisabled()&&!this.readonly());displayText=h(()=>{let e=this.selectedIds();if(this.multiple())return e.length>0?`${e.length} selected`:this.placeholder();let t=e[0];return t?this.nodeIndex().get(t)?.name??this.placeholder():this.placeholder()});constructor(){re(()=>{let e=this.open(),t=this.templateRef(),n=this.triggerRef();e&&t&&n&&!this.overlay.isOpen?this.openOverlay(t,n.hostElement):!e&&this.overlay.isOpen&&this.overlay.close(`programmatic`)}),r(ae).onDestroy(()=>this.overlay.destroy())}writeValue(e){this.value.set(normalizeWriteValue(e,this.multiple()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.overlay.close(`trigger`):this.openPanel())}onTriggerKeydown(e){this.isDisabled()||(e.key===`ArrowDown`&&!this.open()?(e.preventDefault(),this.openPanel()):e.key===`Escape`&&this.open()&&(e.preventDefault(),this.overlay.close(`escape`)))}onTriggerFocus(e){this.focused.emit(e)}onTriggerBlur(e){this.onTouched(),this.blurred.emit(e)}selectSingle(e){this.isDisabled()||this.readonly()||e.disabled||(this.commitValue(e.id),this.overlay.close(`select`),this.triggerRef()?.focus())}onMultiChanged(e){this.isDisabled()||this.readonly()||this.commitValue(e)}clear(){this.isDisabled()||this.readonly()||(this.commitValue(this.multiple()?[]:null),this.cleared.emit(),this.triggerRef()?.focus())}commitValue(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}openPanel(){this.isDisabled()||this.readonly()||(this.query.set(``),this.open.set(!0))}openOverlay(e,t){this.overlay.open({template:e,anchor:t,placement:this.placement(),density:this.size()??void 0,onOpened:()=>this.opened.emit(),onClosed:()=>{this.open()&&this.open.set(!1),this.closed.emit()}}),ie(()=>{let e=this.host.nativeElement.ownerDocument.getElementById(this.searchId);e instanceof HTMLInputElement&&e.focus()},{injector:this.injector})}static ctorParameters=()=>[];static propDecorators={triggerRef:[{type:t,args:[H,{isSignal:!0}]}],templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],nodes:[{type:f,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],value:[{type:f,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:d,args:[`valueChange`]}],expandedIds:[{type:f,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:d,args:[`expandedIdsChange`]}],query:[{type:f,args:[{isSignal:!0,alias:`query`,required:!1}]},{type:d,args:[`queryChange`]}],open:[{type:f,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:d,args:[`openChange`]}],multiple:[{type:f,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],placeholder:[{type:f,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],label:[{type:f,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:f,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:f,args:[{isSignal:!0,alias:`error`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],filterLabel:[{type:f,args:[{isSignal:!0,alias:`filterLabel`,required:!1}]}],filterPlaceholder:[{type:f,args:[{isSignal:!0,alias:`filterPlaceholder`,required:!1}]}],emptyText:[{type:f,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],noResultsText:[{type:f,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],maxHeight:[{type:f,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],showFilter:[{type:f,args:[{isSignal:!0,alias:`showFilter`,required:!1}]}],showSummary:[{type:f,args:[{isSignal:!0,alias:`showSummary`,required:!1}]}],showCounts:[{type:f,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],clearable:[{type:f,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],id:[{type:f,args:[{isSignal:!0,alias:`id`,required:!1}]}],placement:[{type:f,args:[{isSignal:!0,alias:`placement`,required:!1}]}],changed:[{type:d,args:[`changed`]}],opened:[{type:d,args:[`opened`]}],closed:[{type:d,args:[`closed`]}],cleared:[{type:d,args:[`cleared`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}]}},W=p([i({selector:`ds-tree-select`,imports:[H,z],providers:[{provide:b,useExisting:ee(()=>W),multi:!0}],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),te(`design:paramtypes`,[])],W)})))()}var G,K,q,J,Y,X,Z,Q,$;function init_tree_select_stories(){return(init_tree_select_stories=e((()=>{init_tree_select$1(),G=[{id:`workspace`,name:`Workspace`,children:[{id:`design`,name:`Design`,children:[{id:`tokens`,name:`Tokens`},{id:`components`,name:`Components`}]},{id:`engineering`,name:`Engineering`,children:[{id:`web`,name:`Web app`},{id:`packages`,name:`Packages`}]}]},{id:`archive`,name:`Archive`,children:[{id:`legacy`,name:`Legacy`}]}],K={title:`Tree/Tree select`,parameters:{docs:{description:{component:"`ds-tree-select` from `@design-system/tree` is a dropdown tree selector with single node or multiple leaf selection, filtering, summary, clear action, and Angular forms support.\n\n### When to use\n\n- Use for selecting one node or multiple leaves from a hierarchy inside a compact form field.\n\n### When not to use\n\n- Use `ds-select` for flat option lists, `ds-autocomplete` for typed flat filtering, and `ds-checkbox-tree` when the hierarchy should remain visible.\n- Use `ds-tree` for editing or reordering.\n\n### How to use\n\n- Set `nodes`, two-way `value`, `expandedIds`, `query`, and `open`, plus `multiple`, `label`, `hint`, `error`, `placeholder`, `showFilter`, `showSummary`, `showCounts`, `clearable`, `maxHeight`, `placement`, and form state inputs; listen to `changed`, `opened`, `closed`, and `cleared`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/tree/docs/design-system-components-checkbox-tree.md"}}},args:{value:`components`,multiple:!1,label:`Area`,placeholder:`Select an area`,clearable:!0,showFilter:!0,showSummary:!1,disabled:!1,readonly:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},value:{control:`object`}},render:e=>({props:{...e,nodes:G,expandedIds:[`workspace`,`design`,`engineering`]},moduleMetadata:{imports:[W]},template:`
            <ds-tree-select
                [nodes]="nodes"
                [(value)]="value"
                [(expandedIds)]="expandedIds"
                [multiple]="multiple"
                [label]="label"
                [placeholder]="placeholder"
                [clearable]="clearable"
                [showFilter]="showFilter"
                [showSummary]="showSummary"
                [disabled]="disabled"
                [readonly]="readonly"
                [size]="size"
            />
        `})},q={},J={args:{multiple:!0,value:[`tokens`,`web`],showSummary:!0}},Y={args:{value:null}},X={args:{disabled:!0}},Z={args:{readonly:!0}},Q={args:{size:`sm`}},$=[`Default`,`Multiple`,`Empty`,`Disabled`,`Readonly`,`Compact`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    multiple: true,
    value: ["tokens", "web"],
    showSummary: true
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    value: null
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_tree_select_stories();export{Q as Compact,q as Default,X as Disabled,Y as Empty,J as Multiple,Z as Readonly,$ as __namedExportsOrder,K as default};