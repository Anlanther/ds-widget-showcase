import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,L as s,Nt as c,O as l,Ot as u,T as d,ct as f,dt as p,g as m,it as h,j as g,k as _,w as v}from"./angular-platform-T79an1Ps.js";import{n as y,t as b}from"./icon-C68eb0fk.js";import{n as x,t as S}from"./icon-button-CsEZ6Tej.js";import{n as C,t as w}from"./overlay.service-BPwoCb22.js";var T;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA=e((()=>{T=`<div class="ds-menu">
    <ds-icon-button
        [icon]="triggerIcon()"
        [label]="triggerLabel()"
        [variant]="triggerVariant()"
        [shape]="triggerShape()"
        [badge]="triggerBadge()"
        [hasPopup]="'menu'"
        [expanded]="open()"
        [controls]="open() ? panelId : undefined"
        (clicked)="toggleFromTrigger()"
    />
</div>

<ng-template #overlayTemplate>
    <div
        class="ds-menu__panel"
        role="menu"
        [id]="panelId"
        [style.--ds-menu-min-width]="minWidth() ?? null"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onPanelKeydown($event)"
    >
        @if (heading()) {
        <div class="ds-menu__heading" role="presentation">{{ heading() }}</div>
        } @for (item of items(); track item.id; let i = $index) { @if
        (item.separatorBefore) {
        <div class="ds-menu__separator" role="separator"></div>
        }
        <button
            #itemButton
            type="button"
            class="ds-menu__item"
            [attr.role]="itemRole()"
            [attr.aria-checked]="
                    isCheckable() ? item.id === selectedId() : null
                "
            [attr.tabindex]="
                    i === activeIndex() && !item.disabled ? 0 : -1
                "
            [disabled]="item.disabled"
            [class.ds-menu__item--danger]="item.danger"
            [class.ds-menu__item--selected]="item.id === selectedId()"
            (click)="selectItem(item)"
            (focus)="onItemFocus(i)"
        >
            @if (item.icon) {
            <ds-icon class="ds-menu__item-icon" [name]="item.icon" size="sm" />
            }
            <span class="ds-menu__item-text">
                <span class="ds-menu__item-label">{{ item.label }}</span>
                @if (item.description) {
                <span class="ds-menu__item-description"
                    >{{ item.description }}</span
                >
                }
            </span>
            @if (item.meta) {
            <span class="ds-menu__item-meta">{{ item.meta }}</span>
            } @if (isCheckable() && item.id === selectedId()) {
            <ds-icon class="ds-menu__item-check" name="check" size="sm" />
            }
        </button>
        }
    </div>
</ng-template>
`})))()}var E;function init_menu(){return(init_menu=e((()=>{E=`:host{font-family:var(--ds-font-family);display:inline-flex}.ds-menu{display:inline-flex}.ds-menu__panel{box-sizing:border-box;min-width:min(var(--ds-menu-min-width,calc(var(--ds-size-base) * 10)), 100vw - var(--ds-space-5) * 2);max-width:min(320px, 100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 20, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-menu__panel{max-height:min(var(--ds-size-base) * 20, 100dvh - var(--ds-space-5) * 2)}}.ds-menu__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);animation:ds-menu-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);transform-origin:100% 0;overflow-y:auto}@keyframes ds-menu-in{0%{opacity:0;transform:translateY(-2px)scale(.98)}to{opacity:1;transform:translateY(0)scale(1)}}@media (prefers-reduced-motion:reduce){.ds-menu__panel{animation:none}}.ds-menu__heading{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;padding:var(--ds-space-2) var(--ds-space-3)}.ds-menu__separator{height:1px;margin:var(--ds-space-1) calc(var(--ds-space-1) * -1);background:var(--ds-color-border);flex:none}.ds-menu__item{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);width:100%;min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-menu__item{min-height:var(--ds-touch-target-min)}}.ds-menu__item{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:none}@media (hover:hover){.ds-menu__item:hover:not(:disabled){background:var(--ds-color-surface-sunken)}.ds-menu__item--danger:hover:not(:disabled){background:var(--ds-color-danger-subtle)}}.ds-menu__item:focus-visible{background:var(--ds-color-surface-sunken);outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-menu__item:disabled{opacity:.5;cursor:not-allowed}.ds-menu__item--danger{color:var(--ds-color-danger)}.ds-menu__item--danger:focus-visible{background:var(--ds-color-danger-subtle)}.ds-menu__item--selected .ds-menu__item-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-menu__item-icon{color:var(--ds-color-text-muted);flex:none}.ds-menu__item-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-menu__item-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-menu__item-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-menu__item-meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;flex:none}.ds-menu__item-check{color:var(--ds-color-primary);flex:none}`})))()}var D,O;function init_menu$1(){return(init_menu$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA(),init_menu(),v(),y(),x(),C(),D=0,O=class DsMenu{host=f(s);overlayService=f(w);trigger=_(S);templateRef=_(`overlayTemplate`);fallbackId=`ds-menu-${++D}`;overlayRef=null;items=d([]);heading=d(void 0);placement=d(`bottom-end`);selectionMode=d(`none`);closeOnSelect=d(!0);size=d(void 0);ariaLabel=d(`Menu`);minWidth=d(void 0);triggerIcon=d(`more-horizontal`);triggerLabel=d(`Open menu`);triggerVariant=d(`ghost`);triggerShape=d(`circle`);triggerBadge=d(void 0);open=i(!1);selectedId=i(null);opened=l();closed=l();itemSelect=l();panelId=`${this.fallbackId}-panel`;activeIndex=p(0);isCheckable=g(()=>this.selectionMode()===`single`);itemRole=g(()=>this.isCheckable()?`menuitemradio`:`menuitem`);constructor(){h(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.showOverlay(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),f(t).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}toggleFromTrigger(){this.open()?this.close(!0):this.openMenu(`selected`)}close(e){this.open()&&(this.open.set(!1),this.closed.emit(),this.overlayRef?.close(`programmatic`),e&&this.trigger()?.focus())}selectItem(e){e.disabled||(this.isCheckable()&&this.selectedId.set(e.id),this.itemSelect.emit(e),this.closeOnSelect()&&this.close(!0))}onItemFocus(e){this.activeIndex.set(e)}onPanelKeydown(e){switch(e.key){case`Escape`:e.preventDefault(),e.stopPropagation(),this.close(!0);return;case`Tab`:this.close(!1);return;case`ArrowDown`:e.preventDefault(),this.moveFocus(1);return;case`ArrowUp`:e.preventDefault(),this.moveFocus(-1);return;case`Home`:e.preventDefault(),this.focusBoundary(`first`);return;case`End`:e.preventDefault(),this.focusBoundary(`last`);return;default:return}}openMenu(e){let t=this.items(),n=this.enabledIndexes(),r;if(n.length===0)r=0;else{let i=e===`selected`?t.findIndex(e=>!e.disabled&&e.id===this.selectedId()):-1;r=i>=0?i:e===`last`?n[n.length-1]:n[0]}this.activeIndex.set(r),this.open.set(!0),this.opened.emit()}showOverlay(e){let t=null;t=this.overlayService.openTemplate({template:e,anchor:this.host.nativeElement,placement:this.placement(),modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!1,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===t&&(this.overlayRef=null,this.open()&&(this.open.set(!1),this.closed.emit()))}}),this.overlayRef=t,setTimeout(()=>{this.open()&&this.focusItem(this.activeIndex())},0)}itemButtons(){let e=this.overlayRef?.element;return e?Array.from(e.querySelectorAll(`.ds-menu__item`)):[]}enabledIndexes(){return this.items().map((e,t)=>e.disabled?-1:t).filter(e=>e>=0)}moveFocus(e){let t=this.enabledIndexes();if(t.length===0)return;let n=t.indexOf(this.activeIndex()),r=((n>=0?n:0)+e+t.length)%t.length;this.focusItem(t[r])}focusBoundary(e){let t=this.enabledIndexes();t.length!==0&&this.focusItem(e===`first`?t[0]:t[t.length-1])}focusItem(e){let t=this.itemButtons()[e];t&&!t.disabled&&(this.activeIndex.set(e),t.focus())}static ctorParameters=()=>[];static propDecorators={trigger:[{type:m,args:[S,{isSignal:!0}]}],templateRef:[{type:m,args:[`overlayTemplate`,{isSignal:!0}]}],items:[{type:r,args:[{isSignal:!0,alias:`items`,required:!1}]}],heading:[{type:r,args:[{isSignal:!0,alias:`heading`,required:!1}]}],placement:[{type:r,args:[{isSignal:!0,alias:`placement`,required:!1}]}],selectionMode:[{type:r,args:[{isSignal:!0,alias:`selectionMode`,required:!1}]}],closeOnSelect:[{type:r,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],minWidth:[{type:r,args:[{isSignal:!0,alias:`minWidth`,required:!1}]}],triggerIcon:[{type:r,args:[{isSignal:!0,alias:`triggerIcon`,required:!1}]}],triggerLabel:[{type:r,args:[{isSignal:!0,alias:`triggerLabel`,required:!1}]}],triggerVariant:[{type:r,args:[{isSignal:!0,alias:`triggerVariant`,required:!1}]}],triggerShape:[{type:r,args:[{isSignal:!0,alias:`triggerShape`,required:!1}]}],triggerBadge:[{type:r,args:[{isSignal:!0,alias:`triggerBadge`,required:!1}]}],open:[{type:r,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:o,args:[`openChange`]}],selectedId:[{type:r,args:[{isSignal:!0,alias:`selectedId`,required:!1}]},{type:o,args:[`selectedIdChange`]}],opened:[{type:o,args:[`opened`]}],closed:[{type:o,args:[`closed`]}],itemSelect:[{type:o,args:[`itemSelect`]}]}},O=u([a({selector:`ds-menu`,imports:[S,b],template:T,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[E]}),n(`design:paramtypes`,[])],O)})))()}var k,A,j,M,N,P;function init_menu_stories(){return(init_menu_stories=e((()=>{init_menu$1(),k={title:`Overlays/Menu`,component:O,args:{heading:`Workspace actions`,ariaLabel:`Workspace actions`,triggerLabel:`Open workspace menu`,triggerIcon:`more-horizontal`,triggerVariant:`ghost`,triggerShape:`circle`,placement:`bottom-end`,selectionMode:`none`,closeOnSelect:!0,size:`md`,open:!1,selectedId:null,items:[{id:`rename`,label:`Rename workspace`,description:`Change the display name`,icon:`edit`},{id:`duplicate`,label:`Duplicate`,icon:`layers`},{id:`export`,label:`Export data`,icon:`download`,meta:`CSV`},{id:`delete`,label:`Delete workspace`,icon:`trash`,danger:!0,separatorBefore:!0}]},argTypes:{placement:{control:`select`,options:[`bottom-start`,`bottom-end`,`top-start`,`top-end`]},selectionMode:{control:`select`,options:[`none`,`single`]},triggerVariant:{control:`select`,options:[`primary`,`secondary`,`outline`,`ghost`,`danger`]},triggerShape:{control:`select`,options:[`circle`,`square`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},items:{control:`object`}}},A={},j={args:{open:!0}},M={args:{open:!0,heading:`Component size`,selectionMode:`single`,selectedId:`md`,items:[{id:`sm`,label:`Small`,description:`16px control height`},{id:`md`,label:`Normal`,description:`24px control height`},{id:`lg`,label:`Large`,description:`32px control height`}]}},N={args:{open:!0,placement:`top-start`}},P=[`Default`,`Open`,`SingleSelection`,`TopStart`]})))()}init_menu_stories();export{A as Default,j as Open,M as SingleSelection,N as TopStart,P as __namedExportsOrder,k as default};