import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,In as o,L as s,M as c,N as l,Nn as u,Q as d,X as f,jn as p,jt as m,q as h,wt as g,z as _}from"./angular-platform-DAXuvqrY.js";import{n as v,t as y}from"./icon-Ee1NsuwR.js";import{n as b,t as x}from"./overlay.service-BILAcMQu.js";var S;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci5odG1s=e((()=>{S=`<ng-template #overlayTemplate>
    <ds-snackbar-panel
        [message]="message()"
        [actionLabel]="actionLabel()"
        [variant]="variant()"
        [position]="position()"
        [dismissible]="dismissible()"
        [closeLabel]="closeLabel()"
        [ariaLive]="resolvedAriaLive()"
        [size]="size()"
        (action)="onAction()"
        (dismiss)="close('close')"
    />
</ng-template>
`})))()}var C;function init_snackbar(){return(init_snackbar=e((()=>{C=`:host{display:contents}`})))()}var w;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci1wYW5lbC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci1wYW5lbC5odG1s=e((()=>{w=`<div class="ds-snackbar">
    <ds-icon
        class="ds-snackbar__icon"
        [name]="iconName()"
        size="sm"
        aria-hidden="true"
    />
    <span class="ds-snackbar__message">{{ message() }}</span>

    @if (actionLabel()) {
        <button
            type="button"
            class="ds-snackbar__action"
            (click)="action.emit()"
        >
            {{ actionLabel() }}
        </button>
    }

    @if (dismissible()) {
        <button
            type="button"
            class="ds-snackbar__close"
            [attr.aria-label]="closeLabel()"
            (click)="dismiss.emit()"
        >
            <ds-icon name="x" size="sm" />
        </button>
    }
</div>
`})))()}var T;function init_snackbar_panel(){return(init_snackbar_panel=e((()=>{T=`:host{max-width:calc(100vw - var(--ds-space-5) * 2);font-family:var(--ds-font-family);pointer-events:auto;animation:ds-snackbar-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);display:block;position:fixed}:host([data-position=bottom-center]){bottom:calc(var(--ds-space-5) + env(safe-area-inset-bottom,0px));left:50%;transform:translate(-50%)}:host([data-position=bottom-start]){bottom:calc(var(--ds-space-5) + env(safe-area-inset-bottom,0px));left:var(--ds-space-5)}:host([data-position=bottom-end]){right:var(--ds-space-5);bottom:calc(var(--ds-space-5) + env(safe-area-inset-bottom,0px))}:host([data-position=top-center]){top:calc(var(--ds-space-5) + env(safe-area-inset-top,0px));left:50%;transform:translate(-50%)}:host([data-position=top-start]){top:calc(var(--ds-space-5) + env(safe-area-inset-top,0px));left:var(--ds-space-5)}:host([data-position=top-end]){top:calc(var(--ds-space-5) + env(safe-area-inset-top,0px));right:var(--ds-space-5)}@keyframes ds-snackbar-in{0%{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){:host{animation:none}}.ds-snackbar{align-items:center;gap:var(--ds-space-3);min-height:var(--ds-control-height);padding:var(--ds-space-2) var(--ds-space-4);border-radius:var(--ds-radius-md);background:var(--ds-color-text);color:var(--ds-color-text-inverse);box-shadow:var(--ds-shadow-md);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-tight);border:1px solid #0000;display:flex}:host([data-variant=success]) .ds-snackbar{background:var(--ds-color-success)}:host([data-variant=warning]) .ds-snackbar{background:var(--ds-color-warning)}:host([data-variant=danger]) .ds-snackbar{background:var(--ds-color-danger)}:host([data-variant=info]) .ds-snackbar{background:var(--ds-color-info)}.ds-snackbar__icon{flex:none}.ds-snackbar__message{flex:1;min-width:0}.ds-snackbar__action{box-sizing:border-box;min-height:var(--ds-control-height);flex:none}@media (pointer:coarse){.ds-snackbar__action{min-height:var(--ds-touch-target-min)}}.ds-snackbar__action{padding:0 var(--ds-space-2);border-radius:var(--ds-radius-sm);color:inherit;font-family:inherit;font-size:inherit;font-weight:var(--ds-font-weight-semibold);cursor:pointer;background:0 0;border:none;text-decoration:underline}@media (hover:hover){.ds-snackbar__action:hover{background:color-mix(in srgb, currentColor 16%, transparent)}}.ds-snackbar__action:focus-visible,.ds-snackbar__close:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}.ds-snackbar__close{box-sizing:border-box;width:var(--ds-control-height);height:var(--ds-control-height);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-snackbar__close{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-snackbar__close{border-radius:var(--ds-radius-full);color:inherit;cursor:pointer;background:0 0;border:none;flex:none;padding:0}@media (hover:hover){.ds-snackbar__close:hover{background:color-mix(in srgb, currentColor 16%, transparent)}}`})))()}var E;function init_snackbar_panel$1(){return(init_snackbar_panel$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci1wYW5lbC5odG1s(),init_snackbar_panel(),c(),v(),E=class DsSnackbarPanel{message=l.required();actionLabel=l(void 0);variant=l(`neutral`);position=l(`bottom-center`);dismissible=l(!0);closeLabel=l(`Dismiss notification`);ariaLive=l(`polite`);size=l(void 0);action=a();dismiss=a();role=_(()=>this.ariaLive()===`assertive`?`alert`:`status`);iconName=_(()=>{switch(this.variant()){case`success`:return`check`;case`warning`:case`danger`:return`alert-triangle`;case`info`:return`info`;default:return`bell`}});static propDecorators={message:[{type:f,args:[{isSignal:!0,alias:`message`,required:!0}]}],actionLabel:[{type:f,args:[{isSignal:!0,alias:`actionLabel`,required:!1}]}],variant:[{type:f,args:[{isSignal:!0,alias:`variant`,required:!1}]}],position:[{type:f,args:[{isSignal:!0,alias:`position`,required:!1}]}],dismissible:[{type:f,args:[{isSignal:!0,alias:`dismissible`,required:!1}]}],closeLabel:[{type:f,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],ariaLive:[{type:f,args:[{isSignal:!0,alias:`ariaLive`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],action:[{type:d,args:[`action`]}],dismiss:[{type:d,args:[`dismiss`]}]}},E=p([i({selector:`ds-snackbar-panel`,imports:[y],template:w,host:{"[attr.role]":`role()`,"[attr.aria-live]":`ariaLive()`,"[attr.data-position]":`position()`,"[attr.data-variant]":`variant()`,"[attr.data-ds-density]":`size() ?? null`},styles:[T]})],E)})))()}var D;function init_snackbar$1(){return(init_snackbar$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9zbmFja2Jhci9zbmFja2Jhci5odG1s(),init_snackbar(),c(),b(),init_snackbar_panel$1(),D=class DsSnackbar{host=r(h);overlayService=r(x);templateRef=s(`overlayTemplate`);overlayRef=null;dismissTimer=null;open=n(!1);message=l(``);actionLabel=l(void 0);variant=l(`neutral`);position=l(`bottom-center`);duration=l(4e3);dismissible=l(!0);closeLabel=l(`Dismiss notification`);ariaLive=l(void 0);size=l(void 0);action=a();dismissed=a();closed=a();resolvedAriaLive=()=>this.ariaLive()??(this.variant()===`danger`||this.variant()===`warning`?`assertive`:`polite`);constructor(){m(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.show(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),r(g).onDestroy(()=>{this.clearTimer(),this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.clearTimer(),this.overlayRef?.close(e)}onAction(){this.action.emit(),this.close(`action`)}show(e){let t=null;t=this.overlayService.openTemplate({template:e,modal:!1,zIndex:`toast`,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!1,density:this.size()??void 0,onClose:e=>{this.overlayRef===t&&(this.clearTimer(),this.overlayRef=null,this.open()&&this.open.set(!1),this.dismissed.emit(e),this.closed.emit())}}),this.overlayRef=t;let n=this.duration();n>0&&(this.dismissTimer=setTimeout(()=>this.overlayRef?.close(`timeout`),n))}clearTimer(){this.dismissTimer!==null&&(clearTimeout(this.dismissTimer),this.dismissTimer=null)}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:f,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:d,args:[`openChange`]}],message:[{type:f,args:[{isSignal:!0,alias:`message`,required:!1}]}],actionLabel:[{type:f,args:[{isSignal:!0,alias:`actionLabel`,required:!1}]}],variant:[{type:f,args:[{isSignal:!0,alias:`variant`,required:!1}]}],position:[{type:f,args:[{isSignal:!0,alias:`position`,required:!1}]}],duration:[{type:f,args:[{isSignal:!0,alias:`duration`,required:!1}]}],dismissible:[{type:f,args:[{isSignal:!0,alias:`dismissible`,required:!1}]}],closeLabel:[{type:f,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],ariaLive:[{type:f,args:[{isSignal:!0,alias:`ariaLive`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],action:[{type:d,args:[`action`]}],dismissed:[{type:d,args:[`dismissed`]}],closed:[{type:d,args:[`closed`]}]}},D=p([i({selector:`ds-snackbar`,imports:[E],template:S,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[C]}),u(`design:paramtypes`,[])],D)})))()}var O,k,A,j,M;function init_snackbar_stories(){return(init_snackbar_stories=e((()=>{init_snackbar$1(),O={title:`Overlays/Snackbar`,parameters:{docs:{description:{component:"`ds-snackbar` from `@design-system/overlays` renders a declarative snackbar notification through `DsOverlayService`, while `DsSnackbarService` opens snackbars imperatively.\n\n### When to use\n\n- Use for transient feedback after an action, with an optional action such as Undo and optional auto-dismiss.\n\n### When not to use\n\n- Use `ds-banner` for persistent inline status or validation, `ds-dialog` for blocking confirmations, and `ds-menu` for commands.\n\n### How to use\n\n- Set two-way `open`, `message`, `actionLabel`, `variant`, `position`, `duration`, `dismissible`, `closeLabel`, and `ariaLive`; listen to `action`, `dismissed`, and `closed`, or call `close(reason)`. For imperative use, inject `DsSnackbarService` and call `show(message, config)`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/overlays/docs/design-system-components-overlays-snackbar.md"}}},args:{open:!0,message:`Workspace settings saved.`,actionLabel:`Undo`,variant:`neutral`,position:`bottom-center`,duration:0,dismissible:!0},argTypes:{variant:{control:`select`,options:[`neutral`,`success`,`warning`,`danger`,`info`]},position:{control:`select`,options:[`top-start`,`top-center`,`top-end`,`bottom-start`,`bottom-center`,`bottom-end`]}},render:e=>({props:{...e},moduleMetadata:{imports:[D]},template:`
            <ds-snackbar
                [(open)]="open"
                [message]="message"
                [actionLabel]="actionLabel"
                [variant]="variant"
                [position]="position"
                [duration]="duration"
                [dismissible]="dismissible"
            />
        `})},k={},A={args:{variant:`success`,message:`Changes published successfully.`}},j={args:{variant:`danger`,message:`Could not connect to the workspace.`,actionLabel:``}},M=[`Default`,`Success`,`Danger`],k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "success",
    message: "Changes published successfully."
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "danger",
    message: "Could not connect to the workspace.",
    actionLabel: ""
  }
}`,...j.parameters?.docs?.source}}}})))()}init_snackbar_stories();export{j as Danger,k as Default,A as Success,M as __namedExportsOrder,O as default};