import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,D as n,F as r,Ft as i,G as a,I as o,In as s,K as c,L as l,M as u,N as d,Nn as f,Q as p,X as m,jn as h,jt as g,q as _,wt as v,x as y,z as b}from"./angular-platform-DAXuvqrY.js";import{n as x,t as S}from"./button-lU-jj0SM.js";import{n as C,t as w}from"./icon-button-DVknEHWm.js";import{n as T,t as E}from"./badge-CG0G2UW7.js";import{n as D,t as O}from"./overlay.service-BILAcMQu.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9wb3BvdmVyL3BvcG92ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9wb3BvdmVyL3BvcG92ZXIuaHRtbA=e((()=>{k=`<ds-icon-button
    [icon]="triggerIcon()"
    [label]="triggerLabel()"
    [variant]="triggerVariant()"
    [shape]="triggerShape()"
    [badge]="triggerBadge()"
    hasPopup="dialog"
    [expanded]="open()"
    [controls]="open() ? panelId : undefined"
    (clicked)="toggleFromTrigger()"
/>

<ng-template #overlayTemplate>
    <div
        class="ds-popover__panel"
        role="dialog"
        [id]="panelId"
        [attr.aria-labelledby]="heading() ? headingId : null"
        [attr.aria-label]="heading() ? null : (ariaLabel() ?? 'Popover')"
        [style.--ds-popover-width]="width() ?? null"
        [style.--ds-popover-max-height]="maxHeight() ?? null"
    >
        @if (hasHeader()) {
        <header class="ds-popover__header">
            <div class="ds-popover__heading">
                @if (heading()) {
                <h2 class="ds-popover__title" [id]="headingId">
                    {{ heading() }}
                </h2>
                }
                <ng-content select="[dsPopoverHeaderMeta]" />
            </div>
            @if (showClose()) {
            <ds-icon-button
                icon="x"
                [label]="closeLabel()"
                [size]="closeSize()"
                (clicked)="onCloseClick()"
            />
            }
        </header>
        }

        <div class="ds-popover__body">
            <ng-content />
        </div>
    </div>
</ng-template>
`})))()}var A;function init_popover(){return(init_popover=e((()=>{A=`:host{font-family:var(--ds-font-family);display:inline-flex}.ds-popover__panel{box-sizing:border-box;width:min(var(--ds-popover-width,calc(var(--ds-size-base) * 28)), 100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-popover-max-height,75vh), var(--ds-size-base) * 34);flex-direction:column;display:flex}@supports (height:100dvh){.ds-popover__panel{max-height:min(var(--ds-popover-max-height,75dvh), var(--ds-size-base) * 34)}}.ds-popover__panel{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);overflow:hidden}.ds-popover__header{justify-content:space-between;align-items:center;gap:var(--ds-space-3);padding:var(--ds-space-3) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);flex:none;display:flex}.ds-popover__heading{justify-content:flex-start;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;min-width:0;display:flex}.ds-popover__title{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-popover__body{flex:auto;min-height:0;overflow-y:auto}`})))()}var j,M,N;function init_popover$1(){return(init_popover$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9wb3BvdmVyL3BvcG92ZXIuaHRtbA(),init_popover(),u(),C(),D(),j=class DsPopoverHeaderMeta{},j=h([c({selector:`[dsPopoverHeaderMeta]`})],j),M=0,N=class DsPopover{host=i(_);overlayService=i(O);templateRef=l(`overlayTemplate`);fallbackId=`ds-popover-${++M}`;overlayRef=null;open=r(!1);triggerIcon=d(`info`);triggerLabel=d(`Open popover`);triggerVariant=d(`ghost`);triggerShape=d(`circle`);triggerBadge=d(void 0);heading=d(void 0);ariaLabel=d(void 0);placement=d(`bottom-end`);size=d(void 0);showClose=d(!0);closeLabel=d(`Close popover`);closeSize=d(void 0);closeOnEscape=d(!0);width=d(void 0);maxHeight=d(void 0);opened=o();closed=o();panelId=`${this.fallbackId}-panel`;headingId=`${this.fallbackId}-heading`;headerMeta=n(j);hasHeader=b(()=>!!(this.heading()||this.headerMeta()||this.showClose()));constructor(){g(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.show(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),i(v).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.overlayRef?.close(e)}toggleFromTrigger(){this.open.update(e=>!e)}onCloseClick(){this.close(`close`)}show(e){let t=null;t=this.overlayService.openTemplate({template:e,anchor:this.host.nativeElement,placement:this.placement(),modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!0,restoreFocus:!0,closeOnEscape:this.closeOnEscape(),closeOnOutsidePointer:!0,zIndex:`dropdown`,density:this.size()??void 0,onClose:()=>{this.overlayRef===t&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=t,this.opened.emit()}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:m,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:p,args:[`openChange`]}],triggerIcon:[{type:m,args:[{isSignal:!0,alias:`triggerIcon`,required:!1}]}],triggerLabel:[{type:m,args:[{isSignal:!0,alias:`triggerLabel`,required:!1}]}],triggerVariant:[{type:m,args:[{isSignal:!0,alias:`triggerVariant`,required:!1}]}],triggerShape:[{type:m,args:[{isSignal:!0,alias:`triggerShape`,required:!1}]}],triggerBadge:[{type:m,args:[{isSignal:!0,alias:`triggerBadge`,required:!1}]}],heading:[{type:m,args:[{isSignal:!0,alias:`heading`,required:!1}]}],ariaLabel:[{type:m,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],placement:[{type:m,args:[{isSignal:!0,alias:`placement`,required:!1}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],showClose:[{type:m,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:m,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],closeSize:[{type:m,args:[{isSignal:!0,alias:`closeSize`,required:!1}]}],closeOnEscape:[{type:m,args:[{isSignal:!0,alias:`closeOnEscape`,required:!1}]}],width:[{type:m,args:[{isSignal:!0,alias:`width`,required:!1}]}],maxHeight:[{type:m,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],opened:[{type:p,args:[`opened`]}],closed:[{type:p,args:[`closed`]}],headerMeta:[{type:y,args:[j,{isSignal:!0}]}]}},N=h([a({selector:`ds-popover`,imports:[w],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),f(`design:paramtypes`,[])],N)})))()}var P,F,I,L,R;function init_popover_stories(){return(init_popover_stories=e((()=>{T(),x(),init_popover$1(),P={title:`Overlays/Popover`,parameters:{docs:{description:{component:"`ds-popover` from `@design-system/overlays` renders an icon-button trigger and a non-modal anchored dialog panel with optional heading, header metadata slot, close action, and scrollable body.\n\n### When to use\n\n- Use for contextual, click-triggered content such as details, small forms, or supplementary actions anchored to a trigger.\n\n### When not to use\n\n- Use `ds-menu` for command menus, `[dsTooltip]` for short text hints, and `[dsHoverCard]` for hover-triggered previews.\n- Use `ds-dialog` for blocking tasks.\n\n### How to use\n\n- Set two-way `open`, trigger inputs, `heading`, `ariaLabel`, `placement`, `showClose`, `closeLabel`, `closeSize`, `closeOnEscape`, `width`, and `maxHeight`; project body content by default and header metadata with `[dsPopoverHeaderMeta]`.\n- Listen to `opened` and `closed`, or call `close(reason)`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/overlays/docs/design-system-components-overlays-menu-popover.md"}}},args:{open:!1,triggerIcon:`info`,triggerLabel:`Open release details`,triggerBadge:void 0,heading:`Popover`,ariaLabel:`Popover`,placement:`bottom-end`,showClose:!0,closeLabel:`Close popover`,closeOnEscape:!0},argTypes:{placement:{control:`select`,options:[`top-start`,`top`,`top-end`,`left-start`,`left`,`left-end`,`right-start`,`right`,`right-end`,`bottom-start`,`bottom`,`bottom-end`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},showClose:{control:`boolean`},closeOnEscape:{control:`boolean`}},render:e=>({props:{...e},moduleMetadata:{imports:[N,j,E,S]},template:`
            <ds-popover
                [(open)]="open"
                [triggerIcon]="triggerIcon"
                [triggerLabel]="triggerLabel"
                [triggerBadge]="triggerBadge"
                [heading]="heading"
                [ariaLabel]="ariaLabel"
                [placement]="placement"
                [size]="size"
                [showClose]="showClose"
                [closeLabel]="closeLabel"
                [closeOnEscape]="closeOnEscape"
            >
                <ds-badge dsPopoverHeaderMeta size="sm" variant="outline">
                    Local
                </ds-badge>
                <p style="margin: 0;">
                    Popover content can include text, actions, and rich
                    interactive content.
                </p>
                <div
                    style="display: flex; justify-content: flex-end; gap: var(--ds-space-2);"
                >
                    <ds-button
                        variant="secondary"
                        size="sm"
                        (clicked)="open = false"
                    >
                        Cancel
                    </ds-button>
                    <ds-button size="sm" (clicked)="open = false">
                        Apply
                    </ds-button>
                </div>
            </ds-popover>
        `})},F={},I={args:{open:!0}},L={args:{open:!0,size:`lg`}},R=[`Default`,`Open`,`LargeDensity`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    open: true
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    size: "lg"
  }
}`,...L.parameters?.docs?.source}}}})))()}init_popover_stories();export{F as Default,L as LargeDensity,I as Open,R as __namedExportsOrder,P as default};