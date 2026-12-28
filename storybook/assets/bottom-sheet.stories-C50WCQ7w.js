import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,F as r,G as i,J as a,Mn as o,N as s,Nt as c,P as l,St as u,T as d,U as f,W as p,X as m,j as h,kn as g,kt as _,x as v,y}from"./angular-platform-B6_R1CBT.js";import{n as b,t as x}from"./button-CrxXPe9B.js";import{n as S,t as C}from"./icon-button-DwsNiklU.js";import{n as w,r as T,t as E}from"./header-BO_dnikT.js";import{n as D,t as O}from"./overlay.service-BJKB3Tux.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9ib3R0b20tc2hlZXQvYm90dG9tLXNoZWV0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9ib3R0b20tc2hlZXQvYm90dG9tLXNoZWV0Lmh0bWw=e((()=>{k=`<ng-template #overlayTemplate>
    <div
        class="ds-bottom-sheet__backdrop"
        aria-hidden="true"
        (click)="onBackdropClick()"
    ></div>

    <div
        class="ds-bottom-sheet"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        data-ds-overlay-focus
        [attr.aria-labelledby]="heading() ? headingId : null"
        [attr.aria-label]="heading() ? null : (ariaLabel() ?? 'Panel')"
        [attr.aria-describedby]="subheading() ? subheadingId : null"
        [style.max-height]="maxHeight() ?? null"
    >
        @if (showHandle()) {
            <span class="ds-bottom-sheet__handle" aria-hidden="true"></span>
        }

        <header class="ds-bottom-sheet__header">
            <ds-header
                [heading]="heading()"
                [headingId]="headingId"
                [subtitle]="subheading()"
                [subtitleId]="subheadingId"
                [gap]="4"
            >
                @if (headerAction()) {
                    <div dsHeaderAction class="ds-bottom-sheet__header-actions">
                        <ng-content select="[dsBottomSheetHeaderAction]" />
                    </div>
                }
                @if (showClose()) {
                    <ds-icon-button
                        dsHeaderAction
                        icon="x"
                        [label]="closeLabel()"
                        shape="circle"
                        (clicked)="close('close')"
                    />
                }
            </ds-header>
        </header>

        <div class="ds-bottom-sheet__body">
            <ng-content />
        </div>

        @if (footer()) {
            <footer class="ds-bottom-sheet__footer">
                <ng-content select="[dsBottomSheetFooter]" />
            </footer>
        }
    </div>
</ng-template>
`})))()}var A;function init_bottom_sheet(){return(init_bottom_sheet=e((()=>{A=`:host{display:contents}.ds-bottom-sheet__backdrop{background:var(--ds-color-overlay);animation:ds-sheet-backdrop-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);position:fixed;inset:0}.ds-bottom-sheet{width:min(100%, var(--ds-size-base) * 30);max-height:min(90vh, var(--ds-size-base) * 24);flex-direction:column;display:flex;position:fixed;bottom:0;left:0;right:0}@supports (height:100dvh){.ds-bottom-sheet{max-height:min(90dvh, var(--ds-size-base) * 24)}}.ds-bottom-sheet{padding-bottom:calc(0px + env(safe-area-inset-bottom,0px));border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg) var(--ds-radius-lg) 0 0;background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-lg);font-family:var(--ds-font-family);animation:ds-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);border-bottom:none;margin-inline:auto}.ds-bottom-sheet:focus{outline:none}.ds-bottom-sheet:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}@keyframes ds-sheet-backdrop-in{0%{opacity:0}to{opacity:1}}@keyframes ds-sheet-in{0%{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-bottom-sheet__backdrop,.ds-bottom-sheet{animation:none}}.ds-bottom-sheet__handle{width:calc(var(--ds-size-base) * 1.25);height:max(4px, var(--ds-space-1));margin:var(--ds-space-3) auto 0;border-radius:var(--ds-radius-full);background:var(--ds-color-border-strong);flex:none}.ds-bottom-sheet__header{padding:var(--ds-space-4) var(--ds-card-padding) var(--ds-space-3)}.ds-bottom-sheet__header-actions{align-items:center;gap:var(--ds-space-2);display:inline-flex}.ds-bottom-sheet__body{min-height:0;padding:var(--ds-space-2) var(--ds-card-padding) var(--ds-card-padding);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex:1;overflow:auto}.ds-bottom-sheet__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-4) var(--ds-card-padding);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}`})))()}var j,M,N,P;function init_bottom_sheet$1(){return(init_bottom_sheet$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9ib3R0b20tc2hlZXQvYm90dG9tLXNoZWV0Lmh0bWw(),init_bottom_sheet(),t(),T(),S(),D(),j=class DsBottomSheetFooter{},j=n([p({selector:`[dsBottomSheetFooter]`})],j),M=class DsBottomSheetHeaderAction{},M=n([p({selector:`[dsBottomSheetHeaderAction]`})],M),N=0,P=class DsBottomSheet{host=c(i);overlayService=c(O);templateRef=r(`overlayTemplate`);fallbackId=`ds-bottom-sheet-${++N}`;overlayRef=null;open=s(!1);heading=h(void 0);subheading=h(void 0);size=h(void 0);showHandle=h(!0);showClose=h(!0);closeLabel=h(`Close sheet`);closeOnBackdrop=h(!0);closeOnEscape=h(!0);ariaLabel=h(void 0);maxHeight=h(void 0);closed=l();dismissed=l();headingId=`${this.fallbackId}-heading`;subheadingId=`${this.fallbackId}-subheading`;footer=d(j);headerAction=d(M);constructor(){_(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.show(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),c(u).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.overlayRef?.close(e)}onBackdropClick(){this.closeOnBackdrop()&&this.close(`backdrop`)}show(e){let t=null;t=this.overlayService.openTemplate({template:e,modal:!0,zIndex:`modal`,closeOnEscape:this.closeOnEscape(),closeOnOutsidePointer:!1,density:this.size()??void 0,onClose:e=>{this.overlayRef===t&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.dismissed.emit(e),this.closed.emit())}}),this.overlayRef=t}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:v,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:a,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:m,args:[`openChange`]}],heading:[{type:a,args:[{isSignal:!0,alias:`heading`,required:!1}]}],subheading:[{type:a,args:[{isSignal:!0,alias:`subheading`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],showHandle:[{type:a,args:[{isSignal:!0,alias:`showHandle`,required:!1}]}],showClose:[{type:a,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:a,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],closeOnBackdrop:[{type:a,args:[{isSignal:!0,alias:`closeOnBackdrop`,required:!1}]}],closeOnEscape:[{type:a,args:[{isSignal:!0,alias:`closeOnEscape`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],maxHeight:[{type:a,args:[{isSignal:!0,alias:`maxHeight`,required:!1}]}],closed:[{type:m,args:[`closed`]}],dismissed:[{type:m,args:[`dismissed`]}],footer:[{type:y,args:[j,{isSignal:!0}]}],headerAction:[{type:y,args:[M,{isSignal:!0}]}]}},P=n([f({selector:`ds-bottom-sheet`,imports:[E,w,C],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),g(`design:paramtypes`,[])],P)})))()}var F,I,L;function init_bottom_sheet_stories(){return(init_bottom_sheet_stories=e((()=>{b(),init_bottom_sheet$1(),F={title:`Overlays/Bottom Sheet`,args:{open:!0,heading:`Share workspace`,subheading:`Choose how you want to share this workspace.`,size:`md`,showHandle:!0,showClose:!0},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:{...e},moduleMetadata:{imports:[P,x]},template:`
            <ds-bottom-sheet
                [(open)]="open"
                [heading]="heading"
                [subheading]="subheading"
                [size]="size"
                [showHandle]="showHandle"
                [showClose]="showClose"
            >
                <p style="margin: 0;">
                    Send a secure link to invited collaborators or copy the workspace address.
                </p>
                <div dsBottomSheetFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Cancel</ds-button>
                    <ds-button (clicked)="open = false">Share link</ds-button>
                </div>
            </ds-bottom-sheet>
        `})},I={},L=[`Default`],I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{}`,...I.parameters?.docs?.source}}}})))()}init_bottom_sheet_stories();export{I as Default,L as __namedExportsOrder,F as default};