import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,I as s,L as c,Nt as l,O as u,Ot as d,T as f,ct as p,g as m,it as h,k as g,m as _,w as v,y}from"./angular-platform-T79an1Ps.js";import{n as b,t as x}from"./button-4QWwh3Gi.js";import{n as S,t as C}from"./icon-button-CsEZ6Tej.js";import{n as w,r as T,t as E}from"./header-KaRKY7tc.js";import{n as D,t as O}from"./overlay.service-BPwoCb22.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw=e((()=>{k=`<ng-template #overlayTemplate>
    <div
        class="ds-dialog__backdrop"
        aria-hidden="true"
        (click)="onBackdropClick()"
    ></div>

    <div
        class="ds-dialog"
        [attr.role]="role()"
        aria-modal="true"
        tabindex="-1"
        data-ds-overlay-focus
        [attr.aria-labelledby]="heading() ? headingId : null"
        [attr.aria-label]="heading() ? null : (ariaLabel() ?? 'Dialog')"
        [attr.aria-describedby]="description() ? descriptionId : null"
        [style.--ds-dialog-max-width]="maxWidth() ?? null"
    >
        <header class="ds-dialog__header">
            <ds-header
                [heading]="heading()"
                [headingId]="headingId"
                [subtitle]="description()"
                [subtitleId]="descriptionId"
                headingSize="xl"
                subtitleSize="md"
                [gap]="4"
            >
                @if (headerAction()) {
                <div dsHeaderAction class="ds-dialog__header-actions">
                    <ng-content select="[dsDialogHeaderAction]" />
                </div>
                } @if (showClose()) {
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

        <div class="ds-dialog__body">
            <ng-content />
        </div>

        @if (footer()) {
        <footer class="ds-dialog__footer">
            <ng-content select="[dsDialogFooter]" />
        </footer>
        }
    </div>
</ng-template>
`})))()}var A;function init_dialog(){return(init_dialog=e((()=>{A=`:host{display:contents}.ds-dialog__backdrop{background:var(--ds-color-overlay);animation:ds-dialog-backdrop-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);position:fixed;inset:0}.ds-dialog{width:calc(100vw - var(--ds-space-8) * 2);max-width:var(--ds-dialog-max-width,calc(var(--ds-size-base) * 26));max-height:calc(100vh - var(--ds-space-8) * 2);flex-direction:column;display:flex;position:fixed;top:50%;left:50%}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-8) * 2)}}.ds-dialog{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-lg);font-family:var(--ds-font-family);animation:ds-dialog-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);transform:translate(-50%,-50%)}.ds-dialog:focus{outline:none}.ds-dialog:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}@keyframes ds-dialog-backdrop-in{0%{opacity:0}to{opacity:1}}@keyframes ds-dialog-in{0%{opacity:0;transform:translate(-50%,-48%)scale(.98)}to{opacity:1;transform:translate(-50%,-50%)scale(1)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}.ds-dialog__header{padding:var(--ds-card-padding);border-bottom:1px solid var(--ds-color-border)}.ds-dialog__header-actions{align-items:center;gap:var(--ds-space-2);display:inline-flex}.ds-dialog__body{min-height:0;padding:var(--ds-card-padding);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex:1;overflow:auto}.ds-dialog__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-4) var(--ds-card-padding);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}@media (width<=520px){.ds-dialog{width:100%;max-width:none;max-height:calc(100vh - var(--ds-space-6));inset:auto 0 0}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-6))}}.ds-dialog{border-radius:var(--ds-radius-lg) var(--ds-radius-lg) 0 0;animation:ds-dialog-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);border-bottom:none;transform:none}.ds-dialog__footer{padding-bottom:calc(var(--ds-space-4) + env(safe-area-inset-bottom,0px))}}@keyframes ds-dialog-sheet-in{0%{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}`})))()}var j,M,N,P;function init_dialog$1(){return(init_dialog$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(),init_dialog(),v(),T(),S(),D(),j=class DsDialogFooter{},j=d([s({selector:`[dsDialogFooter]`})],j),M=class DsDialogHeaderAction{},M=d([s({selector:`[dsDialogHeaderAction]`})],M),N=0,P=class DsDialog{host=p(c);overlayService=p(O);templateRef=g(`overlayTemplate`);fallbackId=`ds-dialog-${++N}`;overlayRef=null;open=i(!1);heading=f(void 0);description=f(void 0);size=f(void 0);maxWidth=f(void 0);role=f(`dialog`);showClose=f(!0);closeLabel=f(`Close dialog`);closeOnBackdrop=f(!0);closeOnEscape=f(!0);ariaLabel=f(void 0);closed=u();dismissed=u();headingId=`${this.fallbackId}-heading`;descriptionId=`${this.fallbackId}-description`;footer=y(j);headerAction=y(M);constructor(){h(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?this.show(t):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),p(t).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.overlayRef?.close(e)}onBackdropClick(){this.closeOnBackdrop()&&this.close(`backdrop`)}show(e){let t=null;t=this.overlayService.openTemplate({template:e,modal:!0,zIndex:`modal`,closeOnEscape:this.closeOnEscape(),closeOnOutsidePointer:!1,density:this.size()??void 0,onClose:e=>{this.overlayRef===t&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.dismissed.emit(e),this.closed.emit())}}),this.overlayRef=t}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:m,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:r,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:o,args:[`openChange`]}],heading:[{type:r,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:r,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],maxWidth:[{type:r,args:[{isSignal:!0,alias:`maxWidth`,required:!1}]}],role:[{type:r,args:[{isSignal:!0,alias:`role`,required:!1}]}],showClose:[{type:r,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:r,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],closeOnBackdrop:[{type:r,args:[{isSignal:!0,alias:`closeOnBackdrop`,required:!1}]}],closeOnEscape:[{type:r,args:[{isSignal:!0,alias:`closeOnEscape`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],closed:[{type:o,args:[`closed`]}],dismissed:[{type:o,args:[`dismissed`]}],footer:[{type:_,args:[j,{isSignal:!0}]}],headerAction:[{type:_,args:[M,{isSignal:!0}]}]}},P=d([a({selector:`ds-dialog`,imports:[E,w,C],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),n(`design:paramtypes`,[])],P)})))()}var F,I,L,R;function init_dialog_stories(){return(init_dialog_stories=e((()=>{b(),init_dialog$1(),F={title:`Overlays/Dialog`,args:{open:!0,heading:`Delete workspace`,description:`This action cannot be undone.`,size:`md`,showClose:!0,closeOnBackdrop:!0,closeOnEscape:!0},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:{...e},moduleMetadata:{imports:[P,x]},template:`
            <ds-dialog
                [(open)]="open"
                [heading]="heading"
                [description]="description"
                [size]="size"
                [showClose]="showClose"
                [closeOnBackdrop]="closeOnBackdrop"
                [closeOnEscape]="closeOnEscape"
            >
                <p style="margin: 0;">
                    All data, settings, and member access for this workspace will be permanently removed.
                </p>
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Cancel</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Delete workspace</ds-button>
                </div>
            </ds-dialog>
        `})},I={},L={args:{heading:`Discard changes?`,description:`Unsaved edits will be lost.`},render:e=>({props:{...e},moduleMetadata:{imports:[P,x]},template:`
            <ds-dialog
                [(open)]="open"
                role="alertdialog"
                [heading]="heading"
                [description]="description"
                [size]="size"
            >
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Keep editing</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Discard</ds-button>
                </div>
            </ds-dialog>
        `})},R=[`Default`,`AlertDialog`]})))()}init_dialog_stories();export{L as AlertDialog,I as Default,R as __namedExportsOrder,F as default};