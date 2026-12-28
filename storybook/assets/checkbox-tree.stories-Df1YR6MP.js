import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,Et as i,G as a,It as o,J as s,L as c,Mn as l,N as u,Nt as d,P as f,St as p,U as m,X as h,it as g,j as _,kn as v,z as y}from"./angular-platform-B6_R1CBT.js";import{n as b,t as x}from"./icon-CsMcCEUp.js";import{n as S,t as C}from"./input-PPkxui2k.js";import{i as w,n as T}from"./forms-CK6riIpP.js";import{n as E,t as D}from"./checkbox-tree-summary-CYIyMIHo.js";var O;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA=e((()=>{O=`<div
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
`})))()}var k;function init_checkbox_tree(){return(init_checkbox_tree=e((()=>{k=`:host{font-family:var(--ds-font-family);display:block}.ds-checkbox-tree{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-checkbox-tree__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-checkbox-tree__required{color:var(--ds-color-danger)}.ds-checkbox-tree--disabled .ds-checkbox-tree__label{opacity:.55}.ds-checkbox-tree__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-checkbox-tree__message--error{color:var(--ds-color-danger)}`})))()}var A;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw=e((()=>{A=`<div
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
`})))()}var j;function init_checkbox_tree_list(){return(init_checkbox_tree_list=e((()=>{j=`.ds-checkbox-tree__panel{box-sizing:border-box;min-width:0;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__panel{transition:none}}.ds-checkbox-tree__panel--invalid{border-color:var(--ds-color-danger)}.ds-checkbox-tree__panel--disabled{background:var(--ds-color-surface-sunken);opacity:.65}.ds-checkbox-tree__tree{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.ds-checkbox-tree__item{border-radius:var(--ds-radius-sm);outline:none;min-width:0}.ds-checkbox-tree__item:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-checkbox-tree__empty{padding:var(--ds-space-4);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-align:center}`})))()}var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw=e((()=>{M=`<div class="ds-checkbox-tree__row">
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
`})))()}var N;function init_checkbox_tree_node(){return(init_checkbox_tree_node=e((()=>{N=`.ds-checkbox-tree__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-checkbox-tree__row{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__row{transition:none}}@media (hover:hover){.ds-checkbox-tree__row:hover{background:var(--ds-color-surface-sunken)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{width:var(--ds-control-height);height:var(--ds-control-height);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{flex:none}.ds-checkbox-tree__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__toggle{transition:none}}@media (hover:hover){.ds-checkbox-tree__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-checkbox-tree__toggle--disabled{cursor:not-allowed;opacity:.55}.ds-checkbox-tree__select{align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);flex:1;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__select{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__select{color:inherit;font-size:var(--ds-font-size-md);cursor:pointer}.ds-checkbox-tree__select--disabled{opacity:.55;cursor:not-allowed}.ds-checkbox-tree__checkbox{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface);color:var(--ds-color-on-primary);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__checkbox{transition:none}}.ds-checkbox-tree__checkbox--checked,.ds-checkbox-tree__checkbox--indeterminate{border-color:var(--ds-color-primary);background:var(--ds-color-primary)}.ds-checkbox-tree__dash{width:55%;height:max(2px, var(--ds-icon-size-sm) * .18);border-radius:var(--ds-radius-full);background:currentColor}.ds-checkbox-tree__name{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-checkbox-tree__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-tight);white-space:nowrap;font-variant-numeric:tabular-nums;margin-inline-start:auto}`})))()}var P;function init_checkbox_tree_node$1(){return(init_checkbox_tree_node$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLW5vZGUvY2hlY2tib3gtdHJlZS1ub2RlLmh0bWw(),init_checkbox_tree_node(),t(),b(),P=class DsCheckboxTreeNode{node=_.required();showCounts=_(!0);treeDisabled=_(!1);expandedToggle=f();selectedToggle=f();selectionDisabled=c(()=>this.treeDisabled()||this.node().isDisabled);onExpandClick(e){e.stopPropagation(),this.expandedToggle.emit()}onSelectClick(e){e.stopPropagation(),this.selectedToggle.emit()}static propDecorators={node:[{type:s,args:[{isSignal:!0,alias:`node`,required:!0}]}],showCounts:[{type:s,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],treeDisabled:[{type:s,args:[{isSignal:!0,alias:`treeDisabled`,required:!1}]}],expandedToggle:[{type:h,args:[`expandedToggle`]}],selectedToggle:[{type:h,args:[`selectedToggle`]}]}},P=r([m({selector:`ds-checkbox-tree-node`,imports:[x],template:M,styles:[N]})],P)})))()}var F;function init_checkbox_tree_list$1(){return(init_checkbox_tree_list$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NvbXBvbmVudC9jaGVja2JveC10cmVlLWxpc3QvY2hlY2tib3gtdHJlZS1saXN0Lmh0bWw(),init_checkbox_tree_list(),t(),init_checkbox_tree_node$1(),F=class DsCheckboxTreeList{nodes=_.required();nodeElementId=_.required();activeNodeId=_(null);emptyMessage=_.required();maxHeight=_(void 0);treeDisabled=_(!1);invalid=_(!1);showCounts=_(!0);treeAriaLabel=_(null);treeLabelledBy=_(null);treeDescribedBy=_(null);nodeFocused=f();nodeKeydown=f();nodeExpandedToggle=f();nodeSelectedToggle=f();tabIndex(e){return!this.treeDisabled()&&this.activeNodeId()===e.id?0:-1}onNodeFocus(e,t){this.nodeFocused.emit({nodeId:t.id,event:e})}onNodeKeydown(e,t){this.nodeKeydown.emit({node:t,event:e})}onExpandedToggle(e){this.nodeExpandedToggle.emit(e)}onSelectedToggle(e){this.nodeSelectedToggle.emit(e)}static propDecorators={nodes:[{type:s,args:[{isSignal:!0,alias:`nodes`,required:!0}]}],nodeElementId:[{type:s,args:[{isSignal:!0,alias:`nodeElementId`,required:!0}]}],activeNodeId:[{type:s,args:[{isSignal:!0,alias:`activeNodeId`,required:!1}]}],emptyMessage:[{type:s,args:[{isSignal:!0,alias:`emptyMessage`,required:!0}]}],maxHeight:[{type:s,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],treeDisabled:[{type:s,args:[{isSignal:!0,alias:`treeDisabled`,required:!1}]}],invalid:[{type:s,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],showCounts:[{type:s,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],treeAriaLabel:[{type:s,args:[{isSignal:!0,alias:`treeAriaLabel`,required:!1}]}],treeLabelledBy:[{type:s,args:[{isSignal:!0,alias:`treeLabelledBy`,required:!1}]}],treeDescribedBy:[{type:s,args:[{isSignal:!0,alias:`treeDescribedBy`,required:!1}]}],nodeFocused:[{type:h,args:[`nodeFocused`]}],nodeKeydown:[{type:h,args:[`nodeKeydown`]}],nodeExpandedToggle:[{type:h,args:[`nodeExpandedToggle`]}],nodeSelectedToggle:[{type:h,args:[`nodeSelectedToggle`]}]}},F=r([m({selector:`ds-checkbox-tree-list`,imports:[P],template:A,styles:[j]})],F)})))()}function isCheckboxTreeNavigationKey(e){return I.has(e)}function resolveCheckboxTreeKeydown(e,t,n,r,i){switch(e){case`ArrowDown`:return r>=0&&r<n.length-1?{type:`focus`,node:n[r+1]}:null;case`ArrowUp`:return r>0?{type:`focus`,node:n[r-1]}:null;case`Home`:return n.length>0?{type:`focus`,node:n[0]}:null;case`End`:return n.length>0?{type:`focus`,node:n[n.length-1]}:null;case`ArrowRight`:{if(t.isLeaf)return null;if(!t.isExpanded)return{type:`expand`,nodeId:t.id,expanded:!0,focusFirstChild:!0};let e=n[r+1];return e&&e.parentId===t.id?{type:`focus`,node:e}:null}case`ArrowLeft`:{if(!t.isLeaf&&t.isExpanded)return{type:`expand`,nodeId:t.id,expanded:!1,focusFirstChild:!1};if(!t.parentId)return null;let e=n.find(e=>e.id===t.parentId);return e?{type:`focus`,node:e}:null}case` `:return{type:`toggle`,node:t};case`Enter`:return t.isLeaf?{type:`toggle`,node:t}:{type:`expand`,nodeId:t.id,expanded:!t.isExpanded,focusFirstChild:!1};default:return i?{type:`typeahead`,character:e}:null}}function findFirstCheckboxTreeChild(e,t,n){for(let r=Math.max(n+1,0);r<e.length;r++){let n=e[r];if(n.parentId===t)return n}return null}function findCheckboxTreeTypeaheadMatch(e,t,n){if(e.length===0||n.length===0)return null;let r=t>=0?t+1:0;return[...e.slice(r),...e.slice(0,r)].find(e=>e.name.toLowerCase().startsWith(n))??null}var I;function init_checkbox_tree_keyboard_utils(){return(init_checkbox_tree_keyboard_utils=e((()=>{I=new Set([`ArrowDown`,`ArrowUp`,`Home`,`End`,`ArrowRight`,`ArrowLeft`,` `,`Enter`])})))()}var CheckboxTreeFocusController;function init_checkbox_tree_focus(){return(init_checkbox_tree_focus=e((()=>{init_checkbox_tree_keyboard_utils(),CheckboxTreeFocusController=class{host;nodeElementId;setActiveNode;typeaheadBuffer=``;typeaheadTimer=null;constructor(e,t,n){this.host=e,this.nodeElementId=t,this.setActiveNode=n}focus(e){this.setActiveNode(e.id),this.host.ownerDocument.getElementById(this.nodeElementId(e.id))?.focus()}typeahead(e,t,n){this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500);let r=findCheckboxTreeTypeaheadMatch(t,n,this.typeaheadBuffer);r&&this.focus(r)}dispose(){this.clearTypeaheadTimer()}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}}})))()}function buildCheckboxTreeModel(e,t){let n=[],r=new Map,i=new Map,buildNode=(e,a,o,s,c,l)=>{let u=l||!!e.disabled,d=s??e.id,f=c??e.name,p=(e.children??[]).map(t=>buildNode(t,a+1,e.id,d,f,u)),m=p.length===0,h=[],g,_;m?(u||(h=[e.id],r.has(e.id)||(r.set(e.id,{id:e.id,name:e.name,rootId:d,rootName:f}),n.push(e.id))),_=h.length,g=_>0&&t.has(e.id)?1:0):(h=p.flatMap(e=>e.leafIds),_=p.reduce((e,t)=>e+t.totalCount,0),g=p.reduce((e,t)=>e+t.selectedCount,0));let v=u||_===0,y=!v&&_>0&&g===_,b=!v&&g>0&&g<_,x={id:e.id,name:e.name,level:a,rootId:d,rootName:f,parentId:o,isLeaf:m,isDisabled:v,isChecked:y,isIndeterminate:b,selectedCount:g,totalCount:_,leafIds:h,children:p};return i.set(e.id,x),x};return{roots:e.map(e=>buildNode(e,0,null,null,null,!1)),leafIds:n,leafById:r,nodeById:i}}function createCheckboxTreeSelection(e,t){let n=new Set(t),r=[],i=[],a={};for(let t of e.leafIds){if(!n.has(t))continue;let o=e.leafById.get(t);if(!o)continue;r.push(t),i.push(o);let s=a[o.rootId];s||(s=[],a[o.rootId]=s),s.push(o)}return{selectedIds:r,selectedItems:i,selection:a}}function toggleCheckboxTreeNode(e,t,n){let r=e.nodeById.get(n);if(!r||r.isDisabled||r.leafIds.length===0)return t;let i=createCheckboxTreeSelection(e,t).selectedIds,a=new Set(i),o=r.leafIds.every(e=>a.has(e));for(let e of r.leafIds)o?a.delete(e):a.add(e);return e.leafIds.filter(e=>a.has(e))}function filterCheckboxTree(e,t){if(!t)return e;let n=[];for(let r of e){if(r.name.toLowerCase().includes(t)){n.push(r);continue}let e=filterCheckboxTree(r.children,t);e.length>0&&n.push({...r,children:e})}return n}function buildVisibleCheckboxTree(e,t,n,r){let i=[],appendLevel=e=>{let a=e.length;e.forEach((e,o)=>{let s=e.children.length>0,c=s&&(n?!r.has(e.id):t.has(e.id));i.push({id:e.id,name:e.name,level:e.level,rootId:e.rootId,rootName:e.rootName,parentId:e.parentId,position:o+1,setSize:a,isLeaf:e.isLeaf,isDisabled:e.isDisabled,isExpanded:c,isChecked:e.isChecked,isIndeterminate:e.isIndeterminate,selectedCount:e.selectedCount,totalCount:e.totalCount}),c&&s&&appendLevel(e.children)})};return appendLevel(e),i}function init_checkbox_tree_utils(){return(init_checkbox_tree_utils=e((()=>{})))()}var CheckboxTreeState;function init_checkbox_tree_state(){return(init_checkbox_tree_state=e((()=>{t(),init_checkbox_tree_utils(),CheckboxTreeState=class{sources;model;normalizedQuery;expandedSet;collapsedDuringFilter;selectionState;focusedId=o(null);isFiltering;visibleNodes;activeNodeId;selection;constructor(e){this.sources=e,this.model=c(()=>buildCheckboxTreeModel(this.sources.nodes(),new Set(this.sources.value()))),this.normalizedQuery=c(()=>this.sources.query().trim().toLowerCase()),this.expandedSet=c(()=>new Set(this.sources.expandedIds())),this.collapsedDuringFilter=y({source:this.sources.query,computation:()=>new Set,debugName:`dsCheckboxTree.collapsedDuringFilter`}),this.selectionState=c(()=>createCheckboxTreeSelection(this.model(),this.sources.value())),this.isFiltering=c(()=>this.normalizedQuery().length>0),this.visibleNodes=c(()=>{let e=this.normalizedQuery();return buildVisibleCheckboxTree(filterCheckboxTree(this.model().roots,e),this.expandedSet(),e.length>0,this.collapsedDuringFilter())}),this.activeNodeId=c(()=>{let e=this.visibleNodes(),t=this.focusedId();return t&&e.some(e=>e.id===t)?t:e[0]?.id??null}),this.selection=c(()=>this.selectionState().selection)}setQuery(e){this.sources.query.set(e)}setActiveNode(e){this.focusedId.set(e)}setExpanded(e,t){if(this.isFiltering()){let n=new Set(this.collapsedDuringFilter());t?n.delete(e):n.add(e),this.collapsedDuringFilter.set(n);return}let n=this.sources.expandedIds();t!==n.includes(e)&&this.sources.expandedIds.set(t?[...n,e]:n.filter(t=>t!==e))}toggleNode(e){let t=this.model(),n=this.selectionState().selectedIds,r=toggleCheckboxTreeNode(t,n,e);if(r===n)return null;let i=createCheckboxTreeSelection(t,r);return this.sources.value.set(i.selectedIds),{selectedIds:i.selectedIds,selectedItems:i.selectedItems,selection:i.selection}}}})))()}var L,R;function init_checkbox_tree$1(){return(init_checkbox_tree$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA(),init_checkbox_tree(),t(),w(),S(),init_checkbox_tree_list$1(),E(),init_checkbox_tree_focus(),init_checkbox_tree_keyboard_utils(),init_checkbox_tree_state(),L=0,R=class DsCheckboxTree{host=d(a);destroyRef=d(p);injector=d(i);instanceId=++L;fallbackId=`ds-checkbox-tree-${this.instanceId}`;formDisabled=o(!1);onChange=()=>void 0;onTouched=()=>void 0;nodes=_([]);value=u([]);expandedIds=u([]);query=u(``);showFilter=_(!0);showSummary=_(!0);showCounts=_(!0);label=_(void 0);hint=_(void 0);error=_(void 0);filterLabel=_(`Filter`);filterPlaceholder=_(`Search nodes`);emptyText=_(`No options`);noResultsText=_(`No matches`);maxHeight=_(`30vh`);size=_(void 0);disabled=_(!1);readonly=_(!1);required=_(!1);invalid=_(!1);id=_(void 0);ariaLabel=_(void 0);changed=f();focused=f();blurred=f();state=new CheckboxTreeState({nodes:this.nodes,value:this.value,expandedIds:this.expandedIds,query:this.query});isDisabled=c(()=>this.disabled()||this.formDisabled());isInvalid=c(()=>!!this.error()||this.invalid());treeId=c(()=>this.id()??this.fallbackId);labelId=c(()=>`${this.treeId()}-label`);hintId=c(()=>`${this.treeId()}-hint`);errorId=c(()=>`${this.treeId()}-error`);isFiltering=this.state.isFiltering;visibleNodes=this.state.visibleNodes;activeNodeId=this.state.activeNodeId;describedBy=c(()=>this.error()?this.errorId():this.hint()?this.hintId():null);emptyMessage=c(()=>this.nodes().length===0||!this.isFiltering()?this.emptyText():this.noResultsText());treeAriaLabel=c(()=>this.label()?null:this.ariaLabel()??`Options`);treeLabelledBy=c(()=>this.label()?this.labelId():null);nodeElementId=e=>`${this.treeId()}-node-${encodeURIComponent(e)}`;focusController=new CheckboxTreeFocusController(this.host.nativeElement,this.nodeElementId,e=>this.state.setActiveNode(e));selection=this.state.selection;constructor(){this.destroyRef.onDestroy(()=>this.focusController.dispose())}writeValue(e){let t=Array.isArray(e)?e.filter(e=>typeof e==`string`):[];this.value.set(t)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onQueryChange(e){this.state.setQuery(e)}onRowFocus(e){this.state.setActiveNode(e.nodeId),this.focused.emit(e.event)}onFocusOut(e){let t=e.relatedTarget;t&&this.host.nativeElement.contains(t)||(this.onTouched(),this.blurred.emit(e))}onToggleExpanded(e){this.isDisabled()||e.isLeaf||(this.focusController.focus(e),this.state.setExpanded(e.id,!e.isExpanded))}onToggleSelected(e){this.isDisabled()||(this.focusController.focus(e),this.toggleNode(e))}onNodeKeydown(e){let{event:t,node:n}=e;if(this.isDisabled())return;let r=this.visibleNodes(),i=r.findIndex(e=>e.id===n.id),a=t.key.length===1&&!t.ctrlKey&&!t.metaKey&&!t.altKey,o=resolveCheckboxTreeKeydown(t.key,n,r,i,a);if(isCheckboxTreeNavigationKey(t.key)&&t.preventDefault(),o)switch(o.type){case`focus`:this.focusController.focus(o.node);return;case`expand`:o.focusFirstChild?this.expandAndFocusChild(n):this.state.setExpanded(o.nodeId,o.expanded);return;case`toggle`:this.toggleNode(o.node);return;case`typeahead`:this.focusController.typeahead(o.character,r,i);return}}expandAndFocusChild(e){this.state.setExpanded(e.id,!0);let t=this.visibleNodes(),n=t.findIndex(t=>t.id===e.id),r=findFirstCheckboxTreeChild(t,e.id,n);r&&g(()=>this.focusController.focus(r),{injector:this.injector})}toggleNode(e){if(this.isNodeDisabled(e))return;let t=this.state.toggleNode(e.id);t&&(this.onChange(t.selectedIds),this.onTouched(),this.changed.emit(t))}isNodeDisabled(e){return this.isDisabled()||this.readonly()||e.isDisabled}static ctorParameters=()=>[];static propDecorators={nodes:[{type:s,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],value:[{type:s,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:h,args:[`valueChange`]}],expandedIds:[{type:s,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:h,args:[`expandedIdsChange`]}],query:[{type:s,args:[{isSignal:!0,alias:`query`,required:!1}]},{type:h,args:[`queryChange`]}],showFilter:[{type:s,args:[{isSignal:!0,alias:`showFilter`,required:!1}]}],showSummary:[{type:s,args:[{isSignal:!0,alias:`showSummary`,required:!1}]}],showCounts:[{type:s,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],label:[{type:s,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:s,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:s,args:[{isSignal:!0,alias:`error`,required:!1}]}],filterLabel:[{type:s,args:[{isSignal:!0,alias:`filterLabel`,required:!1}]}],filterPlaceholder:[{type:s,args:[{isSignal:!0,alias:`filterPlaceholder`,required:!1}]}],emptyText:[{type:s,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],noResultsText:[{type:s,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],maxHeight:[{type:s,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:s,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:s,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:s,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:s,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:s,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],id:[{type:s,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],changed:[{type:h,args:[`changed`]}],focused:[{type:h,args:[`focused`]}],blurred:[{type:h,args:[`blurred`]}]}},R=r([m({selector:`ds-checkbox-tree`,imports:[C,F,D],providers:[{provide:T,useExisting:n(()=>R),multi:!0}],template:O,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[k]}),v(`design:paramtypes`,[])],R)})))()}var z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function init_checkbox_tree_stories(){return(init_checkbox_tree_stories=e((()=>{init_checkbox_tree$1(),z={title:`Forms/Checkbox tree`,args:{nodes:[{id:`electronics`,name:`Electronics`,children:[{id:`phones`,name:`Phones`,children:[{id:`android`,name:`Android`,children:[{id:`samsung`,name:`Samsung`,children:[{id:`galaxy-s23`,name:`Galaxy S23`},{id:`galaxy-s24`,name:`Galaxy S24`}]},{id:`google`,name:`Google`,children:[{id:`pixel-8`,name:`Pixel 8`},{id:`pixel-9`,name:`Pixel 9`}]}]},{id:`ios`,name:`iOS`,children:[{id:`iphone`,name:`iPhone`,children:[{id:`iphone-15`,name:`iPhone 15`},{id:`iphone-16`,name:`iPhone 16`}]}]}]},{id:`laptops`,name:`Laptops`,children:[{id:`macbook-air`,name:`MacBook Air`},{id:`macbook-pro`,name:`MacBook Pro`},{id:`thinkpad`,name:`ThinkPad X1`,disabled:!0}]}]},{id:`furniture`,name:`Furniture`,children:[{id:`chairs`,name:`Chairs`,children:[{id:`office-chair`,name:`Office`},{id:`lounge-chair`,name:`Living Room`}]}]}],value:[],expandedIds:[`electronics`,`phones`],query:``,showFilter:!0,showSummary:!0,showCounts:!0,label:`Categories`,hint:``,error:``,filterLabel:`Filter`,filterPlaceholder:`Search nodes`,emptyText:`No categories`,noResultsText:`No categories match your search`,maxHeight:`30vh`,disabled:!1,readonly:!1,required:!1,invalid:!1,size:`md`,ariaLabel:``},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},nodes:{control:`object`},value:{control:`object`},expandedIds:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[R]},template:`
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
        `})},B={},V={args:{expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`,`furniture`,`chairs`]}},H={args:{value:[`galaxy-s23`,`pixel-8`,`iphone-15`,`macbook-air`],expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`]}},U={args:{value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},W={args:{query:`pixel`,value:[`pixel-8`]}},G={args:{query:`toaster`}},K={args:{size:`sm`,expandedIds:[`electronics`,`phones`]}},q={args:{size:`lg`,expandedIds:[`electronics`,`phones`],value:[`galaxy-s23`]}},J={args:{disabled:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},Y={args:{readonly:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},X={args:{required:!0,error:`Select at least one category.`,expandedIds:[`electronics`]}},Z={args:{nodes:[],value:[],expandedIds:[]}},Q=[`Default`,`Expanded`,`WithSelection`,`Indeterminate`,`Filtered`,`NoResults`,`Small`,`Large`,`Disabled`,`Readonly`,`WithError`,`Empty`],B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: {
    expandedIds: ["electronics", "phones", "android", "samsung", "google", "ios", "iphone", "laptops", "furniture", "chairs"]
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: {
    value: ["galaxy-s23", "pixel-8", "iphone-15", "macbook-air"],
    expandedIds: ["electronics", "phones", "android", "samsung", "google", "ios", "iphone", "laptops"]
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: {
    query: "pixel",
    value: ["pixel-8"]
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: {
    query: "toaster"
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm",
    expandedIds: ["electronics", "phones"]
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg",
    expandedIds: ["electronics", "phones"],
    value: ["galaxy-s23"]
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true,
    value: ["galaxy-s23"],
    expandedIds: ["electronics", "phones", "android", "samsung"]
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    required: true,
    error: "Select at least one category.",
    expandedIds: ["electronics"]
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    nodes: [],
    value: [],
    expandedIds: []
  }
}`,...Z.parameters?.docs?.source}}}})))()}init_checkbox_tree_stories();export{B as Default,J as Disabled,Z as Empty,V as Expanded,W as Filtered,U as Indeterminate,q as Large,G as NoResults,Y as Readonly,K as Small,X as WithError,H as WithSelection,Q as __namedExportsOrder,z as default};