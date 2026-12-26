import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,I as s,K as c,L as l,Nt as u,O as d,Ot as f,T as p,Y as m,ct as h,d as ee,dt as g,j as _,l as te,m as v,nt as ne,w as y,y as b}from"./angular-platform-T79an1Ps.js";import{n as x,t as S}from"./icon-C68eb0fk.js";import{n as C,t as w}from"./button-4QWwh3Gi.js";import{n as T,t as E}from"./icon-button-CsEZ6Tej.js";import{n as D,t as O}from"./drag-handle-BLbfCtOQ.js";import{n as k,t as re}from"./badge-CCmjI-_t.js";import{n as ie,t as ae}from"./input-FjFYNpLF.js";var A,j;function init_tree_slots(){return(init_tree_slots=e((()=>{u(),y(),A=class DsTreeStart{template=h(c)},A=f([s({selector:`[dsTreeStart]`})],A),j=class DsTreeEnd{template=h(c)},j=f([s({selector:`[dsTreeEnd]`})],j)})))()}var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s=e((()=>{M=`<div class="ds-tree" [class.ds-tree--disabled]="disabled()">
    <div class="ds-tree__panel" [style.max-height]="maxHeight() ?? null">
        @if (visibleNodes().length === 0) {
        <div class="ds-tree__empty">{{ emptyText() }}</div>
        } @else {
        <ul
            class="ds-tree__list"
            role="tree"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-disabled]="disabled() ? 'true' : null"
        >
            @for (node of visibleNodes(); track node.id) {
            <li
                class="ds-tree__item"
                role="treeitem"
                [id]="nodeElementId(node.id)"
                [attr.aria-level]="node.level + 1"
                [attr.aria-posinset]="node.index + 1"
                [attr.aria-setsize]="node.setSize"
                [attr.aria-expanded]="
                            node.isLeaf ? null : node.isExpanded
                        "
                [attr.aria-selected]="isSelected(node) ? 'true' : 'false'"
                [attr.aria-disabled]="
                            isNodeDisabled(node) ? 'true' : null
                        "
                [attr.tabindex]="tabIndex(node)"
                [style.--ds-tree-level]="node.level"
                (focus)="onRowFocus(node.id)"
                (keydown)="keyboard.handle($event, node)"
            >
                <div
                    class="ds-tree__row"
                    [class.ds-tree__row--selected]="isSelected(node)"
                    [class.ds-tree__row--disabled]="
                                isNodeDisabled(node)
                            "
                    [attr.draggable]="canDrag(node) ? 'true' : null"
                    [attr.data-tree-node-id]="node.id"
                    [attr.data-dragging]="
                                drag.isDragging(node.id) ? 'true' : null
                            "
                    [attr.data-drop]="drag.dropPosition(node.id)"
                    (click)="onRowClick($event, node)"
                    (dragstart)="drag.start($event, node)"
                    (dragover)="drag.over($event, node)"
                    (dragleave)="drag.leave($event, node)"
                    (drop)="drag.drop($event, node)"
                    (dragend)="drag.end()"
                >
                    @if (canDrag(node)) {
                    <ds-drag-handle
                        [active]="drag.isDragging(node.id)"
                        [size]="size()"
                        (pointerdown)="drag.pointerStart($event, node)"
                        (pointermove)="drag.pointerMove($event)"
                        (pointerup)="drag.pointerEnd($event)"
                        (pointercancel)="drag.pointerEnd($event)"
                    />
                    } @if (node.isLeaf) {
                    <span
                        class="ds-tree__toggle ds-tree__toggle--spacer"
                        aria-hidden="true"
                    ></span>
                    } @else {
                    <span
                        class="ds-tree__toggle"
                        aria-hidden="true"
                        (click)="onToggleExpanded($event, node)"
                    >
                        <ds-icon
                            [name]="
                                            node.isExpanded
                                                ? 'chevron-down'
                                                : 'chevron-right'
                                        "
                            size="sm"
                        />
                    </span>
                    } @if (showStart(node)) {
                    <span
                        class="ds-tree__start"
                        (click)="$event.stopPropagation()"
                    >
                        <ng-container
                            [ngTemplateOutlet]="startTemplate()"
                            [ngTemplateOutletContext]="
                                            slotContext(node)
                                        "
                        />
                    </span>
                    } @if (node.item.icon) {
                    <ds-icon
                        class="ds-tree__icon"
                        [name]="node.item.icon"
                        size="sm"
                    />
                    } @if (isEditing(node.id)) {
                    <ds-input
                        class="ds-tree__rename"
                        [id]="renameElementId(node.id)"
                        [value]="draftLabel()"
                        [size]="size()"
                        [ariaLabel]="renameInputAriaLabel(node)"
                        [placeholder]="newItemLabel()"
                        (valueChange)="onRenameValue($event)"
                        (submitted)="commitEditing()"
                        (blurred)="commitEditing()"
                        (keydown.escape)="cancelEditing($event)"
                        (click)="$event.stopPropagation()"
                    />
                    } @else {
                    <span class="ds-tree__label">{{ node.item.label }}</span>
                    } @if (showEnd(node)) {
                    <span
                        class="ds-tree__end"
                        (click)="$event.stopPropagation()"
                    >
                        <ng-container
                            [ngTemplateOutlet]="endTemplate()"
                            [ngTemplateOutletContext]="
                                            slotContext(node)
                                        "
                        />
                    </span>
                    } @if (hasActions(node)) {
                    <span
                        class="ds-tree__actions"
                        (click)="$event.stopPropagation()"
                    >
                        @if (canAddChild(node)) {
                        <ds-icon-button
                            icon="plus"
                            variant="ghost"
                            [label]="addChildAriaLabel(node)"
                            [size]="size()"
                            (clicked)="onAddChild(node)"
                        />
                        } @if (canEdit(node)) {
                        <ds-icon-button
                            icon="edit"
                            variant="ghost"
                            [label]="editAriaLabel(node)"
                            [size]="size()"
                            (clicked)="onStartEdit(node)"
                        />
                        } @if (canDelete(node)) {
                        <ds-icon-button
                            icon="trash"
                            variant="ghost"
                            [label]="deleteAriaLabel(node)"
                            [size]="size()"
                            (clicked)="onDelete(node)"
                        />
                        }
                    </span>
                    }
                </div>
            </li>
            }
        </ul>
        } @if (showAddRootButton()) {
        <div class="ds-tree__footer">
            <ds-button
                variant="ghost"
                iconStart="plus"
                [size]="size()"
                (clicked)="onAddRoot()"
            >
                {{ addItemLabel() }}
            </ds-button>
        </div>
        }
    </div>
</div>
`})))()}var N;function init_tree(){return(init_tree=e((()=>{N=`:host{font-family:var(--ds-font-family);display:block}.ds-tree{flex-direction:column;min-width:0;display:flex}.ds-tree__panel{box-sizing:border-box;min-width:0;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@media (prefers-reduced-motion:reduce){.ds-tree__panel{transition:none}}.ds-tree--disabled .ds-tree__panel{background:var(--ds-color-surface-sunken);opacity:.65}.ds-tree__list{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.ds-tree__item{border-radius:var(--ds-radius-sm);outline:none;min-width:0}.ds-tree__item:focus-visible>.ds-tree__row{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-tree__row{min-height:var(--ds-touch-target-min)}}.ds-tree__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-tree__row{transition:none}}@media (hover:hover){.ds-tree__row:hover{background:var(--ds-color-surface-sunken)}}.ds-tree__row--selected{background:var(--ds-color-primary-subtle)}.ds-tree__row--disabled{opacity:.55;cursor:not-allowed}.ds-tree__row[data-dragging=true]{opacity:.45}.ds-tree__row[data-drop=before]{box-shadow:inset 0 2px 0 0 var(--ds-color-primary)}.ds-tree__row[data-drop=after]{box-shadow:inset 0 -2px 0 0 var(--ds-color-primary)}.ds-tree__row[data-drop=inside]{background:var(--ds-color-primary-subtle);outline:2px dashed var(--ds-color-primary);outline-offset:-2px}.ds-tree__toggle{width:var(--ds-control-height);height:var(--ds-control-height);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tree__toggle{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tree__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-tree__toggle{transition:none}}@media (hover:hover){.ds-tree__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-tree__toggle--spacer{cursor:default}@media (hover:hover){.ds-tree__toggle--spacer:hover{color:var(--ds-color-text-muted);background:0 0}}.ds-tree__start,.ds-tree__end{align-items:center;gap:var(--ds-space-2);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);flex:none;display:inline-flex}.ds-tree__icon{color:var(--ds-color-text-muted);flex:none}.ds-tree__label{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}.ds-tree__rename{flex:1;min-width:0}.ds-tree__actions{align-items:center;gap:var(--ds-space-1);flex:none;margin-inline-start:var(--ds-space-1);display:inline-flex}.ds-tree__empty{padding:var(--ds-space-4);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-align:center}.ds-tree__footer{padding:var(--ds-space-1);border-top:1px solid var(--ds-color-border);align-items:center;display:flex}`})))()}function isTreeInteractiveTarget(e){let t=e.target;return!(t instanceof Element)||t===e.currentTarget?!1:!!t.closest(P)}function buildTreeView(e,t){let n=[],visit=(e,r,i)=>{e.forEach((a,o)=>{let s=!!(a.children&&a.children.length>0),c=s&&t.has(a.id);n.push({item:a,id:a.id,parentId:r,level:i,index:o,setSize:e.length,hasChildren:s,isExpanded:c,isLeaf:!s}),c&&a.children&&visit(a.children,a.id,i+1)})};return visit(e,null,0),n}function findTreeItem(e,t,n=null){let r=e.findIndex(e=>e.id===t);if(r>=0)return{item:e[r],parentId:n,index:r,siblings:e};for(let n of e){if(!n.children?.length)continue;let e=findTreeItem(n.children,t,n.id);if(e)return e}return null}function treeItemContains(e,t){return e.id===t||(e.children??[]).some(e=>treeItemContains(e,t))}function collectTreeIds(e){let t=new Set,visit=e=>{for(let n of e)t.add(n.id),n.children?.length&&visit(n.children)};return visit(e),t}function updateTreeItem(e,t,n){let r=!1,i=e.map(e=>{if(e.id===t)return r=!0,n(e);if(e.children?.length){let i=updateTreeItem(e.children,t,n);if(i!==e.children)return r=!0,{...e,children:i}}return e});return r?i:e}function removeTreeItem(e,t,n=null){let r=e.findIndex(e=>e.id===t);if(r>=0)return{items:[...e.slice(0,r),...e.slice(r+1)],removed:e[r],parentId:n,index:r};for(let n=0;n<e.length;n+=1){let r=e[n];if(!r.children?.length)continue;let i=removeTreeItem(r.children,t,r.id);if(i){let t=[...e];return t[n]={...r,children:i.items},{...i,items:t}}}return null}function insertTreeItem(e,t,n,r){return r===`inside`?updateTreeItem(e,n,e=>({...e,children:[...e.children??[],t]})):insertSibling(e,t,n,r)}function insertSibling(e,t,n,r){let i=e.findIndex(e=>e.id===n);if(i>=0){let n=r===`before`?i:i+1;return[...e.slice(0,n),t,...e.slice(n)]}let a=!1,o=e.map(e=>{if(!e.children?.length)return e;let i=insertSibling(e.children,t,n,r);return i===e.children?e:(a=!0,{...e,children:i})});return a?o:e}function moveTreeItem(e,t,n,r){if(t===n)return null;let i=findTreeItem(e,t),a=findTreeItem(e,n);if(!i||!a||treeItemContains(i.item,n))return null;let o=removeTreeItem(e,t);if(!o)return null;let s=insertTreeItem(o.items,o.removed,n,r);return s===o.items?null:s}var P;function init_tree_utils(){return(init_tree_utils=e((()=>{P=`button, input, textarea, select, a, [contenteditable='true'], [data-ds-tree-no-drag]`})))()}var DsTreeDragController;function init_tree_drag(){return(init_tree_drag=e((()=>{y(),init_tree_utils(),DsTreeDragController=class{options;draggingIdState=g(null);dropTargetState=g(null);pointerDrag=null;constructor(e){this.options=e}isDragging(e){return this.draggingIdState()===e}dropPosition(e){let t=this.dropTargetState();return t?.id===e?t.position:null}start(e,t){if(!this.options.canDrag(t)||isTreeInteractiveTarget(e)){e.preventDefault();return}this.draggingIdState.set(t.id),this.options.onDragStart(t.id);let n=e.dataTransfer;n&&(n.effectAllowed=`move`,n.setData(`text/plain`,t.id))}over(e,t){let n=this.draggingIdState();if(!n||n===t.id||!this.canDropOn(t))return;e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect=`move`);let r=this.resolveDropPosition(e),i=this.dropTargetState();(i?.id!==t.id||i.position!==r)&&this.dropTargetState.set({id:t.id,position:r})}leave(e,t){let n=this.dropTargetState();if(!n||n.id!==t.id)return;let r=e.relatedTarget,i=e.currentTarget;r instanceof Node&&i instanceof Node&&i.contains(r)||this.dropTargetState.set(null)}drop(e,t){e.preventDefault();let n=this.draggingIdState(),r=this.dropTargetState();this.clear(),n&&r&&r.id===t.id&&this.options.onMove(n,t.id,r.position)}end(){this.clear()}pointerStart(e,t){if(e.pointerType===`mouse`||e.button!==0||!e.isPrimary||!this.options.canDrag(t)||isTreeInteractiveTarget(e))return;let n=e.currentTarget;e.preventDefault(),n instanceof HTMLElement&&n.setPointerCapture(e.pointerId),this.pointerDrag={pointerId:e.pointerId,nodeId:t.id},this.draggingIdState.set(t.id),this.options.onDragStart(t.id)}pointerMove(e){let t=this.pointerDrag;if(!t||t.pointerId!==e.pointerId)return;e.preventDefault();let n=this.options.elementFromPoint(e.clientX,e.clientY),r=n instanceof Element?n.closest(`[data-tree-node-id]`):null,i=r?.dataset.treeNodeId,a=i?this.options.findNode(i):void 0;if(!r||!i||!a||i===t.nodeId||!this.canDropOn(a)){this.dropTargetState.set(null);return}let o=r.getBoundingClientRect(),s=o.height>0?(e.clientY-o.top)/o.height:.5,c=this.resolvePosition(s),l=this.dropTargetState();(l?.id!==i||l.position!==c)&&this.dropTargetState.set({id:i,position:c})}pointerEnd(e){let t=this.pointerDrag;if(!t||t.pointerId!==e.pointerId)return;let n=e.currentTarget;n instanceof HTMLElement&&n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId);let r=this.dropTargetState();this.pointerDrag=null,this.clear(),r&&r.id!==t.nodeId&&this.options.onMove(t.nodeId,r.id,r.position)}clear(){this.draggingIdState.set(null),this.dropTargetState.set(null)}canDropOn(e){let t=this.draggingIdState();if(!t||this.options.isDisabled()||this.options.isReadonly()||e.item.disabled)return!1;let n=findTreeItem(this.options.nodes(),t);return n?!treeItemContains(n.item,e.id):!1}resolveDropPosition(e){let t=e.currentTarget;if(!(t instanceof HTMLElement))return this.defaultDropPosition();let n=t.getBoundingClientRect();return n.height<=0?this.defaultDropPosition():this.resolvePosition((e.clientY-n.top)/n.height)}resolvePosition(e){return this.options.dropInside()?e<.25?`before`:e>.75?`after`:`inside`:e<.5?`before`:`after`}defaultDropPosition(){return this.options.dropInside()?`inside`:`after`}}})))()}var DsTreeKeyboardController;function init_tree_keyboard(){return(init_tree_keyboard=e((()=>{init_tree_utils(),DsTreeKeyboardController=class{options;typeaheadBuffer=``;typeaheadTimer=null;constructor(e){this.options=e}destroy(){this.clearTypeaheadTimer()}handle(e,t){if(this.options.isDisabled()||isTreeInteractiveTarget(e))return;let n=this.options.visibleNodes(),r=n.findIndex(e=>e.id===t.id);if(e.altKey){let n=this.altKeyDirection(e.key);if(n){e.preventDefault(),this.moveRelative(t,n);return}}switch(e.key){case`ArrowDown`:e.preventDefault(),r>=0&&r<n.length-1&&this.options.focusNode(n[r+1].id);return;case`ArrowUp`:e.preventDefault(),r>0&&this.options.focusNode(n[r-1].id);return;case`Home`:e.preventDefault(),n.length>0&&this.options.focusNode(n[0].id);return;case`End`:e.preventDefault(),n.length>0&&this.options.focusNode(n[n.length-1].id);return;case`ArrowRight`:e.preventDefault(),this.expandOrEnterChild(t,n,r);return;case`ArrowLeft`:e.preventDefault(),this.collapseOrFocusParent(t,n);return;case`Enter`:e.preventDefault(),t.item.disabled||this.options.selectNode(t);return;case` `:e.preventDefault(),t.isLeaf?t.item.disabled||this.options.selectNode(t):this.options.toggleExpanded(t);return;case`F2`:e.preventDefault(),this.options.canEdit(t)&&this.options.startEditing(t);return;case`Delete`:e.preventDefault(),this.options.canDelete(t)&&this.options.deleteNode(t.id);return;case`Insert`:e.preventDefault(),this.options.canAddChild(t)&&this.options.addChild(t);return;default:e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.typeahead(e.key,n,r)}}altKeyDirection(e){switch(e){case`ArrowUp`:return`up`;case`ArrowDown`:return`down`;case`ArrowRight`:return`indent`;case`ArrowLeft`:return`outdent`;default:return null}}expandOrEnterChild(e,t,n){if(e.isLeaf)return;if(!e.isExpanded){this.options.toggleExpanded(e);let t=this.options.visibleNodes(),n=t.findIndex(t=>t.id===e.id),r=n>=0?t[n+1]:void 0;r&&this.options.focusNodeAfterRender(r.id);return}let r=t[n+1];r&&r.parentId===e.id&&this.options.focusNode(r.id)}collapseOrFocusParent(e,t){if(!e.isLeaf&&e.isExpanded){this.options.toggleExpanded(e);return}if(!e.parentId)return;let n=t.find(t=>t.id===e.parentId);n&&this.options.focusNode(n.id)}moveRelative(e,t){if(!this.options.canDrag(e))return;let n=findTreeItem(this.options.nodes(),e.id);if(!n)return;let{siblings:r,index:i,parentId:a}=n;switch(t){case`up`:{let t=r[i-1];t&&this.options.moveNode(e.id,t.id,`before`);return}case`down`:{let t=r[i+1];t&&this.options.moveNode(e.id,t.id,`after`);return}case`indent`:{if(!this.options.dropInside())return;let t=r[i-1];t&&(this.options.expandId(t.id),this.options.moveNode(e.id,t.id,`inside`));return}case`outdent`:a&&this.options.moveNode(e.id,a,`after`);return}}typeahead(e,t,n){if(this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500),t.length===0)return;let r=n>=0?n+1:0,i=[...t.slice(r),...t.slice(0,r)].find(e=>e.item.label.toLowerCase().startsWith(this.typeaheadBuffer));i&&this.options.focusNode(i.id)}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}}})))()}var DsTreeModelController;function init_tree_model(){return(init_tree_model=e((()=>{init_tree_utils(),DsTreeModelController=class{options;constructor(e){this.options=e}addNode(e=null){if(this.options.isDisabled()||this.options.isReadonly())return null;let t=this.options.createItem(e),n=this.options.nodes(),r;if(e===null)r=[...n,t];else{if(!findTreeItem(n,e))return null;r=updateTreeItem(n,e,e=>({...e,children:[...e.children??[],t]})),this.options.expandId(e)}return this.options.setNodes(r),this.options.setSelectedId(t.id),this.options.onCreated({item:t,parentId:e,items:r}),this.options.isEditable()?this.options.beginEditing(t):this.options.focusNodeAfterRender(t.id),t}renameNode(e,t){if(this.options.isDisabled()||this.options.isReadonly())return!1;let n=t.trim();if(!n)return!1;let r=findTreeItem(this.options.nodes(),e);if(!r)return!1;if(r.item.label===n)return!0;let i={...r.item,label:n},a=updateTreeItem(this.options.nodes(),e,()=>i);return this.options.setNodes(a),this.options.onRenamed({item:i,label:n,previousLabel:r.item.label,items:a}),!0}deleteNode(e){if(this.options.isDisabled()||this.options.isReadonly())return!1;let t=findTreeItem(this.options.nodes(),e);if(!t)return!1;let n=removeTreeItem(this.options.nodes(),e);if(!n)return!1;let r=collectTreeIds([n.removed]),i=this.options.expandedIds(),a=i.filter(e=>!r.has(e));a.length!==i.length&&this.options.setExpandedIds(a);let o=this.options.selectedId();o!==null&&r.has(o)&&this.options.setSelectedId(t.parentId);let s=this.options.editingId();s!==null&&r.has(s)&&this.options.setEditingId(null);let c=this.options.visibleNodes().findIndex(t=>t.id===e);this.options.setNodes(n.items),this.options.onDeleted({item:n.removed,parentId:n.parentId,items:n.items});let l=this.options.visibleNodes(),u=l[c]??l[c-1]??null;return u?this.options.focusNodeAfterRender(u.id):this.options.clearFocused(),!0}moveNode(e,t,n){if(this.options.isDisabled()||this.options.isReadonly()||e===t||n===`inside`&&!this.options.dropInside())return!1;let r=findTreeItem(this.options.nodes(),e);if(!r||!findTreeItem(this.options.nodes(),t))return!1;let i=moveTreeItem(this.options.nodes(),e,t,n);return i?(this.options.setNodes(i),n===`inside`&&this.options.expandId(t),this.options.onMoved({item:r.item,itemId:e,targetId:t,position:n,items:i}),this.options.focusNodeAfterRender(e),!0):!1}}})))()}var F,I;function init_tree$1(){return(init_tree$1=e((()=>{u(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s(),init_tree(),te(),y(),ie(),C(),D(),x(),T(),init_tree_drag(),init_tree_keyboard(),init_tree_model(),init_tree_slots(),init_tree_utils(),F=0,I=class DsTree{host=h(l);injector=h(ne);destroyRef=h(t);treeId=`ds-tree-${++F}`;startDirective=b(A);endDirective=b(j);focusedId=g(null);editingId=g(null);draftLabel=g(``);nextItemId=0;nodes=i([]);expandedIds=i([]);selectedId=i(null);draggable=p(!0);dropInside=p(!0);creatable=p(!1);editable=p(!1);deletable=p(!1);showStartItems=p(!0);showEndItems=p(!0);showAddRoot=p(!0);disabled=p(!1);readonly=p(!1);size=p(void 0);maxHeight=p(void 0);ariaLabel=p(`Tree`);emptyText=p(`No items`);addItemLabel=p(`Add item`);addChildLabel=p(`Add child`);renameLabel=p(`Rename`);deleteLabel=p(`Delete`);newItemLabel=p(`New item`);itemFactory=p(void 0);nodeCreate=d();nodeRename=d();nodeDelete=d();nodeMove=d();nodeSelect=d();nodeToggle=d();drag;keyboard;model;expandedSet=_(()=>new Set(this.expandedIds()));isDisabled=_(()=>this.disabled());visibleNodes=_(()=>buildTreeView(this.nodes(),this.expandedSet()));activeId=_(()=>{let e=this.visibleNodes(),t=this.focusedId();if(t&&e.some(e=>e.id===t))return t;let n=this.selectedId();return n&&e.some(e=>e.id===n)?n:e[0]?.id??null});startTemplate=_(()=>this.startDirective()?.template??null);endTemplate=_(()=>this.endDirective()?.template??null);constructor(){this.drag=new DsTreeDragController({nodes:()=>this.nodes(),dropInside:()=>this.dropInside(),isDisabled:()=>this.isDisabled(),isReadonly:()=>this.readonly(),canDrag:e=>this.canDrag(e),onDragStart:e=>this.focusedId.set(e),onMove:(e,t,n)=>this.moveNode(e,t,n),findNode:e=>this.visibleNodes().find(t=>t.id===e),elementFromPoint:(e,t)=>this.host.nativeElement.ownerDocument.elementFromPoint(e,t)}),this.keyboard=new DsTreeKeyboardController({nodes:()=>this.nodes(),visibleNodes:()=>this.visibleNodes(),dropInside:()=>this.dropInside(),isDisabled:()=>this.isDisabled(),canDrag:e=>this.canDrag(e),canAddChild:e=>this.canAddChild(e),canEdit:e=>this.canEdit(e),canDelete:e=>this.canDelete(e),focusNode:e=>this.focusNode(e),focusNodeAfterRender:e=>this.focusAfterRender(e),selectNode:e=>this.selectNode(e),toggleExpanded:e=>this.toggleExpanded(e),startEditing:e=>this.beginEditing(e.item),addChild:e=>this.addNode(e.id),deleteNode:e=>this.deleteNode(e),expandId:e=>this.expandId(e),moveNode:(e,t,n)=>this.moveNode(e,t,n)}),this.model=new DsTreeModelController({nodes:()=>this.nodes(),setNodes:e=>this.nodes.set(e),expandedIds:()=>this.expandedIds(),setExpandedIds:e=>this.expandedIds.set(e),selectedId:()=>this.selectedId(),setSelectedId:e=>this.selectedId.set(e),editingId:()=>this.editingId(),setEditingId:e=>this.editingId.set(e),visibleNodes:()=>this.visibleNodes(),isDisabled:()=>this.isDisabled(),isReadonly:()=>this.readonly(),isEditable:()=>this.editable(),dropInside:()=>this.dropInside(),createItem:e=>this.createItem(e),expandId:e=>this.expandId(e),beginEditing:e=>this.beginEditing(e),focusNodeAfterRender:e=>this.focusAfterRender(e),clearFocused:()=>this.focusedId.set(null),onCreated:e=>this.nodeCreate.emit(e),onRenamed:e=>this.nodeRename.emit(e),onDeleted:e=>this.nodeDelete.emit(e),onMoved:e=>this.nodeMove.emit(e)}),this.destroyRef.onDestroy(()=>this.keyboard.destroy())}addNode(e=null){return this.model.addNode(e)}renameNode(e,t){return this.model.renameNode(e,t)}deleteNode(e){return this.model.deleteNode(e)}moveNode(e,t,n){return this.model.moveNode(e,t,n)}nodeElementId(e){return`${this.treeId}-node-${encodeURIComponent(e)}`}renameElementId(e){return`${this.treeId}-rename-${encodeURIComponent(e)}`}tabIndex(e){return!this.isDisabled()&&this.activeId()===e.id?0:-1}isNodeDisabled(e){return this.isDisabled()||!!e.item.disabled}isSelected(e){return this.selectedId()===e.id}canDrag(e){return this.draggable()&&!this.isDisabled()&&!this.readonly()&&!e.item.disabled&&e.item.draggable!==!1&&this.editingId()!==e.id}canAddChild(e){return this.creatable()&&!this.isDisabled()&&!this.readonly()&&!e.item.disabled&&e.item.canAddChild!==!1}canEdit(e){return this.editable()&&!this.isDisabled()&&!this.readonly()&&!e.item.disabled&&e.item.canEdit!==!1}canDelete(e){return this.deletable()&&!this.isDisabled()&&!this.readonly()&&!e.item.disabled&&e.item.canDelete!==!1}showStart(e){return this.startTemplate()!==null&&this.showStartItems()&&e.item.showStartItems!==!1}showEnd(e){return this.endTemplate()!==null&&this.showEndItems()&&e.item.showEndItems!==!1}hasActions(e){return this.canAddChild(e)||this.canEdit(e)||this.canDelete(e)}showAddRootButton(){return this.creatable()&&this.showAddRoot()&&!this.isDisabled()&&!this.readonly()}addChildAriaLabel(e){return`${this.addChildLabel()}: ${e.item.label}`}editAriaLabel(e){return`${this.renameLabel()}: ${e.item.label}`}deleteAriaLabel(e){return`${this.deleteLabel()}: ${e.item.label}`}renameInputAriaLabel(e){return`${this.renameLabel()}: ${e.item.label}`}slotContext(e){return{$implicit:e.item,item:e.item,level:e.level,expanded:e.isExpanded,hasChildren:e.hasChildren}}isEditing(e){return this.editingId()===e}onRowFocus(e){this.focusedId()!==e&&this.focusedId.set(e)}onRowClick(e,t){this.isDisabled()||t.item.disabled||isTreeInteractiveTarget(e)||this.selectNode(t)}onToggleExpanded(e,t){e.stopPropagation(),this.isDisabled()||t.isLeaf||(this.focusNode(t.id),this.toggleExpanded(t))}onAddChild(e){this.addNode(e.id)}onStartEdit(e){this.beginEditing(e.item)}onDelete(e){this.deleteNode(e.id)}onAddRoot(){this.addNode(null)}onRenameValue(e){this.draftLabel.set(e)}commitEditing(){let e=this.editingId();if(e===null)return;let t=this.draftLabel().trim();this.editingId.set(null),this.draftLabel.set(``),t&&this.renameNode(e,t)}cancelEditing(e){e?.preventDefault(),e?.stopPropagation();let t=this.editingId();this.editingId.set(null),this.draftLabel.set(``),t!==null&&this.focusAfterRender(t)}selectNode(e){this.selectedId.set(e.id),this.nodeSelect.emit(e.item),this.focusNode(e.id)}toggleExpanded(e){let t=!e.isExpanded,n=this.expandedIds();this.expandedIds.set(t?[...n,e.id]:n.filter(t=>t!==e.id)),this.nodeToggle.emit({item:e.item,expanded:t})}expandId(e){this.expandedSet().has(e)||this.expandedIds.set([...this.expandedIds(),e])}beginEditing(e){this.focusedId.set(e.id),this.editingId.set(e.id),this.draftLabel.set(e.label);let t=this.renameElementId(e.id);m(()=>{let e=this.host.nativeElement.ownerDocument.getElementById(t);e instanceof HTMLInputElement&&(e.focus(),e.select())},{injector:this.injector})}createItem(e){let t=this.itemFactory();return t?t(e):this.createDefaultItem()}createDefaultItem(){let e=collectTreeIds(this.nodes()),t=`ds-tree-item-${++this.nextItemId}`;for(;e.has(t);)t=`ds-tree-item-${++this.nextItemId}`;return{id:t,label:this.newItemLabel()}}focusNode(e){this.focusedId.set(e),this.host.nativeElement.ownerDocument.getElementById(this.nodeElementId(e))?.focus()}focusAfterRender(e){m(()=>this.focusNode(e),{injector:this.injector})}static ctorParameters=()=>[];static propDecorators={startDirective:[{type:v,args:[A,{isSignal:!0}]}],endDirective:[{type:v,args:[j,{isSignal:!0}]}],nodes:[{type:r,args:[{isSignal:!0,alias:`nodes`,required:!1}]},{type:o,args:[`nodesChange`]}],expandedIds:[{type:r,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:o,args:[`expandedIdsChange`]}],selectedId:[{type:r,args:[{isSignal:!0,alias:`selectedId`,required:!1}]},{type:o,args:[`selectedIdChange`]}],draggable:[{type:r,args:[{isSignal:!0,alias:`draggable`,required:!1}]}],dropInside:[{type:r,args:[{isSignal:!0,alias:`dropInside`,required:!1}]}],creatable:[{type:r,args:[{isSignal:!0,alias:`creatable`,required:!1}]}],editable:[{type:r,args:[{isSignal:!0,alias:`editable`,required:!1}]}],deletable:[{type:r,args:[{isSignal:!0,alias:`deletable`,required:!1}]}],showStartItems:[{type:r,args:[{isSignal:!0,alias:`showStartItems`,required:!1}]}],showEndItems:[{type:r,args:[{isSignal:!0,alias:`showEndItems`,required:!1}]}],showAddRoot:[{type:r,args:[{isSignal:!0,alias:`showAddRoot`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:r,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],maxHeight:[{type:r,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],emptyText:[{type:r,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],addItemLabel:[{type:r,args:[{isSignal:!0,alias:`addItemLabel`,required:!1}]}],addChildLabel:[{type:r,args:[{isSignal:!0,alias:`addChildLabel`,required:!1}]}],renameLabel:[{type:r,args:[{isSignal:!0,alias:`renameLabel`,required:!1}]}],deleteLabel:[{type:r,args:[{isSignal:!0,alias:`deleteLabel`,required:!1}]}],newItemLabel:[{type:r,args:[{isSignal:!0,alias:`newItemLabel`,required:!1}]}],itemFactory:[{type:r,args:[{isSignal:!0,alias:`itemFactory`,required:!1}]}],nodeCreate:[{type:o,args:[`nodeCreate`]}],nodeRename:[{type:o,args:[`nodeRename`]}],nodeDelete:[{type:o,args:[`nodeDelete`]}],nodeMove:[{type:o,args:[`nodeMove`]}],nodeSelect:[{type:o,args:[`nodeSelect`]}],nodeToggle:[{type:o,args:[`nodeToggle`]}]}},I=f([a({selector:`ds-tree`,imports:[ee,w,O,S,E,ae],template:M,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[N]}),n(`design:paramtypes`,[])],I)})))()}var L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_tree_stories(){return(init_tree_stories=e((()=>{k(),x(),T(),init_tree_slots(),init_tree$1(),L=[{id:`workspace`,label:`Workspace`,icon:`layers`,children:[{id:`design`,label:`Design`,icon:`palette`,children:[{id:`tokens`,label:`Tokens`,icon:`sliders`},{id:`components`,label:`Components`,icon:`grid`},{id:`patterns`,label:`Patterns`,icon:`sparkles`,children:[{id:`forms`,label:`Forms`},{id:`navigation`,label:`Navigation`}]}]},{id:`engineering`,label:`Engineering`,icon:`code`,children:[{id:`web`,label:`Web app`,icon:`activity`},{id:`packages`,label:`Packages`,icon:`database`}]}]},{id:`archive`,label:`Archive`,icon:`inbox`,showEndItems:!1,children:[{id:`legacy`,label:`Legacy`,icon:`folder`}]},{id:`system`,label:`System`,icon:`lock`,canAddChild:!1,canEdit:!1,canDelete:!1}],R=[`workspace`,`design`,`patterns`,`engineering`,`archive`],z=`
    <ds-tree
        [(nodes)]="nodes"
        [(expandedIds)]="expandedIds"
        [(selectedId)]="selectedId"
        [draggable]="draggable"
        [dropInside]="dropInside"
        [creatable]="creatable"
        [editable]="editable"
        [deletable]="deletable"
        [showStartItems]="showStartItems"
        [showEndItems]="showEndItems"
        [showAddRoot]="showAddRoot"
        [disabled]="disabled"
        [readonly]="readonly"
        [size]="size"
        [maxHeight]="maxHeight || undefined"
        [ariaLabel]="ariaLabel"
        [emptyText]="emptyText"
    />
`,B=`
    <ds-tree
        [(nodes)]="nodes"
        [(expandedIds)]="expandedIds"
        [(selectedId)]="selectedId"
        [draggable]="draggable"
        [dropInside]="dropInside"
        [creatable]="creatable"
        [editable]="editable"
        [deletable]="deletable"
        [showStartItems]="showStartItems"
        [showEndItems]="showEndItems"
        [showAddRoot]="showAddRoot"
        [disabled]="disabled"
        [readonly]="readonly"
        [size]="size"
        [maxHeight]="maxHeight || undefined"
        [ariaLabel]="ariaLabel"
        [emptyText]="emptyText"
    >
        <ng-template dsTreeStart let-node>
            <ds-badge variant="info" [label]="node.id" />
        </ng-template>
        <ng-template dsTreeEnd let-node>
            <ds-badge
                variant="outline"
                [label]="(node.children?.length ?? 0) + ' children'"
            />
        </ng-template>
    </ds-tree>
`,V={title:`Tree/Draggable tree`,args:{nodes:L,expandedIds:[`workspace`,`design`],selectedId:null,draggable:!0,dropInside:!0,creatable:!1,editable:!1,deletable:!1,showStartItems:!0,showEndItems:!0,showAddRoot:!0,disabled:!1,readonly:!1,size:`md`,maxHeight:``,ariaLabel:`Workspace tree`,emptyText:`No items`,showSlots:!1},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},nodes:{control:`object`},expandedIds:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[I,A,j,S,E,re]},template:e.showSlots?B:z})},H={},U={args:{creatable:!0,editable:!0,deletable:!0,expandedIds:R,selectedId:`components`}},W={args:{showSlots:!0,expandedIds:R}},G={args:{showSlots:!0,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},K={args:{dropInside:!1,expandedIds:R}},q={args:{selectedId:`patterns`,expandedIds:[`workspace`,`design`]}},J={args:{creatable:!0,editable:!0,deletable:!0,readonly:!0,expandedIds:R}},Y={args:{creatable:!0,editable:!0,deletable:!0,disabled:!0,expandedIds:R}},X={args:{size:`sm`,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},Z={args:{size:`lg`,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},Q={render:e=>({props:{...e,nodes:[]},moduleMetadata:{imports:[I]},template:z})},$=[`Default`,`Crud`,`NodeItems`,`NodeItemsCrud`,`SiblingDropOnly`,`Selection`,`Readonly`,`Disabled`,`Small`,`Large`,`Empty`]})))()}init_tree_stories();export{U as Crud,H as Default,Y as Disabled,Q as Empty,Z as Large,W as NodeItems,G as NodeItemsCrud,J as Readonly,q as Selection,K as SiblingDropOnly,X as Small,$ as __namedExportsOrder,V as default};