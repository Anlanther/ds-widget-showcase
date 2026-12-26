import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,L as s,N as c,Nt as l,O as u,Ot as d,T as f,Y as p,at as m,ct as h,dt as g,j as _,nt as v,w as y}from"./angular-platform-T79an1Ps.js";import{n as b,t as x}from"./icon-C68eb0fk.js";import{n as S,t as C}from"./forms-P5mKboFY.js";import{n as w,t as T}from"./checkbox-tree-summary-B_aYitEh.js";import{n as E,t as D}from"./input-FjFYNpLF.js";var O;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA=e((()=>{O=`<div
    class="ds-checkbox-tree"
    [class.ds-checkbox-tree--invalid]="isInvalid()"
    [class.ds-checkbox-tree--disabled]="isDisabled()"
    (focusout)="onFocusOut($event)"
>
    @if (label()) {
        <span class="ds-checkbox-tree__label" [id]="labelId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-checkbox-tree__required" aria-hidden="true"
                    >*</span
                >
            }
        </span>
    }

    @if (showFilter()) {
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

    <div
        class="ds-checkbox-tree__panel"
        [style.max-height]="maxHeight() ?? null"
    >
        @if (visibleNodes().length === 0) {
            <div class="ds-checkbox-tree__empty">{{ emptyMessage() }}</div>
        } @else {
            <ul
                class="ds-checkbox-tree__tree"
                role="tree"
                aria-multiselectable="true"
                [attr.aria-label]="
                    label() ? null : (ariaLabel() ?? 'Options')
                "
                [attr.aria-labelledby]="label() ? labelId() : null"
                [attr.aria-describedby]="describedBy()"
                [attr.aria-invalid]="isInvalid() ? 'true' : null"
                [attr.aria-disabled]="isDisabled() ? 'true' : null"
            >
                @for (node of visibleNodes(); track node.id) {
                    <li
                        class="ds-checkbox-tree__item"
                        role="treeitem"
                        [id]="nodeElementId(node.id)"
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
                            isDisabled() || node.isDisabled ? 'true' : null
                        "
                        [attr.tabindex]="tabIndex(node)"
                        [style.--ds-tree-level]="node.level"
                        (focus)="onRowFocus($event, node.id)"
                        (keydown)="onNodeKeydown($event, node)"
                    >
                        <div class="ds-checkbox-tree__row">
                            @if (node.isLeaf) {
                                <span
                                    class="ds-checkbox-tree__spacer"
                                    aria-hidden="true"
                                ></span>
                            } @else {
                                <span
                                    class="ds-checkbox-tree__toggle"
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
                            }

                            <span
                                class="ds-checkbox-tree__select"
                                [class.ds-checkbox-tree__select--disabled]="
                                    isDisabled() || node.isDisabled
                                "
                                (click)="onToggleSelected($event, node)"
                            >
                                <span
                                    class="ds-checkbox-tree__checkbox"
                                    [class.ds-checkbox-tree__checkbox--checked]="
                                        node.isChecked
                                    "
                                    [class.ds-checkbox-tree__checkbox--indeterminate]="
                                        node.isIndeterminate
                                    "
                                    aria-hidden="true"
                                >
                                    @if (node.isIndeterminate) {
                                        <span
                                            class="ds-checkbox-tree__dash"
                                        ></span>
                                    } @else if (node.isChecked) {
                                        <ds-icon name="check" size="sm" />
                                    }
                                </span>
                                <span class="ds-checkbox-tree__name">{{
                                    node.name
                                }}</span>
                                @if (showCounts() && !node.isLeaf) {
                                    <span class="ds-checkbox-tree__count"
                                        >({{ node.selectedCount }}/{{
                                            node.totalCount
                                        }})</span
                                    >
                                }
                            </span>
                        </div>
                    </li>
                }
            </ul>
        }
    </div>

    @if (error()) {
        <p
            class="ds-checkbox-tree__message ds-checkbox-tree__message--error"
            [id]="errorId()"
        >
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-checkbox-tree__message" [id]="hintId()">{{ hint() }}</p>
    }

    @if (showSummary()) {
        <ds-checkbox-tree-summary
            class="ds-checkbox-tree__summary"
            [selection]="selection()"
            [size]="size()"
        />
    }
</div>
`})))()}var k;function init_checkbox_tree(){return(init_checkbox_tree=e((()=>{k=`:host{font-family:var(--ds-font-family);display:block}.ds-checkbox-tree{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-checkbox-tree__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-checkbox-tree__required{color:var(--ds-color-danger)}.ds-checkbox-tree__panel{box-sizing:border-box;min-width:0;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__panel{transition:none}}.ds-checkbox-tree--invalid .ds-checkbox-tree__panel{border-color:var(--ds-color-danger)}.ds-checkbox-tree--disabled .ds-checkbox-tree__label{opacity:.55}.ds-checkbox-tree--disabled .ds-checkbox-tree__panel{background:var(--ds-color-surface-sunken);opacity:.65}.ds-checkbox-tree__tree{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.ds-checkbox-tree__item{border-radius:var(--ds-radius-sm);outline:none;min-width:0}.ds-checkbox-tree__item:focus-visible>.ds-checkbox-tree__row{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-checkbox-tree__row{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-checkbox-tree__row{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__row{padding-block:var(--ds-control-padding-y);border-radius:var(--ds-radius-sm);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);padding-inline-start:calc(var(--ds-space-2) + var(--ds-space-5) * var(--ds-tree-level,0));padding-inline-end:var(--ds-space-2)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__row{transition:none}}@media (hover:hover){.ds-checkbox-tree__row:hover{background:var(--ds-color-surface-sunken)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{width:var(--ds-control-height);height:var(--ds-control-height);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__toggle,.ds-checkbox-tree__spacer{flex:none}.ds-checkbox-tree__toggle{border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__toggle{transition:none}}@media (hover:hover){.ds-checkbox-tree__toggle:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-checkbox-tree--disabled .ds-checkbox-tree__toggle{cursor:not-allowed;opacity:.55}.ds-checkbox-tree__select{align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);flex:1;display:inline-flex}@media (pointer:coarse){.ds-checkbox-tree__select{min-height:var(--ds-touch-target-min)}}.ds-checkbox-tree__select{color:inherit;font-size:var(--ds-font-size-md);cursor:pointer}.ds-checkbox-tree__select--disabled{opacity:.55;cursor:not-allowed}.ds-checkbox-tree__checkbox{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface);color:var(--ds-color-on-primary);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-checkbox-tree__checkbox{transition:none}}.ds-checkbox-tree__checkbox--checked,.ds-checkbox-tree__checkbox--indeterminate{border-color:var(--ds-color-primary);background:var(--ds-color-primary)}.ds-checkbox-tree__dash{width:55%;height:max(2px, var(--ds-icon-size-sm) * .18);border-radius:var(--ds-radius-full);background:currentColor}.ds-checkbox-tree__name{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-checkbox-tree__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-tight);white-space:nowrap;font-variant-numeric:tabular-nums;margin-inline-start:auto}.ds-checkbox-tree__empty{padding:var(--ds-space-4);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-align:center}.ds-checkbox-tree__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-checkbox-tree__message--error{color:var(--ds-color-danger)}`})))()}function buildCheckboxTreeModel(e,t){let n=[],r=new Map,i=new Map,buildNode=(e,a,o,s,c,l)=>{let u=l||!!e.disabled,d=s??e.id,f=c??e.name,p=(e.children??[]).map(t=>buildNode(t,a+1,e.id,d,f,u)),m=p.length===0,h=[],g,_;m?(u||(h=[e.id],r.has(e.id)||(r.set(e.id,{id:e.id,name:e.name,rootId:d,rootName:f}),n.push(e.id))),_=h.length,g=_>0&&t.has(e.id)?1:0):(h=p.flatMap(e=>e.leafIds),_=p.reduce((e,t)=>e+t.totalCount,0),g=p.reduce((e,t)=>e+t.selectedCount,0));let v=u||_===0,y=!v&&_>0&&g===_,b=!v&&g>0&&g<_,x={id:e.id,name:e.name,level:a,rootId:d,rootName:f,parentId:o,isLeaf:m,isDisabled:v,isChecked:y,isIndeterminate:b,selectedCount:g,totalCount:_,leafIds:h,children:p};return i.set(e.id,x),x};return{roots:e.map(e=>buildNode(e,0,null,null,null,!1)),leafIds:n,leafById:r,nodeById:i}}function createCheckboxTreeSelection(e,t){let n=new Set(t),r=[],i=[],a={};for(let t of e.leafIds){if(!n.has(t))continue;let o=e.leafById.get(t);if(!o)continue;r.push(t),i.push(o);let s=a[o.rootId];s||(s=[],a[o.rootId]=s),s.push(o)}return{selectedIds:r,selectedItems:i,selection:a}}function toggleCheckboxTreeNode(e,t,n){let r=e.nodeById.get(n);if(!r||r.isDisabled||r.leafIds.length===0)return t;let i=createCheckboxTreeSelection(e,t).selectedIds,a=new Set(i),o=r.leafIds.every(e=>a.has(e));for(let e of r.leafIds)o?a.delete(e):a.add(e);return e.leafIds.filter(e=>a.has(e))}function filterCheckboxTree(e,t){if(!t)return e;let n=[];for(let r of e){if(r.name.toLowerCase().includes(t)){n.push(r);continue}let e=filterCheckboxTree(r.children,t);e.length>0&&n.push({...r,children:e})}return n}function buildVisibleCheckboxTree(e,t,n,r){let i=[],appendLevel=e=>{let a=e.length;e.forEach((e,o)=>{let s=e.children.length>0,c=s&&(n?!r.has(e.id):t.has(e.id));i.push({id:e.id,name:e.name,level:e.level,rootId:e.rootId,rootName:e.rootName,parentId:e.parentId,position:o+1,setSize:a,isLeaf:e.isLeaf,isDisabled:e.isDisabled,isExpanded:c,isChecked:e.isChecked,isIndeterminate:e.isIndeterminate,selectedCount:e.selectedCount,totalCount:e.totalCount}),c&&s&&appendLevel(e.children)})};return appendLevel(e),i}function init_checkbox_tree_utils(){return(init_checkbox_tree_utils=e((()=>{})))()}var A,j;function init_checkbox_tree$1(){return(init_checkbox_tree$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUuaHRtbA(),init_checkbox_tree(),y(),S(),b(),E(),w(),init_checkbox_tree_utils(),A=0,j=class DsCheckboxTree{host=h(s);destroyRef=h(t);injector=h(v);instanceId=++A;fallbackId=`ds-checkbox-tree-${this.instanceId}`;formDisabled=g(!1);focusedId=g(null);typeaheadBuffer=``;typeaheadTimer=null;onChange=()=>void 0;onTouched=()=>void 0;nodes=f([]);value=i([]);expandedIds=i([]);query=i(``);showFilter=f(!0);showSummary=f(!0);showCounts=f(!0);label=f(void 0);hint=f(void 0);error=f(void 0);filterLabel=f(`Filter`);filterPlaceholder=f(`Search nodes`);emptyText=f(`No options`);noResultsText=f(`No matches`);maxHeight=f(`30vh`);size=f(void 0);disabled=f(!1);readonly=f(!1);required=f(!1);invalid=f(!1);id=f(void 0);ariaLabel=f(void 0);changed=u();focused=u();blurred=u();model=_(()=>buildCheckboxTreeModel(this.nodes(),new Set(this.value())));normalizedQuery=_(()=>this.query().trim().toLowerCase());expandedSet=_(()=>new Set(this.expandedIds()));collapsedDuringFilter=c({source:this.query,computation:()=>new Set,debugName:`dsCheckboxTree.collapsedDuringFilter`});selectionState=_(()=>createCheckboxTreeSelection(this.model(),this.value()));isDisabled=_(()=>this.disabled()||this.formDisabled());isInvalid=_(()=>!!this.error()||this.invalid());treeId=_(()=>this.id()??this.fallbackId);labelId=_(()=>`${this.treeId()}-label`);hintId=_(()=>`${this.treeId()}-hint`);errorId=_(()=>`${this.treeId()}-error`);isFiltering=_(()=>this.normalizedQuery().length>0);describedBy=_(()=>this.error()?this.errorId():this.hint()?this.hintId():null);visibleNodes=_(()=>{let e=this.normalizedQuery();return buildVisibleCheckboxTree(filterCheckboxTree(this.model().roots,e),this.expandedSet(),e.length>0,this.collapsedDuringFilter())});activeNodeId=_(()=>{let e=this.visibleNodes(),t=this.focusedId();return t&&e.some(e=>e.id===t)?t:e[0]?.id??null});emptyMessage=_(()=>this.nodes().length===0||!this.isFiltering()?this.emptyText():this.noResultsText());selection=_(()=>this.selectionState().selection);constructor(){this.destroyRef.onDestroy(()=>this.clearTypeaheadTimer())}writeValue(e){Array.isArray(e)?this.value.set(e.filter(e=>typeof e==`string`)):this.value.set([])}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}nodeElementId(e){return`${this.treeId()}-node-${encodeURIComponent(e)}`}tabIndex(e){return!this.isDisabled()&&this.activeNodeId()===e.id?0:-1}isNodeDisabled(e){return this.isDisabled()||this.readonly()||e.isDisabled}onQueryChange(e){this.query.set(e)}onRowFocus(e,t){this.focusedId.set(t),this.focused.emit(e)}onFocusOut(e){let t=e.relatedTarget;t&&this.host.nativeElement.contains(t)||(this.onTouched(),this.blurred.emit(e))}onToggleExpanded(e,t){e.stopPropagation(),this.isDisabled()||t.isLeaf||(this.focusNode(t),this.setExpanded(t.id,!t.isExpanded))}onToggleSelected(e,t){e.stopPropagation(),this.isDisabled()||(this.focusNode(t),this.toggleNode(t))}onNodeKeydown(e,t){if(this.isDisabled())return;let n=this.visibleNodes(),r=n.findIndex(e=>e.id===t.id);switch(e.key){case`ArrowDown`:e.preventDefault(),r>=0&&r<n.length-1&&this.focusNode(n[r+1]);return;case`ArrowUp`:e.preventDefault(),r>0&&this.focusNode(n[r-1]);return;case`Home`:e.preventDefault(),n.length>0&&this.focusNode(n[0]);return;case`End`:e.preventDefault(),n.length>0&&this.focusNode(n[n.length-1]);return;case`ArrowRight`:if(e.preventDefault(),t.isLeaf)return;if(t.isExpanded){let e=n[r+1];e&&e.parentId===t.id&&this.focusNode(e)}else{this.setExpanded(t.id,!0);let e=this.visibleNodes(),n=e.findIndex(e=>e.id===t.id),r=n>=0?e[n+1]:void 0;r&&p(()=>this.focusNode(r),{injector:this.injector})}return;case`ArrowLeft`:if(e.preventDefault(),!t.isLeaf&&t.isExpanded)this.setExpanded(t.id,!1);else if(t.parentId){let e=n.find(e=>e.id===t.parentId);e&&this.focusNode(e)}return;case` `:e.preventDefault(),this.toggleNode(t);return;case`Enter`:e.preventDefault(),t.isLeaf?this.toggleNode(t):this.setExpanded(t.id,!t.isExpanded);return;default:e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.typeahead(e.key,n,r)}}setExpanded(e,t){if(this.isFiltering()){let n=new Set(this.collapsedDuringFilter());t?n.delete(e):n.add(e),this.collapsedDuringFilter.set(n);return}let n=this.expandedIds();t!==n.includes(e)&&this.expandedIds.set(t?[...n,e]:n.filter(t=>t!==e))}toggleNode(e){if(this.isNodeDisabled(e))return;let t=this.model(),n=this.selectionState().selectedIds,r=toggleCheckboxTreeNode(t,n,e.id);if(r===n)return;let i=createCheckboxTreeSelection(t,r);this.value.set(i.selectedIds),this.onChange(i.selectedIds),this.onTouched(),this.changed.emit({selectedIds:i.selectedIds,selectedItems:i.selectedItems,selection:i.selection})}focusNode(e){this.focusedId.set(e.id),this.host.nativeElement.ownerDocument.getElementById(this.nodeElementId(e.id))?.focus()}typeahead(e,t,n){if(this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500),t.length===0)return;let r=n>=0?n+1:0,i=[...t.slice(r),...t.slice(0,r)].find(e=>e.name.toLowerCase().startsWith(this.typeaheadBuffer));i&&this.focusNode(i)}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}static ctorParameters=()=>[];static propDecorators={nodes:[{type:r,args:[{isSignal:!0,alias:`nodes`,required:!1}]}],value:[{type:r,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:o,args:[`valueChange`]}],expandedIds:[{type:r,args:[{isSignal:!0,alias:`expandedIds`,required:!1}]},{type:o,args:[`expandedIdsChange`]}],query:[{type:r,args:[{isSignal:!0,alias:`query`,required:!1}]},{type:o,args:[`queryChange`]}],showFilter:[{type:r,args:[{isSignal:!0,alias:`showFilter`,required:!1}]}],showSummary:[{type:r,args:[{isSignal:!0,alias:`showSummary`,required:!1}]}],showCounts:[{type:r,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],label:[{type:r,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:r,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:r,args:[{isSignal:!0,alias:`error`,required:!1}]}],filterLabel:[{type:r,args:[{isSignal:!0,alias:`filterLabel`,required:!1}]}],filterPlaceholder:[{type:r,args:[{isSignal:!0,alias:`filterPlaceholder`,required:!1}]}],emptyText:[{type:r,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],noResultsText:[{type:r,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],maxHeight:[{type:r,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:r,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:r,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:r,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],id:[{type:r,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],changed:[{type:o,args:[`changed`]}],focused:[{type:o,args:[`focused`]}],blurred:[{type:o,args:[`blurred`]}]}},j=d([a({selector:`ds-checkbox-tree`,imports:[x,D,T],providers:[{provide:C,useExisting:m(()=>j),multi:!0}],template:O,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[k]}),n(`design:paramtypes`,[])],j)})))()}var M,N,P,F,I,L,R,z,B,V,H,U,W,G;function init_checkbox_tree_stories(){return(init_checkbox_tree_stories=e((()=>{init_checkbox_tree$1(),M={title:`Forms/Checkbox tree`,args:{nodes:[{id:`electronics`,name:`Electronics`,children:[{id:`phones`,name:`Phones`,children:[{id:`android`,name:`Android`,children:[{id:`samsung`,name:`Samsung`,children:[{id:`galaxy-s23`,name:`Galaxy S23`},{id:`galaxy-s24`,name:`Galaxy S24`}]},{id:`google`,name:`Google`,children:[{id:`pixel-8`,name:`Pixel 8`},{id:`pixel-9`,name:`Pixel 9`}]}]},{id:`ios`,name:`iOS`,children:[{id:`iphone`,name:`iPhone`,children:[{id:`iphone-15`,name:`iPhone 15`},{id:`iphone-16`,name:`iPhone 16`}]}]}]},{id:`laptops`,name:`Laptops`,children:[{id:`macbook-air`,name:`MacBook Air`},{id:`macbook-pro`,name:`MacBook Pro`},{id:`thinkpad`,name:`ThinkPad X1`,disabled:!0}]}]},{id:`furniture`,name:`Furniture`,children:[{id:`chairs`,name:`Chairs`,children:[{id:`office-chair`,name:`Office`},{id:`lounge-chair`,name:`Living Room`}]}]}],value:[],expandedIds:[`electronics`,`phones`],query:``,showFilter:!0,showSummary:!0,showCounts:!0,label:`Categories`,hint:``,error:``,filterLabel:`Filter`,filterPlaceholder:`Search nodes`,emptyText:`No categories`,noResultsText:`No categories match your search`,maxHeight:`30vh`,disabled:!1,readonly:!1,required:!1,invalid:!1,size:`md`,ariaLabel:``},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},nodes:{control:`object`},value:{control:`object`},expandedIds:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[j]},template:`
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
        `})},N={},P={args:{expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`,`furniture`,`chairs`]}},F={args:{value:[`galaxy-s23`,`pixel-8`,`iphone-15`,`macbook-air`],expandedIds:[`electronics`,`phones`,`android`,`samsung`,`google`,`ios`,`iphone`,`laptops`]}},I={args:{value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},L={args:{query:`pixel`,value:[`pixel-8`]}},R={args:{query:`toaster`}},z={args:{size:`sm`,expandedIds:[`electronics`,`phones`]}},B={args:{size:`lg`,expandedIds:[`electronics`,`phones`],value:[`galaxy-s23`]}},V={args:{disabled:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},H={args:{readonly:!0,value:[`galaxy-s23`],expandedIds:[`electronics`,`phones`,`android`,`samsung`]}},U={args:{required:!0,error:`Select at least one category.`,expandedIds:[`electronics`]}},W={args:{nodes:[],value:[],expandedIds:[]}},G=[`Default`,`Expanded`,`WithSelection`,`Indeterminate`,`Filtered`,`NoResults`,`Small`,`Large`,`Disabled`,`Readonly`,`WithError`,`Empty`]})))()}init_checkbox_tree_stories();export{N as Default,V as Disabled,W as Empty,P as Expanded,L as Filtered,I as Indeterminate,B as Large,R as NoResults,H as Readonly,z as Small,U as WithError,F as WithSelection,G as __namedExportsOrder,M as default};