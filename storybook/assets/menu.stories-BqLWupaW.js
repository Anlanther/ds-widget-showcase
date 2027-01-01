import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,D as n,F as r,Ft as i,G as a,I as o,In as s,K as c,L as l,M as u,N as d,Nn as f,Q as p,Rt as m,X as h,jn as g,jt as _,q as v,wt as y,x as b,z as x}from"./angular-platform-DAXuvqrY.js";import{n as S,t as C}from"./icon-Ee1NsuwR.js";import{n as w,t as T}from"./icon-button-DVknEHWm.js";import{n as E,t as D}from"./avatar-Clj0IYnr.js";import{n as O,t as k}from"./switch-indicator-mD3l_quf.js";import{n as A,t as j}from"./overlay.service-BILAcMQu.js";var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA=e((()=>{M=`<div class="ds-menu">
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
        } @if (header()) {
        <div class="ds-menu__header" role="presentation">
            <ng-content select="[dsMenuHeader]" />
        </div>
        } @for (item of items(); track item.id; let i = $index) { @if
        (item.separatorBefore) {
        <div class="ds-menu__separator" role="separator"></div>
        }
        <button
            #itemButton
            type="button"
            class="ds-menu__item"
            [attr.role]="itemRole(item)"
            [attr.aria-checked]="itemChecked(item)"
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
            } @if (itemHasSwitch(item)) {
            <ds-switch-indicator
                class="ds-menu__item-switch"
                [checked]="item.checked ?? false"
            />
            } @else if (isCheckable() && item.id === selectedId()) {
            <ds-icon class="ds-menu__item-check" name="check" size="sm" />
            }
        </button>
        }
    </div>
</ng-template>
`})))()}var N;function init_menu(){return(init_menu=e((()=>{N=`:host{font-family:var(--ds-font-family);display:inline-flex}.ds-menu{display:inline-flex}.ds-menu__panel{box-sizing:border-box;min-width:min(var(--ds-menu-min-width,calc(var(--ds-size-base) * 10)), 100vw - var(--ds-space-5) * 2);max-width:min(320px, 100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 20, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-menu__panel{max-height:min(var(--ds-size-base) * 20, 100dvh - var(--ds-space-5) * 2)}}.ds-menu__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);animation:ds-menu-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);transform-origin:100% 0;overflow-y:auto}@keyframes ds-menu-in{0%{opacity:0;transform:translateY(-2px)scale(.98)}to{opacity:1;transform:translateY(0)scale(1)}}@media (prefers-reduced-motion:reduce){.ds-menu__panel{animation:none}}.ds-menu__heading{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;padding:var(--ds-space-2) var(--ds-space-3);flex:none}.ds-menu__header{gap:var(--ds-space-2);min-width:0;padding:var(--ds-space-2) var(--ds-space-3) var(--ds-space-3);flex-direction:column;flex:none;display:flex}.ds-menu__separator{height:1px;margin:var(--ds-space-1) calc(var(--ds-space-1) * -1);background:var(--ds-color-border);flex:none}.ds-menu__item{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);width:100%;min-height:var(--ds-control-height);flex:none;display:flex}@media (pointer:coarse){.ds-menu__item{min-height:var(--ds-touch-target-min)}}.ds-menu__item{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:none}@media (hover:hover){.ds-menu__item:hover:not(:disabled){background:var(--ds-color-surface-sunken)}.ds-menu__item--danger:hover:not(:disabled){background:var(--ds-color-danger-subtle)}}.ds-menu__item:focus-visible{background:var(--ds-color-surface-sunken);outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-menu__item:disabled{opacity:.5;cursor:not-allowed}.ds-menu__item--danger{color:var(--ds-color-danger)}.ds-menu__item--danger:focus-visible{background:var(--ds-color-danger-subtle)}.ds-menu__item--selected .ds-menu__item-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-menu__item-icon{color:var(--ds-color-text-muted);flex:none}.ds-menu__item-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-menu__item-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-menu__item-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-menu__item-meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;flex:none}.ds-menu__item-check{color:var(--ds-color-primary);flex:none}.ds-menu__item-switch{flex:none}`})))()}var P,F,I;function init_menu$1(){return(init_menu$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9tZW51L21lbnUuaHRtbA(),init_menu(),u(),S(),w(),O(),A(),P=class DsMenuHeader{},P=g([c({selector:`[dsMenuHeader]`})],P),F=0,I=class DsMenu{host=i(v);overlayService=i(j);trigger=l(T);templateRef=l(`overlayTemplate`);fallbackId=`ds-menu-${++F}`;overlayRef=null;items=d([]);heading=d(void 0);placement=d(`bottom-end`);selectionMode=d(`none`);closeOnSelect=d(!0);size=d(void 0);ariaLabel=d(`Menu`);minWidth=d(void 0);triggerIcon=d(`more-horizontal`);triggerLabel=d(`Open menu`);triggerVariant=d(`ghost`);triggerShape=d(`circle`);triggerBadge=d(void 0);open=r(!1);selectedId=r(null);opened=o();closed=o();itemSelect=o();panelId=`${this.fallbackId}-panel`;activeIndex=m(0);header=n(P);isCheckable=x(()=>this.selectionMode()===`single`);constructor(){_(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.showOverlay(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),i(y).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}toggleFromTrigger(){this.open()?this.close(!0):this.openMenu(`selected`)}close(e){this.open()&&(this.open.set(!1),this.closed.emit(),this.overlayRef?.close(`programmatic`),e&&this.trigger()?.focus())}selectItem(e){e.disabled||(this.isCheckable()&&this.selectedId.set(e.id),this.itemSelect.emit(e),(e.closeOnSelect??this.closeOnSelect())&&this.close(!0))}itemRole(e){return this.isCheckable()?`menuitemradio`:e.checked===void 0?`menuitem`:`menuitemcheckbox`}itemChecked(e){return this.isCheckable()?e.id===this.selectedId():e.checked??null}itemHasSwitch(e){return!this.isCheckable()&&e.checked!==void 0}onItemFocus(e){this.activeIndex.set(e)}onPanelKeydown(e){switch(e.key){case`Escape`:e.preventDefault(),e.stopPropagation(),this.close(!0);return;case`Tab`:this.close(!1);return;case`ArrowDown`:e.preventDefault(),this.moveFocus(1);return;case`ArrowUp`:e.preventDefault(),this.moveFocus(-1);return;case`Home`:e.preventDefault(),this.focusBoundary(`first`);return;case`End`:e.preventDefault(),this.focusBoundary(`last`);return;default:return}}openMenu(e){let t=this.items(),n=this.enabledIndexes(),r;if(n.length===0)r=0;else{let i=e===`selected`?t.findIndex(e=>!e.disabled&&e.id===this.selectedId()):-1;r=i>=0?i:e===`last`?n[n.length-1]:n[0]}this.activeIndex.set(r),this.open.set(!0),this.opened.emit()}showOverlay(e){let t=null;t=this.overlayService.openTemplate({template:e,anchor:this.host.nativeElement,placement:this.placement(),modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!1,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===t&&(this.overlayRef=null,this.open()&&(this.open.set(!1),this.closed.emit()))}}),this.overlayRef=t,setTimeout(()=>{this.open()&&this.focusItem(this.activeIndex())},0)}itemButtons(){let e=this.overlayRef?.element;return e?Array.from(e.querySelectorAll(`.ds-menu__item`)):[]}enabledIndexes(){return this.items().map((e,t)=>e.disabled?-1:t).filter(e=>e>=0)}moveFocus(e){let t=this.enabledIndexes();if(t.length===0)return;let n=t.indexOf(this.activeIndex()),r=((n>=0?n:0)+e+t.length)%t.length;this.focusItem(t[r])}focusBoundary(e){let t=this.enabledIndexes();t.length!==0&&this.focusItem(e===`first`?t[0]:t[t.length-1])}focusItem(e){let t=this.itemButtons()[e];t&&!t.disabled&&(this.activeIndex.set(e),t.focus())}static ctorParameters=()=>[];static propDecorators={trigger:[{type:t,args:[T,{isSignal:!0}]}],templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],items:[{type:h,args:[{isSignal:!0,alias:`items`,required:!1}]}],heading:[{type:h,args:[{isSignal:!0,alias:`heading`,required:!1}]}],placement:[{type:h,args:[{isSignal:!0,alias:`placement`,required:!1}]}],selectionMode:[{type:h,args:[{isSignal:!0,alias:`selectionMode`,required:!1}]}],closeOnSelect:[{type:h,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],size:[{type:h,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:h,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],minWidth:[{type:h,args:[{isSignal:!0,alias:`minWidth`,required:!1}]}],triggerIcon:[{type:h,args:[{isSignal:!0,alias:`triggerIcon`,required:!1}]}],triggerLabel:[{type:h,args:[{isSignal:!0,alias:`triggerLabel`,required:!1}]}],triggerVariant:[{type:h,args:[{isSignal:!0,alias:`triggerVariant`,required:!1}]}],triggerShape:[{type:h,args:[{isSignal:!0,alias:`triggerShape`,required:!1}]}],triggerBadge:[{type:h,args:[{isSignal:!0,alias:`triggerBadge`,required:!1}]}],open:[{type:h,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:p,args:[`openChange`]}],selectedId:[{type:h,args:[{isSignal:!0,alias:`selectedId`,required:!1}]},{type:p,args:[`selectedIdChange`]}],opened:[{type:p,args:[`opened`]}],closed:[{type:p,args:[`closed`]}],itemSelect:[{type:p,args:[`itemSelect`]}],header:[{type:b,args:[P,{isSignal:!0}]}]}},I=g([a({selector:`ds-menu`,imports:[T,C,k],template:M,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[N]}),f(`design:paramtypes`,[])],I)})))()}var L,R,z,B,V,H,U,W;function init_menu_stories(){return(init_menu_stories=e((()=>{E(),init_menu$1(),L={title:`Overlays/Menu`,parameters:{docs:{description:{component:"`ds-menu` from `@design-system/overlays` renders an icon-button trigger and a portaled menu panel with heading, header slot, separators, checkable or radio items, and keyboard navigation.\n\n### When to use\n\n- Use for a compact list of commands or single-choice options triggered from a button.\n\n### When not to use\n\n- Use `ds-select` or `ds-autocomplete` for form field selection, `ds-popover` for rich interactive content, and `ds-nav-list` for persistent navigation.\n\n### How to use\n\n- Set `items`, `heading`, `placement`, `selectionMode`, `closeOnSelect`, `ariaLabel`, `minWidth`, trigger inputs (`triggerIcon`, `triggerLabel`, `triggerVariant`, `triggerShape`, `triggerBadge`), and two-way `open` and `selectedId`; project non-interactive header content with `[dsMenuHeader]`.\n- Listen to `opened`, `closed`, and `itemSelect`, or call `toggleFromTrigger()` or `close()`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/overlays/docs/design-system-components-overlays-menu-popover.md"}}},component:I,args:{heading:`Workspace actions`,ariaLabel:`Workspace actions`,triggerLabel:`Open workspace menu`,triggerIcon:`more-horizontal`,triggerVariant:`ghost`,triggerShape:`circle`,placement:`bottom-end`,selectionMode:`none`,closeOnSelect:!0,open:!1,selectedId:null,items:[{id:`rename`,label:`Rename workspace`,description:`Change the display name`,icon:`edit`},{id:`duplicate`,label:`Duplicate`,icon:`layers`},{id:`export`,label:`Export data`,icon:`download`,meta:`CSV`},{id:`delete`,label:`Delete workspace`,icon:`trash`,danger:!0,separatorBefore:!0}]},argTypes:{placement:{control:`select`,options:[`bottom-start`,`bottom-end`,`top-start`,`top-end`]},selectionMode:{control:`select`,options:[`none`,`single`]},triggerVariant:{control:`select`,options:[`primary`,`secondary`,`outline`,`ghost`,`danger`]},triggerShape:{control:`select`,options:[`circle`,`square`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},items:{control:`object`}}},R={},z={args:{open:!0}},B={args:{open:!0,heading:`Component size`,selectionMode:`single`,selectedId:`md`,items:[{id:`sm`,label:`Small`,description:`16px control height`},{id:`md`,label:`Normal`,description:`24px control height`},{id:`lg`,label:`Large`,description:`32px control height`}]}},V={args:{open:!0,placement:`top-start`}},H={args:{open:!0,heading:`Display`,items:[{id:`dark-mode`,label:`Dark mode`,icon:`moon`,checked:!0,closeOnSelect:!1},{id:`compact-rows`,label:`Compact rows`,description:`Use tighter row spacing`,checked:!1,closeOnSelect:!1},{id:`reset`,label:`Reset display`,separatorBefore:!0}]}},U={args:{open:!0,heading:void 0},render:e=>({props:{...e},moduleMetadata:{imports:[I,P,D]},template:`
      <ds-menu
        [items]="items"
        [open]="open"
        [ariaLabel]="ariaLabel"
        [triggerIcon]="triggerIcon"
        [triggerLabel]="triggerLabel"
        [triggerVariant]="triggerVariant"
        [triggerShape]="triggerShape"
        [placement]="placement"
        [selectionMode]="selectionMode"
        [size]="size"
      >
        <div
          dsMenuHeader
          style="display: flex; flex-direction: column; gap: var(--ds-space-2);"
        >
          <div
            style="display: flex; align-items: center; gap: var(--ds-space-2);"
          >
            <span aria-hidden="true"><ds-avatar name="Ada Lovelace" /></span>
            <span style="font-weight: var(--ds-font-weight-semibold);">
              Ada Lovelace
            </span>
          </div>
          <div
            style="display: flex; flex-wrap: wrap; gap: var(--ds-space-1);"
          >
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-primary-border); border-radius: var(--ds-radius-full); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary); font-size: var(--ds-font-size-sm);"
            >
              Workspace admin
            </span>
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-full); background: var(--ds-color-surface); color: var(--ds-color-text); font-size: var(--ds-font-size-sm);"
            >
              design-system
            </span>
          </div>
        </div>
      </ds-menu>
    `})},W=[`Default`,`Open`,`SingleSelection`,`TopStart`,`ToggleItems`,`HeaderSlot`],R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  args: {
    open: true
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    heading: "Component size",
    selectionMode: "single",
    selectedId: "md",
    items: [{
      id: "sm",
      label: "Small",
      description: "16px control height"
    }, {
      id: "md",
      label: "Normal",
      description: "24px control height"
    }, {
      id: "lg",
      label: "Large",
      description: "32px control height"
    }]
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    placement: "top-start"
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    heading: "Display",
    items: [{
      id: "dark-mode",
      label: "Dark mode",
      icon: "moon",
      checked: true,
      closeOnSelect: false
    }, {
      id: "compact-rows",
      label: "Compact rows",
      description: "Use tighter row spacing",
      checked: false,
      closeOnSelect: false
    }, {
      id: "reset",
      label: "Reset display",
      separatorBefore: true
    }]
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    heading: undefined
  },
  render: args => ({
    props: {
      ...args
    },
    moduleMetadata: {
      imports: [DsMenu, DsMenuHeader, DsAvatar]
    },
    template: \`
      <ds-menu
        [items]="items"
        [open]="open"
        [ariaLabel]="ariaLabel"
        [triggerIcon]="triggerIcon"
        [triggerLabel]="triggerLabel"
        [triggerVariant]="triggerVariant"
        [triggerShape]="triggerShape"
        [placement]="placement"
        [selectionMode]="selectionMode"
        [size]="size"
      >
        <div
          dsMenuHeader
          style="display: flex; flex-direction: column; gap: var(--ds-space-2);"
        >
          <div
            style="display: flex; align-items: center; gap: var(--ds-space-2);"
          >
            <span aria-hidden="true"><ds-avatar name="Ada Lovelace" /></span>
            <span style="font-weight: var(--ds-font-weight-semibold);">
              Ada Lovelace
            </span>
          </div>
          <div
            style="display: flex; flex-wrap: wrap; gap: var(--ds-space-1);"
          >
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-primary-border); border-radius: var(--ds-radius-full); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary); font-size: var(--ds-font-size-sm);"
            >
              Workspace admin
            </span>
            <span
              style="padding: 0 var(--ds-space-2); border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-full); background: var(--ds-color-surface); color: var(--ds-color-text); font-size: var(--ds-font-size-sm);"
            >
              design-system
            </span>
          </div>
        </div>
      </ds-menu>
    \`
  })
}`,...U.parameters?.docs?.source}}}})))()}init_menu_stories();export{R as Default,U as HeaderSlot,z as Open,B as SingleSelection,H as ToggleItems,V as TopStart,W as __namedExportsOrder,L as default};