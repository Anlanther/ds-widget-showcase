import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{D as t,F as n,Ft as r,G as i,I as a,In as o,K as s,M as c,N as l,Nn as u,Ot as ee,Q as d,Rt as f,X as p,g as te,jn as m,ot as h,p as ne,q as re,rt as g,wt as ie,x as _,z as v}from"./angular-platform-DAXuvqrY.js";import{n as y,t as b}from"./icon-Ee1NsuwR.js";import{n as ae,t as oe}from"./button-lU-jj0SM.js";import{n as x,t as S}from"./icon-button-DVknEHWm.js";import{n as se,t as ce}from"./drag-handle-DYxes4IH.js";import{n as le,t as ue}from"./badge-CG0G2UW7.js";import{n as de,t as fe}from"./input-Dx94elw2.js";import{i as pe,n as me,t as C}from"./hierarchy-core-Dlm641bz.js";var w;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s=e((()=>{w=`<ds-tree-list
    [treeId]="treeId"
    [rows]="view.rows()"
    [size]="size()"
    [slots]="slots()"
    [labels]="labels()"
    [ariaLabel]="ariaLabel()"
    [emptyText]="emptyText()"
    [addItemLabel]="addItemLabel()"
    [showAddRootButton]="view.showAddRootButton()"
    [disabled]="disabled()"
    [maxHeight]="maxHeight()"
    (select)="selectNode($event)"
    (rowFocus)="onRowFocus($event)"
    (rowKeydown)="keyboard.handle($event.event, $event.node)"
    (toggleExpanded)="onToggleExpanded($event)"
    (addChild)="addNode($event)"
    (startEdit)="beginEditing($event)"
    (deleteNode)="deleteNode($event)"
    (renameValue)="onRenameValue($event)"
    (commitEdit)="commitEditing()"
    (cancelEdit)="cancelEditing($event)"
    (dragStart)="drag.start($event.event, $event.node)"
    (dragOver)="drag.over($event.event, $event.node)"
    (dragLeave)="drag.leave($event.event, $event.node)"
    (drop)="drag.drop($event.event, $event.node)"
    (dragEnd)="drag.end()"
    (pointerDragStart)="drag.pointerStart($event.event, $event.node)"
    (pointerDragMove)="drag.pointerMove($event)"
    (pointerDragEnd)="drag.pointerEnd($event)"
    (addRoot)="onAddRoot()"
></ds-tree-list>
`})))()}var T;function init_tree(){return(init_tree=e((()=>{T=`:host{font-family:var(--ds-font-family);display:block}`})))()}var E;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLWxpc3QvdHJlZS1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLWxpc3QvdHJlZS1saXN0Lmh0bWw=e((()=>{E=`<div class="ds-tree" [class.ds-tree--disabled]="disabled()">
    <div class="ds-tree__panel" [style.max-height]="maxHeight() ?? null">
        @if (rows().length === 0) {
        <div class="ds-tree__empty">{{ emptyText() }}</div>
        } @else {
        <ul
            class="ds-tree__list"
            role="tree"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-disabled]="disabled() ? 'true' : null"
        >
            @for (row of rows(); track row.node.id) {
            <li
                ds-tree-node
                [view]="row"
                [treeId]="treeId()"
                [size]="size()"
                [slots]="slots()"
                [labels]="labels()"
                (select)="select.emit(row.node)"
                (rowFocus)="rowFocus.emit(row.node.id)"
                (rowKeydown)="rowKeydown.emit({ event: $event, node: row.node })"
                (toggleExpanded)="toggleExpanded.emit(row.node)"
                (addChild)="addChild.emit(row.node.id)"
                (startEdit)="startEdit.emit(row.node.item)"
                (deleteNode)="deleteNode.emit(row.node.id)"
                (renameValue)="renameValue.emit($event)"
                (commitEdit)="commitEdit.emit()"
                (cancelEdit)="cancelEdit.emit($event)"
                (dragStart)="dragStart.emit({ event: $event, node: row.node })"
                (dragOver)="dragOver.emit({ event: $event, node: row.node })"
                (dragLeave)="dragLeave.emit({ event: $event, node: row.node })"
                (drop)="drop.emit({ event: $event, node: row.node })"
                (dragEnd)="dragEnd.emit()"
                (pointerDragStart)="
                    pointerDragStart.emit({ event: $event, node: row.node })
                "
                (pointerDragMove)="pointerDragMove.emit($event)"
                (pointerDragEnd)="pointerDragEnd.emit($event)"
            ></li>
            }
        </ul>
        } @if (showAddRootButton()) {
        <div class="ds-tree__footer">
            <ds-button
                variant="ghost"
                iconStart="plus"
                [size]="size()"
                (clicked)="addRoot.emit()"
            >
                {{ addItemLabel() }}
            </ds-button>
        </div>
        }
    </div>
</div>
`})))()}var D;function init_tree_list(){return(init_tree_list=e((()=>{D=`:host{display:block}.ds-tree{flex-direction:column;min-width:0;display:flex}.ds-tree__panel{box-sizing:border-box;min-width:0;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@media (prefers-reduced-motion:reduce){.ds-tree__panel{transition:none}}.ds-tree--disabled .ds-tree__panel{background:var(--ds-color-surface-sunken);opacity:.65}.ds-tree__list{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.ds-tree__empty{padding:var(--ds-space-4);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-align:center}.ds-tree__footer{padding:var(--ds-space-1);border-top:1px solid var(--ds-color-border);align-items:center;display:flex}`})))()}var O;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLW5vZGUvdHJlZS1ub2RlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLW5vZGUvdHJlZS1ub2RlLmh0bWw=e((()=>{O=`<div
    class="ds-tree__row"
    [class.ds-tree__row--selected]="view().selected"
    [class.ds-tree__row--disabled]="view().disabled"
    [attr.draggable]="view().canDrag ? 'true' : null"
    [attr.data-tree-node-id]="view().node.id"
    [attr.data-dragging]="view().dragging ? 'true' : null"
    [attr.data-drop]="view().dropPosition"
    (click)="rowClick($event)"
    (dragstart)="dragStart.emit($event)"
    (dragover)="dragOver.emit($event)"
    (dragleave)="dragLeave.emit($event)"
    (drop)="drop.emit($event)"
    (dragend)="dragEnd.emit()"
>
    @if (view().canDrag) {
    <ds-drag-handle
        [active]="view().dragging"
        [size]="size()"
        (pointerdown)="pointerDragStart.emit($event)"
        (pointermove)="pointerDragMove.emit($event)"
        (pointerup)="pointerDragEnd.emit($event)"
        (pointercancel)="pointerDragEnd.emit($event)"
    />
    } @if (view().node.isLeaf) {
    <span
        class="ds-tree__toggle ds-tree__toggle--spacer"
        aria-hidden="true"
    ></span>
    } @else {
    <span class="ds-tree__toggle" aria-hidden="true" (click)="toggle($event)">
        <ds-icon
            [name]="view().node.isExpanded ? 'chevron-down' : 'chevron-right'"
            size="sm"
        />
    </span>
    } @if (view().showStart) {
    <span class="ds-tree__start" (click)="$event.stopPropagation()">
        <ng-container
            [ngTemplateOutlet]="slots().start"
            [ngTemplateOutletContext]="slotContext()"
        />
    </span>
    } @if (view().node.item.icon; as icon) {
    <ds-icon class="ds-tree__icon" [name]="icon" size="sm" />
    } @if (view().editing) {
    <ds-input
        class="ds-tree__rename"
        [id]="renameElementId()"
        [value]="view().draftLabel"
        [size]="size()"
        [ariaLabel]="renameInputAriaLabel()"
        [placeholder]="labels().newItem"
        (valueChange)="renameValue.emit($event)"
        (submitted)="commitEdit.emit()"
        (blurred)="commitEdit.emit()"
        (keydown.escape)="cancelEdit.emit($event)"
        (click)="$event.stopPropagation()"
    />
    } @else {
    <span class="ds-tree__label">{{ view().node.item.label }}</span>
    } @if (view().showEnd) {
    <span class="ds-tree__end" (click)="$event.stopPropagation()">
        <ng-container
            [ngTemplateOutlet]="slots().end"
            [ngTemplateOutletContext]="slotContext()"
        />
    </span>
    } @if (hasActions()) {
    <span class="ds-tree__actions" (click)="$event.stopPropagation()">
        @if (view().canAddChild) {
        <ds-icon-button
            icon="plus"
            variant="ghost"
            [label]="addChildAriaLabel()"
            [size]="size()"
            (clicked)="addChild.emit()"
        />
        } @if (view().canEdit) {
        <ds-icon-button
            icon="edit"
            variant="ghost"
            [label]="editAriaLabel()"
            [size]="size()"
            (clicked)="startEdit.emit()"
        />
        } @if (view().canDelete) {
        <ds-icon-button
            icon="trash"
            variant="ghost"
            [label]="deleteAriaLabel()"
            [size]="size()"
            (clicked)="deleteNode.emit()"
        />
        }
    </span>
    }
</div>
`})))()}var k;function init_tree_node(){return(init_tree_node=e((()=>{k=`:host{border-radius:var(--ds-radius-sm);outline:none;min-width:0;display:block}:host:focus-visible>.ds-tree__row{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-tree__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-tree__row{min-height:var(--ds-touch-target-min)}}.ds-tree__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-tree__row{transition:none}}@media (hover:hover){.ds-tree__row:hover{background:var(--ds-color-surface-sunken)}}.ds-tree__row--selected{background:var(--ds-color-primary-subtle)}.ds-tree__row--disabled{opacity:.55;cursor:not-allowed}.ds-tree__row[data-dragging=true]{opacity:.45}.ds-tree__row[data-drop=before]{box-shadow:inset 0 2px 0 0 var(--ds-color-primary)}.ds-tree__row[data-drop=after]{box-shadow:inset 0 -2px 0 0 var(--ds-color-primary)}.ds-tree__row[data-drop=inside]{background:var(--ds-color-primary-subtle);outline:2px dashed var(--ds-color-primary);outline-offset:-2px}.ds-tree__toggle{width:var(--ds-control-height);height:var(--ds-control-height);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tree__toggle{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tree__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-tree__toggle{transition:none}}@media (hover:hover){.ds-tree__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-tree__toggle--spacer{cursor:default}@media (hover:hover){.ds-tree__toggle--spacer:hover{color:var(--ds-color-text-muted);background:0 0}}.ds-tree__start,.ds-tree__end{align-items:center;gap:var(--ds-space-2);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);flex:none;display:inline-flex}.ds-tree__icon{color:var(--ds-color-text-muted);flex:none}.ds-tree__label{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;flex:1;overflow:hidden}.ds-tree__rename{flex:1;min-width:0}.ds-tree__actions{align-items:center;gap:var(--ds-space-1);flex:none;margin-inline-start:var(--ds-space-1);display:inline-flex}`})))()}function isTreeInteractiveTarget(e){let t=e.target;return!(t instanceof Element)||t===e.currentTarget?!1:!!t.closest(A)}function treeNodeElementId(e,t){return`${e}-node-${encodeURIComponent(t)}`}function treeRenameElementId(e,t){return`${e}-rename-${encodeURIComponent(t)}`}function treeSlotContext(e){return{$implicit:e.item,item:e.item,level:e.level,expanded:e.isExpanded,hasChildren:e.hasChildren}}function toHierarchyNodes(e){return e.map(e=>({id:e.id,data:e,disabled:e.disabled,children:e.children?.length?toHierarchyNodes(e.children):void 0}))}function buildTreeView(e,t){return C(toHierarchyNodes(e),t).map(e=>({item:e.node.data,id:e.id,parentId:e.parentId,level:e.level,index:e.index,setSize:e.setSize,hasChildren:e.hasChildren,isExpanded:e.isExpanded,isLeaf:e.isLeaf}))}function findTreeItem(e,t,n=null){let r=e.findIndex(e=>e.id===t);if(r>=0)return{item:e[r],parentId:n,index:r,siblings:e};for(let n of e){if(!n.children?.length)continue;let e=findTreeItem(n.children,t,n.id);if(e)return e}return null}function treeItemContains(e,t){return e.id===t||(e.children??[]).some(e=>treeItemContains(e,t))}function collectTreeIds(e){return me(toHierarchyNodes(e))}function updateTreeItem(e,t,n){let r=!1,i=e.map(e=>{if(e.id===t)return r=!0,n(e);if(e.children?.length){let i=updateTreeItem(e.children,t,n);if(i!==e.children)return r=!0,{...e,children:i}}return e});return r?i:e}function removeTreeItem(e,t,n=null){let r=e.findIndex(e=>e.id===t);if(r>=0)return{items:[...e.slice(0,r),...e.slice(r+1)],removed:e[r],parentId:n,index:r};for(let n=0;n<e.length;n+=1){let r=e[n];if(!r.children?.length)continue;let i=removeTreeItem(r.children,t,r.id);if(i){let t=[...e];return t[n]={...r,children:i.items},{...i,items:t}}}return null}function insertTreeItem(e,t,n,r){return r===`inside`?updateTreeItem(e,n,e=>({...e,children:[...e.children??[],t]})):insertSibling(e,t,n,r)}function insertSibling(e,t,n,r){let i=e.findIndex(e=>e.id===n);if(i>=0){let n=r===`before`?i:i+1;return[...e.slice(0,n),t,...e.slice(n)]}let a=!1,o=e.map(e=>{if(!e.children?.length)return e;let i=insertSibling(e.children,t,n,r);return i===e.children?e:(a=!0,{...e,children:i})});return a?o:e}function moveTreeItem(e,t,n,r){if(t===n)return null;let i=findTreeItem(e,t),a=findTreeItem(e,n);if(!i||!a||treeItemContains(i.item,n))return null;let o=removeTreeItem(e,t);if(!o)return null;let s=insertTreeItem(o.items,o.removed,n,r);return s===o.items?null:s}var A;function init_tree_utils(){return(init_tree_utils=e((()=>{pe(),A=`button, input, textarea, select, a, [contenteditable='true'], [data-ds-tree-no-drag]`})))()}var j;function init_tree_node$1(){return(init_tree_node$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLW5vZGUvdHJlZS1ub2RlLmh0bWw(),init_tree_node(),ne(),c(),se(),y(),x(),de(),init_tree_utils(),j=class DsTreeNode{view=l.required();treeId=l.required();size=l(void 0);slots=l.required();labels=l.required();select=a();rowFocus=a();rowKeydown=a();toggleExpanded=a();addChild=a();startEdit=a();deleteNode=a();renameValue=a();commitEdit=a();cancelEdit=a();dragStart=a();dragOver=a();dragLeave=a();drop=a();dragEnd=a();pointerDragStart=a();pointerDragMove=a();pointerDragEnd=a();nodeElementId(){return treeNodeElementId(this.treeId(),this.view().node.id)}renameElementId(){return treeRenameElementId(this.treeId(),this.view().node.id)}slotContext(){return treeSlotContext(this.view().node)}rowClick(e){this.view().disabled||isTreeInteractiveTarget(e)||this.select.emit()}toggle(e){e.stopPropagation(),this.view().node.isLeaf||this.toggleExpanded.emit()}hasActions(){let e=this.view();return e.canAddChild||e.canEdit||e.canDelete}addChildAriaLabel(){return`${this.labels().addChild}: ${this.view().node.item.label}`}editAriaLabel(){return`${this.labels().rename}: ${this.view().node.item.label}`}deleteAriaLabel(){return`${this.labels().delete}: ${this.view().node.item.label}`}renameInputAriaLabel(){return`${this.labels().rename}: ${this.view().node.item.label}`}static propDecorators={view:[{type:p,args:[{isSignal:!0,alias:`view`,required:!0}]}],treeId:[{type:p,args:[{isSignal:!0,alias:`treeId`,required:!0}]}],size:[{type:p,args:[{isSignal:!0,alias:`size`,required:!1}]}],slots:[{type:p,args:[{isSignal:!0,alias:`slots`,required:!0}]}],labels:[{type:p,args:[{isSignal:!0,alias:`labels`,required:!0}]}],select:[{type:d,args:[`select`]}],rowFocus:[{type:d,args:[`rowFocus`]}],rowKeydown:[{type:d,args:[`rowKeydown`]}],toggleExpanded:[{type:d,args:[`toggleExpanded`]}],addChild:[{type:d,args:[`addChild`]}],startEdit:[{type:d,args:[`startEdit`]}],deleteNode:[{type:d,args:[`deleteNode`]}],renameValue:[{type:d,args:[`renameValue`]}],commitEdit:[{type:d,args:[`commitEdit`]}],cancelEdit:[{type:d,args:[`cancelEdit`]}],dragStart:[{type:d,args:[`dragStart`]}],dragOver:[{type:d,args:[`dragOver`]}],dragLeave:[{type:d,args:[`dragLeave`]}],drop:[{type:d,args:[`drop`]}],dragEnd:[{type:d,args:[`dragEnd`]}],pointerDragStart:[{type:d,args:[`pointerDragStart`]}],pointerDragMove:[{type:d,args:[`pointerDragMove`]}],pointerDragEnd:[{type:d,args:[`pointerDragEnd`]}]}},j=m([i({selector:`li[ds-tree-node]`,imports:[te,ce,b,S,fe],template:O,host:{role:`treeitem`,"[id]":`nodeElementId()`,"[attr.aria-level]":`view().node.level + 1`,"[attr.aria-posinset]":`view().node.index + 1`,"[attr.aria-setsize]":`view().node.setSize`,"[attr.aria-expanded]":`view().node.isLeaf ? null : view().node.isExpanded`,"[attr.aria-selected]":`view().selected ? 'true' : 'false'`,"[attr.aria-disabled]":`view().disabled ? 'true' : null`,"[attr.tabindex]":`view().tabIndex`,"[style.--ds-tree-level]":`view().node.level`,"(focus)":`rowFocus.emit()`,"(keydown)":`rowKeydown.emit($event)`},styles:[k]})],j)})))()}var M;function init_tree_list$1(){return(init_tree_list$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvY29tcG9uZW50cy90cmVlLWxpc3QvdHJlZS1saXN0Lmh0bWw(),init_tree_list(),c(),ae(),init_tree_node$1(),M=class DsTreeList{treeId=l.required();rows=l.required();size=l(void 0);slots=l.required();labels=l.required();ariaLabel=l.required();emptyText=l.required();addItemLabel=l.required();showAddRootButton=l(!1);disabled=l(!1);maxHeight=l(void 0);select=a();rowFocus=a();rowKeydown=a();toggleExpanded=a();addChild=a();startEdit=a();deleteNode=a();renameValue=a();commitEdit=a();cancelEdit=a();dragStart=a();dragOver=a();dragLeave=a();drop=a();dragEnd=a();pointerDragStart=a();pointerDragMove=a();pointerDragEnd=a();addRoot=a();static propDecorators={treeId:[{type:p,args:[{isSignal:!0,alias:`treeId`,required:!0}]}],rows:[{type:p,args:[{isSignal:!0,alias:`rows`,required:!0}]}],size:[{type:p,args:[{isSignal:!0,alias:`size`,required:!1}]}],slots:[{type:p,args:[{isSignal:!0,alias:`slots`,required:!0}]}],labels:[{type:p,args:[{isSignal:!0,alias:`labels`,required:!0}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!0}]}],emptyText:[{type:p,args:[{isSignal:!0,alias:`emptyText`,required:!0}]}],addItemLabel:[{type:p,args:[{isSignal:!0,alias:`addItemLabel`,required:!0}]}],showAddRootButton:[{type:p,args:[{isSignal:!0,alias:`showAddRootButton`,required:!1}]}],disabled:[{type:p,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],maxHeight:[{type:p,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],select:[{type:d,args:[`select`]}],rowFocus:[{type:d,args:[`rowFocus`]}],rowKeydown:[{type:d,args:[`rowKeydown`]}],toggleExpanded:[{type:d,args:[`toggleExpanded`]}],addChild:[{type:d,args:[`addChild`]}],startEdit:[{type:d,args:[`startEdit`]}],deleteNode:[{type:d,args:[`deleteNode`]}],renameValue:[{type:d,args:[`renameValue`]}],commitEdit:[{type:d,args:[`commitEdit`]}],cancelEdit:[{type:d,args:[`cancelEdit`]}],dragStart:[{type:d,args:[`dragStart`]}],dragOver:[{type:d,args:[`dragOver`]}],dragLeave:[{type:d,args:[`dragLeave`]}],drop:[{type:d,args:[`drop`]}],dragEnd:[{type:d,args:[`dragEnd`]}],pointerDragStart:[{type:d,args:[`pointerDragStart`]}],pointerDragMove:[{type:d,args:[`pointerDragMove`]}],pointerDragEnd:[{type:d,args:[`pointerDragEnd`]}],addRoot:[{type:d,args:[`addRoot`]}]}},M=m([i({selector:`ds-tree-list`,imports:[oe,j],template:E,styles:[D]})],M)})))()}var DsTreeDragController;function init_tree_drag(){return(init_tree_drag=e((()=>{c(),init_tree_utils(),DsTreeDragController=class{options;draggingIdState=f(null);dropTargetState=f(null);pointerDrag=null;constructor(e){this.options=e}isDragging(e){return this.draggingIdState()===e}dropPosition(e){let t=this.dropTargetState();return t?.id===e?t.position:null}start(e,t){if(!this.options.canDrag(t)||isTreeInteractiveTarget(e)){e.preventDefault();return}this.draggingIdState.set(t.id),this.options.onDragStart(t.id);let n=e.dataTransfer;n&&(n.effectAllowed=`move`,n.setData(`text/plain`,t.id))}over(e,t){let n=this.draggingIdState();if(!n||n===t.id||!this.canDropOn(t))return;e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect=`move`);let r=this.resolveDropPosition(e),i=this.dropTargetState();(i?.id!==t.id||i.position!==r)&&this.dropTargetState.set({id:t.id,position:r})}leave(e,t){let n=this.dropTargetState();if(!n||n.id!==t.id)return;let r=e.relatedTarget,i=e.currentTarget;r instanceof Node&&i instanceof Node&&i.contains(r)||this.dropTargetState.set(null)}drop(e,t){e.preventDefault();let n=this.draggingIdState(),r=this.dropTargetState();this.clear(),n&&r&&r.id===t.id&&this.options.onMove(n,t.id,r.position)}end(){this.clear()}pointerStart(e,t){if(e.pointerType===`mouse`||e.button!==0||!e.isPrimary||!this.options.canDrag(t)||isTreeInteractiveTarget(e))return;let n=e.currentTarget;e.preventDefault(),n instanceof HTMLElement&&n.setPointerCapture(e.pointerId),this.pointerDrag={pointerId:e.pointerId,nodeId:t.id},this.draggingIdState.set(t.id),this.options.onDragStart(t.id)}pointerMove(e){let t=this.pointerDrag;if(!t||t.pointerId!==e.pointerId)return;e.preventDefault();let n=this.options.elementFromPoint(e.clientX,e.clientY),r=n instanceof Element?n.closest(`[data-tree-node-id]`):null,i=r?.dataset.treeNodeId,a=i?this.options.findNode(i):void 0;if(!r||!i||!a||i===t.nodeId||!this.canDropOn(a)){this.dropTargetState.set(null);return}let o=r.getBoundingClientRect(),s=o.height>0?(e.clientY-o.top)/o.height:.5,c=this.resolvePosition(s),l=this.dropTargetState();(l?.id!==i||l.position!==c)&&this.dropTargetState.set({id:i,position:c})}pointerEnd(e){let t=this.pointerDrag;if(!t||t.pointerId!==e.pointerId)return;let n=e.currentTarget;n instanceof HTMLElement&&n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId);let r=this.dropTargetState();this.pointerDrag=null,this.clear(),r&&r.id!==t.nodeId&&this.options.onMove(t.nodeId,r.id,r.position)}clear(){this.draggingIdState.set(null),this.dropTargetState.set(null)}canDropOn(e){let t=this.draggingIdState();if(!t||this.options.isDisabled()||this.options.isReadonly()||e.item.disabled)return!1;let n=findTreeItem(this.options.nodes(),t);return n?!treeItemContains(n.item,e.id):!1}resolveDropPosition(e){let t=e.currentTarget;if(!(t instanceof HTMLElement))return this.defaultDropPosition();let n=t.getBoundingClientRect();return n.height<=0?this.defaultDropPosition():this.resolvePosition((e.clientY-n.top)/n.height)}resolvePosition(e){return this.options.dropInside()?e<.25?`before`:e>.75?`after`:`inside`:e<.5?`before`:`after`}defaultDropPosition(){return this.options.dropInside()?`inside`:`after`}}})))()}var DsTreeEditController;function init_tree_edit(){return(init_tree_edit=e((()=>{c(),DsTreeEditController=class{options;editingIdState=f(null);draftLabelState=f(``);editingId=this.editingIdState.asReadonly();draftLabel=this.draftLabelState.asReadonly();constructor(e){this.options=e}begin(e){this.editingIdState.set(e.id),this.draftLabelState.set(e.label);let t=this.options.renameInputId(e.id);h(()=>{let e=this.options.document().getElementById(t);e instanceof HTMLInputElement&&(e.focus(),e.select())},{injector:this.options.injector})}setDraft(e){this.draftLabelState.set(e)}setEditingId(e){this.editingIdState.set(e)}commit(){let e=this.editingIdState();if(e===null)return;let t=this.draftLabelState().trim();this.editingIdState.set(null),this.draftLabelState.set(``),t&&this.options.renameNode(e,t)}cancel(e){e?.preventDefault(),e?.stopPropagation();let t=this.editingIdState();this.editingIdState.set(null),this.draftLabelState.set(``),t!==null&&this.options.focusAfterRender(t)}}})))()}var DsTreeItemsController;function init_tree_items(){return(init_tree_items=e((()=>{init_tree_utils(),DsTreeItemsController=class{options;nextItemId=0;constructor(e){this.options=e}create(e){let t=this.options.itemFactory();return t?t(e):this.createDefaultItem()}createDefaultItem(){let e=collectTreeIds(this.options.nodes()),t=`ds-tree-item-${++this.nextItemId}`;for(;e.has(t);)t=`ds-tree-item-${++this.nextItemId}`;return{id:t,label:this.options.newItemLabel()}}}})))()}var DsTreeKeyboardController;function init_tree_keyboard(){return(init_tree_keyboard=e((()=>{init_tree_utils(),DsTreeKeyboardController=class{options;typeaheadBuffer=``;typeaheadTimer=null;constructor(e){this.options=e}destroy(){this.clearTypeaheadTimer()}handle(e,t){if(this.options.isDisabled()||isTreeInteractiveTarget(e))return;let n=this.options.visibleNodes(),r=n.findIndex(e=>e.id===t.id);if(e.altKey){let n=this.altKeyDirection(e.key);if(n){e.preventDefault(),this.moveRelative(t,n);return}}switch(e.key){case`ArrowDown`:e.preventDefault(),r>=0&&r<n.length-1&&this.options.focusNode(n[r+1].id);return;case`ArrowUp`:e.preventDefault(),r>0&&this.options.focusNode(n[r-1].id);return;case`Home`:e.preventDefault(),n.length>0&&this.options.focusNode(n[0].id);return;case`End`:e.preventDefault(),n.length>0&&this.options.focusNode(n[n.length-1].id);return;case`ArrowRight`:e.preventDefault(),this.expandOrEnterChild(t,n,r);return;case`ArrowLeft`:e.preventDefault(),this.collapseOrFocusParent(t,n);return;case`Enter`:e.preventDefault(),t.item.disabled||this.options.selectNode(t);return;case` `:e.preventDefault(),t.isLeaf?t.item.disabled||this.options.selectNode(t):this.options.toggleExpanded(t);return;case`F2`:e.preventDefault(),this.options.canEdit(t)&&this.options.startEditing(t);return;case`Delete`:e.preventDefault(),this.options.canDelete(t)&&this.options.deleteNode(t.id);return;case`Insert`:e.preventDefault(),this.options.canAddChild(t)&&this.options.addChild(t);return;default:e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.typeahead(e.key,n,r)}}altKeyDirection(e){switch(e){case`ArrowUp`:return`up`;case`ArrowDown`:return`down`;case`ArrowRight`:return`indent`;case`ArrowLeft`:return`outdent`;default:return null}}expandOrEnterChild(e,t,n){if(e.isLeaf)return;if(!e.isExpanded){this.options.toggleExpanded(e);let t=this.options.visibleNodes(),n=t.findIndex(t=>t.id===e.id),r=n>=0?t[n+1]:void 0;r&&this.options.focusNodeAfterRender(r.id);return}let r=t[n+1];r&&r.parentId===e.id&&this.options.focusNode(r.id)}collapseOrFocusParent(e,t){if(!e.isLeaf&&e.isExpanded){this.options.toggleExpanded(e);return}if(!e.parentId)return;let n=t.find(t=>t.id===e.parentId);n&&this.options.focusNode(n.id)}moveRelative(e,t){if(!this.options.canDrag(e))return;let n=findTreeItem(this.options.nodes(),e.id);if(!n)return;let{siblings:r,index:i,parentId:a}=n;switch(t){case`up`:{let t=r[i-1];t&&this.options.moveNode(e.id,t.id,`before`);return}case`down`:{let t=r[i+1];t&&this.options.moveNode(e.id,t.id,`after`);return}case`indent`:{if(!this.options.dropInside())return;let t=r[i-1];t&&(this.options.expandId(t.id),this.options.moveNode(e.id,t.id,`inside`));return}case`outdent`:a&&this.options.moveNode(e.id,a,`after`);return}}typeahead(e,t,n){if(this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500),t.length===0)return;let r=n>=0?n+1:0,i=[...t.slice(r),...t.slice(0,r)].find(e=>e.item.label.toLowerCase().startsWith(this.typeaheadBuffer));i&&this.options.focusNode(i.id)}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}}})))()}var DsTreeModelController;function init_tree_model(){return(init_tree_model=e((()=>{init_tree_utils(),DsTreeModelController=class{options;constructor(e){this.options=e}addNode(e=null){if(this.options.isDisabled()||this.options.isReadonly())return null;let t=this.options.createItem(e),n=this.options.nodes(),r;if(e===null)r=[...n,t];else{if(!findTreeItem(n,e))return null;r=updateTreeItem(n,e,e=>({...e,children:[...e.children??[],t]})),this.options.expandId(e)}return this.options.setNodes(r),this.options.setSelectedId(t.id),this.options.onCreated({item:t,parentId:e,items:r}),this.options.isEditable()?this.options.beginEditing(t):this.options.focusNodeAfterRender(t.id),t}renameNode(e,t){if(this.options.isDisabled()||this.options.isReadonly())return!1;let n=t.trim();if(!n)return!1;let r=findTreeItem(this.options.nodes(),e);if(!r)return!1;if(r.item.label===n)return!0;let i={...r.item,label:n},a=updateTreeItem(this.options.nodes(),e,()=>i);return this.options.setNodes(a),this.options.onRenamed({item:i,label:n,previousLabel:r.item.label,items:a}),!0}deleteNode(e){if(this.options.isDisabled()||this.options.isReadonly())return!1;let t=findTreeItem(this.options.nodes(),e);if(!t)return!1;let n=removeTreeItem(this.options.nodes(),e);if(!n)return!1;let r=collectTreeIds([n.removed]),i=this.options.expandedIds(),a=i.filter(e=>!r.has(e));a.length!==i.length&&this.options.setExpandedIds(a);let o=this.options.selectedId();o!==null&&r.has(o)&&this.options.setSelectedId(t.parentId);let s=this.options.editingId();s!==null&&r.has(s)&&this.options.setEditingId(null);let c=this.options.visibleNodes().findIndex(t=>t.id===e);this.options.setNodes(n.items),this.options.onDeleted({item:n.removed,parentId:n.parentId,items:n.items});let l=this.options.visibleNodes(),u=l[c]??l[c-1]??null;return u?this.options.focusNodeAfterRender(u.id):this.options.clearFocused(),!0}moveNode(e,t,n){if(this.options.isDisabled()||this.options.isReadonly()||e===t||n===`inside`&&!this.options.dropInside())return!1;let r=findTreeItem(this.options.nodes(),e);if(!r||!findTreeItem(this.options.nodes(),t))return!1;let i=moveTreeItem(this.options.nodes(),e,t,n);return i?(this.options.setNodes(i),n===`inside`&&this.options.expandId(t),this.options.onMoved({item:r.item,itemId:e,targetId:t,position:n,items:i}),this.options.focusNodeAfterRender(e),!0):!1}}})))()}var N,P;function init_tree_slots(){return(init_tree_slots=e((()=>{o(),c(),N=class DsTreeStart{template=r(g)},N=m([s({selector:`[dsTreeStart]`})],N),P=class DsTreeEnd{template=r(g)},P=m([s({selector:`[dsTreeEnd]`})],P)})))()}var DsTreeViewController;function init_tree_view(){return(init_tree_view=e((()=>{c(),init_tree_utils(),DsTreeViewController=class{options;expandedSet=v(()=>new Set(this.options.expandedIds()));visibleNodes=v(()=>buildTreeView(this.options.nodes(),this.expandedSet()));activeId=v(()=>{let e=this.visibleNodes(),t=this.options.focusedId();if(t&&e.some(e=>e.id===t))return t;let n=this.options.selectedId();return n&&e.some(e=>e.id===n)?n:e[0]?.id??null});rows=v(()=>this.visibleNodes().map(e=>this.buildRow(e)));constructor(e){this.options=e}canDrag(e){return this.options.draggable()&&!this.options.disabled()&&!this.options.readonly()&&!e.item.disabled&&e.item.draggable!==!1&&this.options.editingId()!==e.id}canAddChild(e){return this.options.creatable()&&!this.options.disabled()&&!this.options.readonly()&&!e.item.disabled&&e.item.canAddChild!==!1}canEdit(e){return this.options.editable()&&!this.options.disabled()&&!this.options.readonly()&&!e.item.disabled&&e.item.canEdit!==!1}canDelete(e){return this.options.deletable()&&!this.options.disabled()&&!this.options.readonly()&&!e.item.disabled&&e.item.canDelete!==!1}showAddRootButton(){return this.options.creatable()&&this.options.showAddRoot()&&!this.options.disabled()&&!this.options.readonly()}findVisibleNode(e){return this.visibleNodes().find(t=>t.id===e)}buildRow(e){return{node:e,selected:this.options.selectedId()===e.id,disabled:this.options.disabled()||!!e.item.disabled,tabIndex:!this.options.disabled()&&this.activeId()===e.id?0:-1,canDrag:this.canDrag(e),canAddChild:this.canAddChild(e),canEdit:this.canEdit(e),canDelete:this.canDelete(e),showStart:this.showStart(e),showEnd:this.showEnd(e),editing:this.options.editingId()===e.id,draftLabel:this.options.draftLabel(),dragging:this.options.isDragging(e.id),dropPosition:this.options.dropPosition(e.id)}}showStart(e){return this.options.hasStartSlot()&&this.options.showStartItems()&&e.item.showStartItems!==!1}showEnd(e){return this.options.hasEndSlot()&&this.options.showEndItems()&&e.item.showEndItems!==!1}}})))()}var F,I;function init_tree$1(){return(init_tree$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdHJlZS9zcmMvbGliL3RyZWUvdHJlZS5odG1s(),init_tree(),c(),init_tree_list$1(),init_tree_drag(),init_tree_edit(),init_tree_items(),init_tree_keyboard(),init_tree_model(),init_tree_slots(),init_tree_utils(),init_tree_view(),F=0,I=class DsTree{host=r(re);injector=r(ee);destroyRef=r(ie);treeId=`ds-tree-${++F}`;startDirective=t(N);endDirective=t(P);focusedId=f(null);nodes=n([]);expandedIds=n([]);selectedId=n(null);draggable=l(!0);dropInside=l(!0);creatable=l(!1);editable=l(!1);deletable=l(!1);showStartItems=l(!0);showEndItems=l(!0);showAddRoot=l(!0);disabled=l(!1);readonly=l(!1);size=l(void 0);maxHeight=l(void 0);ariaLabel=l(`Tree`);emptyText=l(`No items`);addItemLabel=l(`Add item`);addChildLabel=l(`Add child`);renameLabel=l(`Rename`);deleteLabel=l(`Delete`);newItemLabel=l(`New item`);itemFactory=l(void 0);nodeCreate=a();nodeRename=a();nodeDelete=a();nodeMove=a();nodeSelect=a();nodeToggle=a();drag;keyboard;view;edit;items;model;slots=v(()=>({start:this.startDirective()?.template??null,end:this.endDirective()?.template??null}));labels=v(()=>({addChild:this.addChildLabel(),rename:this.renameLabel(),delete:this.deleteLabel(),newItem:this.newItemLabel()}));constructor(){this.edit=new DsTreeEditController({renameNode:(e,t)=>this.renameNode(e,t),focusAfterRender:e=>this.focusAfterRender(e),renameInputId:e=>treeRenameElementId(this.treeId,e),document:()=>this.host.nativeElement.ownerDocument,injector:this.injector}),this.items=new DsTreeItemsController({nodes:()=>this.nodes(),itemFactory:()=>this.itemFactory(),newItemLabel:()=>this.newItemLabel()}),this.view=new DsTreeViewController({nodes:()=>this.nodes(),expandedIds:()=>this.expandedIds(),selectedId:()=>this.selectedId(),focusedId:()=>this.focusedId(),editingId:()=>this.edit.editingId(),draftLabel:()=>this.edit.draftLabel(),disabled:()=>this.disabled(),readonly:()=>this.readonly(),draggable:()=>this.draggable(),creatable:()=>this.creatable(),editable:()=>this.editable(),deletable:()=>this.deletable(),showStartItems:()=>this.showStartItems(),showEndItems:()=>this.showEndItems(),showAddRoot:()=>this.showAddRoot(),hasStartSlot:()=>this.slots().start!==null,hasEndSlot:()=>this.slots().end!==null,isDragging:e=>this.drag.isDragging(e),dropPosition:e=>this.drag.dropPosition(e)}),this.drag=new DsTreeDragController({nodes:()=>this.nodes(),dropInside:()=>this.dropInside(),isDisabled:()=>this.disabled(),isReadonly:()=>this.readonly(),canDrag:e=>this.view.canDrag(e),onDragStart:e=>this.focusedId.set(e),onMove:(e,t,n)=>this.moveNode(e,t,n),findNode:e=>this.view.findVisibleNode(e),elementFromPoint:(e,t)=>this.host.nativeElement.ownerDocument.elementFromPoint(e,t)}),this.keyboard=new DsTreeKeyboardController({nodes:()=>this.nodes(),visibleNodes:()=>this.view.visibleNodes(),dropInside:()=>this.dropInside(),isDisabled:()=>this.disabled(),canDrag:e=>this.view.canDrag(e),canAddChild:e=>this.view.canAddChild(e),canEdit:e=>this.view.canEdit(e),canDelete:e=>this.view.canDelete(e),focusNode:e=>this.focusNode(e),focusNodeAfterRender:e=>this.focusAfterRender(e),selectNode:e=>this.selectNode(e),toggleExpanded:e=>this.toggleExpanded(e),startEditing:e=>this.beginEditing(e.item),addChild:e=>this.addNode(e.id),deleteNode:e=>this.deleteNode(e),expandId:e=>this.expandId(e),moveNode:(e,t,n)=>this.moveNode(e,t,n)}),this.model=new DsTreeModelController({nodes:()=>this.nodes(),setNodes:e=>this.nodes.set(e),expandedIds:()=>this.expandedIds(),setExpandedIds:e=>this.expandedIds.set(e),selectedId:()=>this.selectedId(),setSelectedId:e=>this.selectedId.set(e),editingId:()=>this.edit.editingId(),setEditingId:e=>this.edit.setEditingId(e),visibleNodes:()=>this.view.visibleNodes(),isDisabled:()=>this.disabled(),isReadonly:()=>this.readonly(),isEditable:()=>this.editable(),dropInside:()=>this.dropInside(),createItem:e=>this.items.create(e),expandId:e=>this.expandId(e),beginEditing:e=>this.beginEditing(e),focusNodeAfterRender:e=>this.focusAfterRender(e),clearFocused:()=>this.focusedId.set(null),onCreated:e=>this.nodeCreate.emit(e),onRenamed:e=>this.nodeRename.emit(e),onDeleted:e=>this.nodeDelete.emit(e),onMoved:e=>this.nodeMove.emit(e)}),this.destroyRef.onDestroy(()=>this.keyboard.destroy())}addNode(e=null){return this.model.addNode(e)}renameNode(e,t){return this.model.renameNode(e,t)}deleteNode(e){return this.model.deleteNode(e)}moveNode(e,t,n){return this.model.moveNode(e,t,n)}onRowFocus(e){this.focusedId()!==e&&this.focusedId.set(e)}onToggleExpanded(e){this.disabled()||e.isLeaf||(this.focusNode(e.id),this.toggleExpanded(e))}onAddRoot(){this.addNode(null)}onRenameValue(e){this.edit.setDraft(e)}commitEditing(){this.edit.commit()}cancelEditing(e){this.edit.cancel(e)}beginEditing(e){this.focusedId.set(e.id),this.edit.begin(e)}selectNode(e){this.selectedId.set(e.id),this.nodeSelect.emit(e.item),this.focusNode(e.id)}toggleExpanded(e){let t=!e.isExpanded,n=this.expandedIds();this.expandedIds.set(t?[...n,e.id]:n.filter(t=>t!==e.id)),this.nodeToggle.emit({item:e.item,expanded:t})}expandId(e){this.view.expandedSet().has(e)||this.expandedIds.set([...this.expandedIds(),e])}focusNode(e){this.focusedId.set(e),this.host.nativeElement.ownerDocument.getElementById(treeNodeElementId(this.treeId,e))?.focus()}focusAfterRender(e){h(()=>this.focusNode(e),{injector:this.injector})}static ctorParameters=()=>[];static propDecorators={startDirective:[{type:_,args:[N,{isSignal:!0}]}],endDirective:[{type:_,args:[P,{isSignal:!0}]}],nodes:[{type:p,args:[{isSignal:!0,alias:`nodes`,required:!1}]},{type:d,args:[`nodesChange`]}],expandedIds:[{type:p,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:d,args:[`expandedIdsChange`]}],selectedId:[{type:p,args:[{isSignal:!0,alias:`selectedId`,required:!1}]},{type:d,args:[`selectedIdChange`]}],draggable:[{type:p,args:[{isSignal:!0,alias:`draggable`,required:!1}]}],dropInside:[{type:p,args:[{isSignal:!0,alias:`dropInside`,required:!1}]}],creatable:[{type:p,args:[{isSignal:!0,alias:`creatable`,required:!1}]}],editable:[{type:p,args:[{isSignal:!0,alias:`editable`,required:!1}]}],deletable:[{type:p,args:[{isSignal:!0,alias:`deletable`,required:!1}]}],showStartItems:[{type:p,args:[{isSignal:!0,alias:`showStartItems`,required:!1}]}],showEndItems:[{type:p,args:[{isSignal:!0,alias:`showEndItems`,required:!1}]}],showAddRoot:[{type:p,args:[{isSignal:!0,alias:`showAddRoot`,required:!1}]}],disabled:[{type:p,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:p,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],size:[{type:p,args:[{isSignal:!0,alias:`size`,required:!1}]}],maxHeight:[{type:p,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],emptyText:[{type:p,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],addItemLabel:[{type:p,args:[{isSignal:!0,alias:`addItemLabel`,required:!1}]}],addChildLabel:[{type:p,args:[{isSignal:!0,alias:`addChildLabel`,required:!1}]}],renameLabel:[{type:p,args:[{isSignal:!0,alias:`renameLabel`,required:!1}]}],deleteLabel:[{type:p,args:[{isSignal:!0,alias:`deleteLabel`,required:!1}]}],newItemLabel:[{type:p,args:[{isSignal:!0,alias:`newItemLabel`,required:!1}]}],itemFactory:[{type:p,args:[{isSignal:!0,alias:`itemFactory`,required:!1}]}],nodeCreate:[{type:d,args:[`nodeCreate`]}],nodeRename:[{type:d,args:[`nodeRename`]}],nodeDelete:[{type:d,args:[`nodeDelete`]}],nodeMove:[{type:d,args:[`nodeMove`]}],nodeSelect:[{type:d,args:[`nodeSelect`]}],nodeToggle:[{type:d,args:[`nodeToggle`]}]}},I=m([i({selector:`ds-tree`,imports:[M],template:w,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[T]}),u(`design:paramtypes`,[])],I)})))()}var L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_tree_stories(){return(init_tree_stories=e((()=>{le(),y(),x(),init_tree_slots(),init_tree$1(),L=[{id:`workspace`,label:`Workspace`,icon:`layers`,children:[{id:`design`,label:`Design`,icon:`palette`,children:[{id:`tokens`,label:`Tokens`,icon:`sliders`},{id:`components`,label:`Components`,icon:`grid`},{id:`patterns`,label:`Patterns`,icon:`sparkles`,children:[{id:`forms`,label:`Forms`},{id:`navigation`,label:`Navigation`}]}]},{id:`engineering`,label:`Engineering`,icon:`code`,children:[{id:`web`,label:`Web app`,icon:`activity`},{id:`packages`,label:`Packages`,icon:`database`}]}]},{id:`archive`,label:`Archive`,icon:`inbox`,showEndItems:!1,children:[{id:`legacy`,label:`Legacy`,icon:`folder`}]},{id:`system`,label:`System`,icon:`lock`,canAddChild:!1,canEdit:!1,canDelete:!1}],R=[`workspace`,`design`,`patterns`,`engineering`,`archive`],z=`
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
`,V={title:`Tree/Draggable tree`,parameters:{docs:{description:{component:"`ds-tree` from `@design-system/tree` is a configurable hierarchical tree with optional drag-and-drop reordering, inline CRUD editing, node start and end slots, keyboard navigation, and accessibility states.\n\n### When to use\n\n- Use for editable, reorderable, or navigable hierarchies such as workspaces, folders, or categories.\n\n### When not to use\n\n- Use `ds-checkbox-tree` for cascading leaf selection, `ds-tree-select` for a dropdown hierarchy field, and `ds-list` or `ds-nav-list` for flat lists.\n\n### How to use\n\n- Set two-way `nodes`, `expandedIds`, and `selectedId`, plus `draggable`, `dropInside`, `creatable`, `editable`, `deletable`, `showStartItems`, `showEndItems`, `showAddRoot`, `disabled`, `readonly`, `maxHeight`, labels, `emptyText`, and `itemFactory`; project node content with `[dsTreeStart]` and `[dsTreeEnd]` templates, and listen to `nodeCreate`, `nodeRename`, `nodeDelete`, `nodeMove`, `nodeSelect`, and `nodeToggle`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/tree/docs/design-system-components-tree.md"}}},args:{nodes:L,expandedIds:[`workspace`,`design`],selectedId:null,draggable:!0,dropInside:!0,creatable:!1,editable:!1,deletable:!1,showStartItems:!0,showEndItems:!0,showAddRoot:!0,disabled:!1,readonly:!1,maxHeight:``,ariaLabel:`Workspace tree`,emptyText:`No items`,showSlots:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},nodes:{control:`object`},expandedIds:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[I,N,P,b,S,ue]},template:e.showSlots?B:z})},H={},U={args:{creatable:!0,editable:!0,deletable:!0,expandedIds:R,selectedId:`components`}},W={args:{showSlots:!0,expandedIds:R}},G={args:{showSlots:!0,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},K={args:{dropInside:!1,expandedIds:R}},q={args:{selectedId:`patterns`,expandedIds:[`workspace`,`design`]}},J={args:{creatable:!0,editable:!0,deletable:!0,readonly:!0,expandedIds:R}},Y={args:{creatable:!0,editable:!0,deletable:!0,disabled:!0,expandedIds:R}},X={args:{size:`sm`,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},Z={args:{size:`lg`,creatable:!0,editable:!0,deletable:!0,expandedIds:R}},Q={render:e=>({props:{...e,nodes:[]},moduleMetadata:{imports:[I]},template:z})},$=[`Default`,`Crud`,`NodeItems`,`NodeItemsCrud`,`SiblingDropOnly`,`Selection`,`Readonly`,`Disabled`,`Small`,`Large`,`Empty`],H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    creatable: true,
    editable: true,
    deletable: true,
    expandedIds: ALL_EXPANDED,
    selectedId: "components"
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: {
    showSlots: true,
    expandedIds: ALL_EXPANDED
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: {
    showSlots: true,
    creatable: true,
    editable: true,
    deletable: true,
    expandedIds: ALL_EXPANDED
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    dropInside: false,
    expandedIds: ALL_EXPANDED
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    selectedId: "patterns",
    expandedIds: ["workspace", "design"]
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    creatable: true,
    editable: true,
    deletable: true,
    readonly: true,
    expandedIds: ALL_EXPANDED
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    creatable: true,
    editable: true,
    deletable: true,
    disabled: true,
    expandedIds: ALL_EXPANDED
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm",
    creatable: true,
    editable: true,
    deletable: true,
    expandedIds: ALL_EXPANDED
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg",
    creatable: true,
    editable: true,
    deletable: true,
    expandedIds: ALL_EXPANDED
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  render: args => ({
    props: {
      ...args,
      nodes: []
    },
    moduleMetadata: {
      imports: [DsTree]
    },
    template: BASE_TEMPLATE
  })
}`,...Q.parameters?.docs?.source}}}})))()}init_tree_stories();export{U as Crud,H as Default,Y as Disabled,Q as Empty,Z as Large,W as NodeItems,G as NodeItemsCrud,J as Readonly,q as Selection,K as SiblingDropOnly,X as Small,$ as __namedExportsOrder,V as default};