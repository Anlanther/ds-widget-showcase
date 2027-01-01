import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,Ft as n,G as r,I as i,In as a,M as o,Mt as s,N as c,Nn as l,Ot as u,Q as d,Rt as f,V as p,X as m,jn as h,ot as g,q as _,wt as v,z as y}from"./angular-platform-DAXuvqrY.js";import{n as b,t as x}from"./icon-Ee1NsuwR.js";import{n as S,t as C}from"./input-Dx94elw2.js";import{i as ee,n as te}from"./forms-DipA68P9.js";import{n as ne,t as re}from"./checkbox-tree-summary-DUOtZ_j2.js";import{a as ie,i as w,n as T,o as E,r as D,t as O}from"./checkbox-tree.utils-CV893_Yy.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY2hlY2tib3gtdHJlZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY2hlY2tib3gtdHJlZS5odG1s=e((()=>{k=`<div
    class="ds-checkbox-tree"
    [class.ds-checkbox-tree--invalid]="isInvalid()"
    [class.ds-checkbox-tree--disabled]="isDisabled()"
    (focusout)="onFocusOut($event)"
>
    @if (label()) {
    <span class="ds-checkbox-tree__label" [id]="labelId()">
        {{ label() }} @if (required()) {
        <span class="ds-checkbox-tree__required" aria-hidden="true">*</span>
        }
    </span>
    } @if (showFilter()) {
    <ds-input
        class="ds-checkbox-tree__filter"
        [label]="filterLabel()"
        [placeholder]="filterPlaceholder()"
        prefixIcon="search"
        [clearable]="true"
        [size]="size()"
        [disabled]="isDisabled()"
        [value]="query()"
        (valueChange)="onQueryChange($event)"
    />
    }

    <ds-checkbox-tree-list
        [nodes]="visibleNodes()"
        [nodeElementId]="nodeElementId"
        [activeNodeId]="activeNodeId()"
        [emptyMessage]="emptyMessage()"
        [maxHeight]="maxHeight()"
        [treeDisabled]="isDisabled()"
        [invalid]="isInvalid()"
        [showCounts]="showCounts()"
        [treeAriaLabel]="treeAriaLabel()"
        [treeLabelledBy]="treeLabelledBy()"
        [treeDescribedBy]="describedBy()"
        (nodeFocused)="onRowFocus($event)"
        (nodeKeydown)="onNodeKeydown($event)"
        (nodeExpandedToggle)="onToggleExpanded($event)"
        (nodeSelectedToggle)="onToggleSelected($event)"
    />

    @if (error()) {
    <p
        class="ds-checkbox-tree__message ds-checkbox-tree__message--error"
        [id]="errorId()"
    >
        {{ error() }}
    </p>
    } @else if (hint()) {
    <p class="ds-checkbox-tree__message" [id]="hintId()">{{ hint() }}</p>
    } @if (showSummary()) {
    <ds-checkbox-tree-summary
        class="ds-checkbox-tree__summary"
        [selection]="selection()"
        [size]="size()"
    />
    }
</div>
`})))()}var A;function init_checkbox_tree(){return(init_checkbox_tree=e((()=>{A=`:host{font-family:var(--ds-font-family);display:block}.ds-checkbox-tree{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-checkbox-tree__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-checkbox-tree__required{color:var(--ds-color-danger)}.ds-checkbox-tree--disabled .ds-checkbox-tree__label{opacity:.55}.ds-checkbox-tree__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-checkbox-tree__message--error{color:var(--ds-color-danger)}`})))()}var j;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw=e((()=>{j=`<div
    class="ds-checkbox-tree__panel"
    [class.ds-checkbox-tree__panel--invalid]="invalid()"
    [class.ds-checkbox-tree__panel--disabled]="treeDisabled()"
    [style.max-height]="maxHeight() ?? null"
>
    @if (nodes().length === 0) {
        <div class="ds-checkbox-tree__empty">{{ emptyMessage() }}</div>
    } @else {
        <ul
            class="ds-checkbox-tree__tree"
            role="tree"
            aria-multiselectable="true"
            [attr.aria-label]="treeAriaLabel()"
            [attr.aria-labelledby]="treeLabelledBy()"
            [attr.aria-describedby]="treeDescribedBy()"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-disabled]="treeDisabled() ? 'true' : null"
        >
            @for (node of nodes(); track node.id) {
                <li
                    class="ds-checkbox-tree__item"
                    role="treeitem"
                    [id]="nodeElementId()(node.id)"
                    [attr.aria-level]="node.level + 1"
                    [attr.aria-posinset]="node.position"
                    [attr.aria-setsize]="node.setSize"
                    [attr.aria-expanded]="
                        node.isLeaf ? null : node.isExpanded
                    "
                    [attr.aria-checked]="
                        node.isChecked
                            ? 'true'
                            : node.isIndeterminate
                              ? 'mixed'
                              : 'false'
                    "
                    [attr.aria-disabled]="
                        treeDisabled() || node.isDisabled ? 'true' : null
                    "
                    [attr.tabindex]="tabIndex(node)"
                    [style.--ds-tree-level]="node.level"
                    (focus)="onNodeFocus($event, node)"
                    (keydown)="onNodeKeydown($event, node)"
                >
                    <ds-checkbox-tree-node
                        [node]="node"
                        [showCounts]="showCounts()"
                        [treeDisabled]="treeDisabled()"
                        (expandedToggle)="onExpandedToggle(node)"
                        (selectedToggle)="onSelectedToggle(node)"
                    />
                </li>
            }
        </ul>
    }
</div>
`})))()}var M;function init_checkbox_tree_list(){return(init_checkbox_tree_list=e((()=>{M=`.ds-checkbox-tree__panel{box-sizing:border-box;min-width:0;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__panel{transition:none}}.ds-checkbox-tree__panel--invalid{border-color:var(--ds-color-danger)}.ds-checkbox-tree__panel--disabled{background:var(--ds-color-surface-sunken);opacity:.65}.ds-checkbox-tree__tree{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.ds-checkbox-tree__item{border-radius:var(--ds-radius-sm);outline:none;min-width:0}.ds-checkbox-tree__item:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-checkbox-tree__empty{padding:var(--ds-space-4);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-align:center}`})))()}var N;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw=e((()=>{N=`<div class="ds-checkbox-tree__row">
    @if (node().isLeaf) {
        <span class="ds-checkbox-tree__spacer" aria-hidden="true"></span>
    } @else {
        <span
            class="ds-checkbox-tree__toggle"
            [class.ds-checkbox-tree__toggle--disabled]="treeDisabled()"
            aria-hidden="true"
            (click)="onExpandClick($event)"
        >
            <ds-icon
                [name]="node().isExpanded ? 'chevron-down' : 'chevron-right'"
                size="sm"
            />
        </span>
    }

    <span
        class="ds-checkbox-tree__select"
        [class.ds-checkbox-tree__select--disabled]="selectionDisabled()"
        (click)="onSelectClick($event)"
    >
        <span
            class="ds-checkbox-tree__checkbox"
            [class.ds-checkbox-tree__checkbox--checked]="node().isChecked"
            [class.ds-checkbox-tree__checkbox--indeterminate]="
                node().isIndeterminate
            "
            aria-hidden="true"
        >
            @if (node().isIndeterminate) {
                <span class="ds-checkbox-tree__dash"></span>
            } @else if (node().isChecked) {
                <ds-icon name="check" size="sm" />
            }
        </span>
        <span class="ds-checkbox-tree__name">{{ node().name }}</span>
        @if (showCounts() && !node().isLeaf) {
            <span class="ds-checkbox-tree__count"
                >({{ node().selectedCount }}/{{ node().totalCount }})</span
            >
        }
    </span>
</div>
`})))()}var P;function init_checkbox_tree_node(){return(init_checkbox_tree_node=e((()=>{P=`.ds-checkbox-tree__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-checkbox-tree__row{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__row{transition:none}}@media (hover:hover){.ds-checkbox-tree__row:hover{background:var(--ds-color-surface-sunken)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{width:var(--ds-control-height);height:var(--ds-control-height);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{flex:none}.ds-checkbox-tree__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__toggle{transition:none}}@media (hover:hover){.ds-checkbox-tree__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-checkbox-tree__toggle--disabled{cursor:not-allowed;opacity:.55}.ds-checkbox-tree__select{align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);flex:1;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__select{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__select{color:inherit;font-size:var(--ds-font-size-md);cursor:pointer}.ds-checkbox-tree__select--disabled{opacity:.55;cursor:not-allowed}.ds-checkbox-tree__checkbox{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface);color:var(--ds-color-on-primary);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__checkbox{transition:none}}.ds-checkbox-tree__checkbox--checked,.ds-checkbox-tree__checkbox--indeterminate{border-color:var(--ds-color-primary);background:var(--ds-color-primary)}.ds-checkbox-tree__dash{width:55%;height:max(2px, var(--ds-icon-size-sm) * .18);border-radius:var(--ds-radius-full);background:currentColor}.ds-checkbox-tree__name{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-checkbox-tree__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-tight);white-space:nowrap;font-variant-numeric:tabular-nums;margin-inline-start:auto}`})))()}var F;function init_checkbox_tree_node$1(){return(init_checkbox_tree_node$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw(),init_checkbox_tree_node(),o(),b(),F=class DsCheckboxTreeNode{node=c.required();showCounts=c(!0);treeDisabled=c(!1);expandedToggle=i();selectedToggle=i();selectionDisabled=y(()=>this.treeDisabled()||this.node().isDisabled);onExpandClick(e){e.stopPropagation(),this.expandedToggle.emit()}onSelectClick(e){e.stopPropagation(),this.selectedToggle.emit()}static propDecorators={node:[{type:m,args:[{isSignal:!0,alias:`node`,required:!0}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],treeDisabled:[{type:m,args:[{isSignal:!0,alias:`treeDisabled`,required:!1}]}],expandedToggle:[{type:d,args:[`expandedToggle`]}],selectedToggle:[{type:d,args:[`selectedToggle`]}]}},F=h([r({selector:`ds-checkbox-tree-node`,imports:[x],template:N,styles:[P]})],F)})))()}var I;function init_checkbox_tree_list$1(){return(init_checkbox_tree_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY29tcG9uZW50cy9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw(),init_checkbox_tree_list(),o(),init_checkbox_tree_node$1(),I=class DsCheckboxTreeList{nodes=c.required();nodeElementId=c.required();activeNodeId=c(null);emptyMessage=c.required();maxHeight=c(void 0);treeDisabled=c(!1);invalid=c(!1);showCounts=c(!0);treeAriaLabel=c(null);treeLabelledBy=c(null);treeDescribedBy=c(null);nodeFocused=i();nodeKeydown=i();nodeExpandedToggle=i();nodeSelectedToggle=i();tabIndex(e){return!this.treeDisabled()&&this.activeNodeId()===e.id?0:-1}onNodeFocus(e,t){this.nodeFocused.emit({nodeId:t.id,event:e})}onNodeKeydown(e,t){this.nodeKeydown.emit({node:t,event:e})}onExpandedToggle(e){this.nodeExpandedToggle.emit(e)}onSelectedToggle(e){this.nodeSelectedToggle.emit(e)}static propDecorators={nodes:[{type:m,args:[{isSignal:!0,alias:`nodes`,required:!0}]}],nodeElementId:[{type:m,args:[{isSignal:!0,alias:`nodeElementId`,required:!0}]}],activeNodeId:[{type:m,args:[{isSignal:!0,alias:`activeNodeId`,required:!1}]}],emptyMessage:[{type:m,args:[{isSignal:!0,alias:`emptyMessage`,required:!0}]}],maxHeight:[{type:m,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],treeDisabled:[{type:m,args:[{isSignal:!0,alias:`treeDisabled`,required:!1}]}],invalid:[{type:m,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],treeAriaLabel:[{type:m,args:[{isSignal:!0,alias:`treeAriaLabel`,required:!1}]}],treeLabelledBy:[{type:m,args:[{isSignal:!0,alias:`treeLabelledBy`,required:!1}]}],treeDescribedBy:[{type:m,args:[{isSignal:!0,alias:`treeDescribedBy`,required:!1}]}],nodeFocused:[{type:d,args:[`nodeFocused`]}],nodeKeydown:[{type:d,args:[`nodeKeydown`]}],nodeExpandedToggle:[{type:d,args:[`nodeExpandedToggle`]}],nodeSelectedToggle:[{type:d,args:[`nodeSelectedToggle`]}]}},I=h([r({selector:`ds-checkbox-tree-list`,imports:[F],template:j,styles:[M]})],I)})))()}function isCheckboxTreeNavigationKey(e){return L.has(e)}function resolveCheckboxTreeKeydown(e,t,n,r,i){switch(e){case`ArrowDown`:return r>=0&&r<n.length-1?{type:`focus`,node:n[r+1]}:null;case`ArrowUp`:return r>0?{type:`focus`,node:n[r-1]}:null;case`Home`:return n.length>0?{type:`focus`,node:n[0]}:null;case`End`:return n.length>0?{type:`focus`,node:n[n.length-1]}:null;case`ArrowRight`:{if(t.isLeaf)return null;if(!t.isExpanded)return{type:`expand`,nodeId:t.id,expanded:!0,focusFirstChild:!0};let e=n[r+1];return e&&e.parentId===t.id?{type:`focus`,node:e}:null}case`ArrowLeft`:{if(!t.isLeaf&&t.isExpanded)return{type:`expand`,nodeId:t.id,expanded:!1,focusFirstChild:!1};if(!t.parentId)return null;let e=n.find(e=>e.id===t.parentId);return e?{type:`focus`,node:e}:null}case` `:return{type:`toggle`,node:t};case`Enter`:return t.isLeaf?{type:`toggle`,node:t}:{type:`expand`,nodeId:t.id,expanded:!t.isExpanded,focusFirstChild:!1};default:return i?{type:`typeahead`,character:e}:null}}function findFirstCheckboxTreeChild(e,t,n){for(let r=Math.max(n+1,0);r<e.length;r++){let n=e[r];if(n.parentId===t)return n}return null}function findCheckboxTreeTypeaheadMatch(e,t,n){if(e.length===0||n.length===0)return null;let r=t>=0?t+1:0;return[...e.slice(r),...e.slice(0,r)].find(e=>e.name.toLowerCase().startsWith(n))??null}var L;function init_checkbox_tree_keyboard_utils(){return(init_checkbox_tree_keyboard_utils=e((()=>{L=new Set([`ArrowDown`,`ArrowUp`,`Home`,`End`,`ArrowRight`,`ArrowLeft`,` `,`Enter`])})))()}var CheckboxTreeFocusController;function init_checkbox_tree_focus(){return(init_checkbox_tree_focus=e((()=>{init_checkbox_tree_keyboard_utils(),CheckboxTreeFocusController=class{host;nodeElementId;setActiveNode;typeaheadBuffer=``;typeaheadTimer=null;constructor(e,t,n){this.host=e,this.nodeElementId=t,this.setActiveNode=n}focus(e){this.setActiveNode(e.id),this.host.ownerDocument.getElementById(this.nodeElementId(e.id))?.focus()}typeahead(e,t,n){this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500);let r=findCheckboxTreeTypeaheadMatch(t,n,this.typeaheadBuffer);r&&this.focus(r)}dispose(){this.clearTypeaheadTimer()}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}}})))()}var CheckboxTreeState;function init_checkbox_tree_state(){return(init_checkbox_tree_state=e((()=>{o(),ie(),CheckboxTreeState=class{sources;model;normalizedQuery;expandedSet;collapsedDuringFilter;selectionState;focusedId=f(null);isFiltering;visibleNodes;activeNodeId;selection;constructor(e){this.sources=e,this.model=y(()=>O(this.sources.nodes(),new Set(this.sources.value()))),this.normalizedQuery=y(()=>this.sources.query().trim().toLowerCase()),this.expandedSet=y(()=>new Set(this.sources.expandedIds())),this.collapsedDuringFilter=p({source:this.sources.query,computation:()=>new Set,debugName:`dsCheckboxTree.collapsedDuringFilter`}),this.selectionState=y(()=>D(this.model(),this.sources.value())),this.isFiltering=y(()=>this.normalizedQuery().length>0),this.visibleNodes=y(()=>{let e=this.normalizedQuery(),t=w(this.model().roots,e);return T(t,this.expandedSet(),e.length>0,this.collapsedDuringFilter())}),this.activeNodeId=y(()=>{let e=this.visibleNodes(),t=this.focusedId();return t&&e.some(e=>e.id===t)?t:e[0]?.id??null}),this.selection=y(()=>this.selectionState().selection)}setQuery(e){this.sources.query.set(e)}setActiveNode(e){this.focusedId.set(e)}setExpanded(e,t){if(this.isFiltering()){let n=new Set(this.collapsedDuringFilter());t?n.delete(e):n.add(e),this.collapsedDuringFilter.set(n);return}let n=this.sources.expandedIds();t!==n.includes(e)&&this.sources.expandedIds.set(t?[...n,e]:n.filter(t=>t!==e))}toggleNode(e){let t=this.model(),n=this.selectionState().selectedIds,r=E(t,n,e);if(r===n)return null;let i=D(t,r);return this.sources.value.set(i.selectedIds),{selectedIds:i.selectedIds,selectedItems:i.selectedItems,selection:i.selection}}}})))()}var R,z;function init_checkbox_tree$1(){return(init_checkbox_tree$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL2NoZWNrYm94LXRyZWUvY2hlY2tib3gtdHJlZS5odG1s(),init_checkbox_tree(),o(),ee(),S(),init_checkbox_tree_list$1(),ne(),init_checkbox_tree_focus(),init_checkbox_tree_keyboard_utils(),init_checkbox_tree_state(),R=0,z=class DsCheckboxTree{host=n(_);destroyRef=n(v);injector=n(u);instanceId=++R;fallbackId=`ds-checkbox-tree-${this.instanceId}`;formDisabled=f(!1);onChange=()=>void 0;onTouched=()=>void 0;nodes=c([]);value=t([]);expandedIds=t([]);query=t(``);showFilter=c(!0);showSummary=c(!0);showCounts=c(!0);label=c(void 0);hint=c(void 0);error=c(void 0);filterLabel=c(`Filter`);filterPlaceholder=c(`Search nodes`);emptyText=c(`No options`);noResultsText=c(`No matches`);maxHeight=c(`30vh`);size=c(void 0);disabled=c(!1);readonly=c(!1);required=c(!1);invalid=c(!1);id=c(void 0);ariaLabel=c(void 0);changed=i();focused=i();blurred=i();state=new CheckboxTreeState({nodes:this.nodes,value:this.value,expandedIds:this.expandedIds,query:this.query});isDisabled=y(()=>this.disabled()||this.formDisabled());isInvalid=y(()=>!!this.error()||this.invalid());treeId=y(()=>this.id()??this.fallbackId);labelId=y(()=>`${this.treeId()}-label`);hintId=y(()=>`${this.treeId()}-hint`);errorId=y(()=>`${this.treeId()}-error`);isFiltering=this.state.isFiltering;visibleNodes=this.state.visibleNodes;activeNodeId=this.state.activeNodeId;describedBy=y(()=>this.error()?this.errorId():this.hint()?this.hintId():null);emptyMessage=y(()=>this.nodes().length===0||!this.isFiltering()?this.emptyText():this.noResultsText());treeAriaLabel=y(()=>this.label()?null:this.ariaLabel()??`Options`);treeLabelledBy=y(()=>this.label()?this.labelId():null);nodeElementId=e=>`${this.treeId()}-node-${encodeURIComponent(e)}`;focusController=new CheckboxTreeFocusController(this.host.nativeElement,this.nodeElementId,e=>this.state.setActiveNode(e));selection=this.state.selection;constructor(){this.destroyRef.onDestroy(()=>this.focusController.dispose())}writeValue(e){let t=Array.isArray(e)?e.filter(e=>typeof e==`string`):[];this.value.set(t)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onQueryChange(e){this.state.setQuery(e)}onRowFocus(e){this.state.setActiveNode(e.nodeId),this.focused.emit(e.event)}onFocusOut(e){let t=e.relatedTarget;t&&this.host.nativeElement.contains(t)||(this.onTouched(),this.blurred.emit(e))}onToggleExpanded(e){this.isDisabled()||e.isLeaf||(this.focusController.focus(e),this.state.setExpanded(e.id,!e.isExpanded))}onToggleSelected(e){this.isDisabled()||(this.focusController.focus(e),this.toggleNode(e))}onNodeKeydown(e){let{event:t,node:n}=e;if(this.isDisabled())return;let r=this.visibleNodes(),i=r.findIndex(e=>e.id===n.id),a=t.key.length===1&&!t.ctrlKey&&!t.metaKey&&!t.altKey,o=resolveCheckboxTreeKeydown(t.key,n,r,i,a);if(isCheckboxTreeNavigationKey(t.key)&&t.preventDefault(),o)switch(o.type){case`focus`:this.focusController.focus(o.node);return;case`expand`:o.focusFirstChild?this.expandAndFocusChild(n):this.state.setExpanded(o.nodeId,o.expanded);return;case`toggle`:this.toggleNode(o.node);return;case`typeahead`:this.focusController.typeahead(o.character,r,i);return}}expandAndFocusChild(e){this.state.setExpanded(e.id,!0);let t=this.visibleNodes(),n=t.findIndex(t=>t.id===e.id),r=findFirstCheckboxTreeChild(t,e.id,n);r&&g(()=>this.focusController.focus(r),{injector:this.injector})}toggleNode(e){if(this.isNodeDisabled(e))return;let t=this.state.toggleNode(e.id);t&&(this.onChange(t.selectedIds),this.onTouched(),this.changed.emit(t))}isNodeDisabled(e){return this.isDisabled()||this.readonly()||e.isDisabled}static ctorParameters=()=>[];static propDecorators={nodes:[{type:m,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],value:[{type:m,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:d,args:[`valueChange`]}],expandedIds:[{type:m,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:d,args:[`expandedIdsChange`]}],query:[{type:m,args:[{isSignal:!0,alias:`query`,required:!1}]},{type:d,args:[`queryChange`]}],showFilter:[{type:m,args:[{isSignal:!0,alias:`showFilter`,required:!1}]}],showSummary:[{type:m,args:[{isSignal:!0,alias:`showSummary`,required:!1}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],label:[{type:m,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:m,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:m,args:[{isSignal:!0,alias:`error`,required:!1}]}],filterLabel:[{type:m,args:[{isSignal:!0,alias:`filterLabel`,required:!1}]}],filterPlaceholder:[{type:m,args:[{isSignal:!0,alias:`filterPlaceholder`,required:!1}]}],emptyText:[{type:m,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],noResultsText:[{type:m,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],maxHeight:[{type:m,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:m,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:m,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:m,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:m,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],id:[{type:m,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:m,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],changed:[{type:d,args:[`changed`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}]}},z=h([r({selector:`ds-checkbox-tree`,imports:[C,I,re],providers:[{provide:te,useExisting:s(()=>z),multi:!0}],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),l(`design:paramtypes`,[])],z)})))()}var B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_checkbox_tree_stories(){return(init_checkbox_tree_stories=e((()=>{init_checkbox_tree$1(),B={title:`Tree/Checkbox tree`,parameters:{docs:{description:{component:"`ds-checkbox-tree` from `@design-system/tree` is a hierarchical checkbox tree with cascading leaf selection, indeterminate parents, filtering, expansion, selection counts, optional summary, and Angular forms support.\n\n### When to use\n\n- Use for selecting multiple leaves from a hierarchy, such as permissions, categories, or filters, with parent and indeterminate state.\n\n### When not to use\n\n- Use `ds-tree-select` for a compact dropdown hierarchy or single selection and `ds-tree` for reorderable or editable trees without leaf selection semantics.\n- Use `ds-chip-list` for flat multi-select options.\n\n### How to use\n\n- Set `nodes`, two-way `value`, `expandedIds`, and `query`, plus `showFilter`, `showSummary`, `showCounts`, `label`, `hint`, `error`, `emptyText`, `noResultsText`, `maxHeight`, and form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/tree/docs/design-system-components-checkbox-tree.md"}}},args:{nodes:[{id:`electronics`,name:`Electronics`,children:[{id:`phones`,name:`Phones`,children:[{id:`android`,name:`Android`,children:[{id:`samsung`,name:`Samsung`,children:[{id:`galaxy-s23`,name:`Galaxy S23`},{id:`galaxy-s24`,name:`Galaxy S24`}]},{id:`google`,name:`Google`,children:[{id:`pixel-8`,name:`Pixel 8`},{id:`pixel-9`,name:`Pixel 9`}]}]},{id:`ios`,name:`iOS`,children:[{id:`iphone`,name:`iPhone`,children:[{id:`iphone-15`,name:`iPhone 15`},{id:`iphone-16`,name:`iPhone 16`}]}]}]},{id:`laptops`,name:`Laptops`,children:[{id:`macbook-air`,name:`MacBook Air`},{id:`macbook-pro`,name:`MacBook Pro`},{id:`thinkpad`,name:`ThinkPad X1`,disabled:!0}]}]},{id:`furniture`,name:`Furniture`,children:[{id:`chairs`,name:`Chairs`,children:[{id:`office-chair`,name:`Office`},{id:`lounge-chair`,name:`Living Room`}]}]}],value:[],expandedIds:[`electronics`,`phones`],query:``,showFilter:!0,showSummary:!0,showCounts:!0,label:`Categories`,hint:``,error:``,filterLabel:`Filter`,filterPlaceholder:`Search nodes`,emptyText:`No categories`,noResultsText:`No categories match your search`,maxHeight:`30vh`,disabled:!1,readonly:!1,required:!1,invalid:!1,ariaLabel:``},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},nodes:{control:`object`},value:{control:`object`},expandedIds:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[z]},template:`
            <ds-checkbox-tree
                [nodes]="nodes"
                [(value)]="value"
                [(expandedIds)]="expandedIds"
                [(query)]="query"
                [showFilter]="showFilter"
                [showSummary]="showSummary"
                [showCounts]="showCounts"
                [label]="label || undefined"
                [hint]="hint || undefined"
                [error]="error || undefined"
                [filterLabel]="filterLabel"
                [filterPlaceholder]="filterPlaceholder"
                [emptyText]="emptyText"
                [noResultsText]="noResultsText"
                [maxHeight]="maxHeight || undefined"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [size]="size"
                [ariaLabel]="ariaLabel || undefined"
            />
        `})},V={},H={args:{expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`,`furniture`,`chairs`]}},U={args:{value:[`galaxy-s23`,`pixel-8`,`iphone-15`,`macbook-air`],expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`]}},W={args:{value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},G={args:{query:`pixel`,value:[`pixel-8`]}},K={args:{query:`toaster`}},q={args:{size:`sm`,expandedIds:[`electronics`,`phones`]}},J={args:{size:`lg`,expandedIds:[`electronics`,`phones`],value:[`galaxy-s23`]}},Y={args:{disabled:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},X={args:{readonly:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},Z={args:{required:!0,error:`Select at least one category.`,expandedIds:[`electronics`]}},Q={args:{nodes:[],value:[],expandedIds:[]}},$=[`Default`,`Expanded`,`WithSelection`,`Indeterminate`,`Filtered`,`NoResults`,`Small`,`Large`,`Disabled`,`Readonly`,`WithError`,`Empty`],V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: {
    expandedIds: ["electronics", "phones", "android", "samsung", "google", "ios", "iphone", "laptops", "furniture", "chairs"]
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    value: ["galaxy-s23", "pixel-8", "iphone-15", "macbook-air"],
    expandedIds: ["electronics", "phones", "android", "samsung", "google", "ios", "iphone", "laptops"]
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: {
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: {
    query: "pixel",
    value: ["pixel-8"]
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    query: "toaster"
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm",
    expandedIds: ["electronics", "phones"]
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg",
    expandedIds: ["electronics", "phones"],
    value: ["galaxy-s23"]
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true,
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    required: true,
    error: "Select at least one category.",
    expandedIds: ["electronics"]
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: {
    nodes: [],
    value: [],
    expandedIds: []
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_checkbox_tree_stories();export{V as Default,Y as Disabled,Q as Empty,H as Expanded,G as Filtered,W as Indeterminate,J as Large,K as NoResults,X as Readonly,q as Small,Z as WithError,U as WithSelection,$ as __namedExportsOrder,B as default};