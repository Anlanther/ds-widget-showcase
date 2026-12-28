import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,F as r,G as i,It as a,J as o,L as s,Mn as c,N as l,Nt as u,P as d,St as f,T as p,U as m,V as h,W as g,X as _,d as v,j as y,kn as b,kt as x,x as S,xt as C,y as w,z as T}from"./angular-platform-B6_R1CBT.js";import{n as E,t as D}from"./media-query.service-Ra4nnx-O.js";import{n as O,t as k}from"./icon-button-DwsNiklU.js";import{n as A,r as j,t as M}from"./header-BO_dnikT.js";import{n as N,t as P}from"./overlay.service-BJKB3Tux.js";function dsBreakpointDownQuery(e){return`(max-width: ${F[e]}px)`}var F;function init_breakpoints(){return(init_breakpoints=e((()=>{F={sm:520,md:720,lg:900}})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw=e((()=>{I=`<ng-template #overlayTemplate>
    <div
        class="ds-dialog__backdrop"
        aria-hidden="true"
        (click)="onBackdropClick()"
    ></div>

    <div
        class="ds-dialog"
        [class.ds-dialog--resizable]="resizable() && !compact()"
        [class.ds-dialog--maximizable]="maximizable() && !compact()"
        [class.ds-dialog--maximized]="maximized() && !compact()"
        [class.ds-dialog--positioned]="appliedPosition() !== null"
        [class.ds-dialog--resizing]="resizing()"
        [class.ds-dialog--fill]="fill()"
        [class.ds-dialog--frameless]="frameless()"
        [class.ds-dialog--moving]="moving()"
        [attr.role]="role()"
        aria-modal="true"
        tabindex="-1"
        data-ds-overlay-focus
        (pointermove)="onMoveMove($event)"
        (pointerup)="onMoveEnd($event)"
        (pointercancel)="onMoveEnd($event)"
        [attr.aria-labelledby]="
            heading() && !frameless() ? headingId : null
        "
        [attr.aria-label]="heading() ? null : (ariaLabel() ?? 'Dialog')"
        [attr.aria-describedby]="description() ? descriptionId : null"
        [style.--ds-dialog-max-width]="maxWidth() ?? null"
        [style.width.px]="appliedWidth()"
        [style.height.px]="appliedHeight()"
        [style.left.px]="appliedPosition()?.left"
        [style.top.px]="appliedPosition()?.top"
    >
        @if (!frameless()) {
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
                } @if (canMaximize()) {
                <ds-icon-button
                    dsHeaderAction
                    [icon]="maximizeButtonIcon()"
                    [label]="maximizeButtonLabel()"
                    shape="circle"
                    (clicked)="onMaximizeToggle()"
                />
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
        }

        <div class="ds-dialog__body">
            <ng-content />
        </div>

        @if (footer()) {
        <footer class="ds-dialog__footer">
            <ng-content select="[dsDialogFooter]" />
        </footer>
        } @if (canResize()) {
        <div
            class="ds-dialog__resize ds-dialog__resize--east"
            role="separator"
            aria-orientation="vertical"
            [attr.aria-label]="resizeWidthLabel()"
            [attr.aria-valuemin]="minWidth()"
            [attr.aria-valuemax]="maxViewportWidth()"
            [attr.aria-valuenow]="displayWidth()"
            [attr.aria-valuetext]="displayWidth() + ' pixels'"
            tabindex="0"
            (pointerdown)="onResizeStart($event, 'east')"
            (pointermove)="onResizeMove($event)"
            (pointerup)="onResizeEnd($event)"
            (pointercancel)="onResizeEnd($event)"
            (keydown)="onResizeKeydown($event, 'east')"
        ></div>
        <div
            class="ds-dialog__resize ds-dialog__resize--south"
            role="separator"
            aria-orientation="horizontal"
            [attr.aria-label]="resizeHeightLabel()"
            [attr.aria-valuemin]="minHeight()"
            [attr.aria-valuemax]="maxViewportHeight()"
            [attr.aria-valuenow]="displayHeight()"
            [attr.aria-valuetext]="displayHeight() + ' pixels'"
            tabindex="0"
            (pointerdown)="onResizeStart($event, 'south')"
            (pointermove)="onResizeMove($event)"
            (pointerup)="onResizeEnd($event)"
            (pointercancel)="onResizeEnd($event)"
            (keydown)="onResizeKeydown($event, 'south')"
        ></div>
        <div
            class="ds-dialog__resize ds-dialog__resize--corner"
            role="separator"
            aria-orientation="vertical"
            [attr.aria-label]="resizeCornerLabel()"
            [attr.aria-valuemin]="minWidth()"
            [attr.aria-valuemax]="maxViewportWidth()"
            [attr.aria-valuenow]="displayWidth()"
            [attr.aria-valuetext]="
                displayWidth() + ' by ' + displayHeight() + ' pixels'
            "
            tabindex="0"
            (pointerdown)="onResizeStart($event, 'corner')"
            (pointermove)="onResizeMove($event)"
            (pointerup)="onResizeEnd($event)"
            (pointercancel)="onResizeEnd($event)"
            (keydown)="onResizeKeydown($event, 'corner')"
        ></div>
        }
    </div>
</ng-template>
`})))()}var L;function init_dialog(){return(init_dialog=e((()=>{L=`:host{display:contents}.ds-dialog__backdrop{background:var(--ds-color-overlay);animation:ds-dialog-backdrop-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);position:fixed;inset:0}.ds-dialog{width:calc(100vw - var(--ds-space-8) * 2);max-width:var(--ds-dialog-max-width,calc(var(--ds-size-base) * 26));max-height:calc(100vh - var(--ds-space-8) * 2);flex-direction:column;display:flex;position:fixed;top:50%;left:50%}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-8) * 2)}}.ds-dialog{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-lg);font-family:var(--ds-font-family);animation:ds-dialog-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);transform:translate(-50%,-50%)}.ds-dialog:focus{outline:none}.ds-dialog:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}.ds-dialog--resizable,.ds-dialog--maximizable{max-width:calc(100vw - var(--ds-space-8) * 2);max-height:calc(100vh - var(--ds-space-8) * 2)}@supports (height:100dvh){.ds-dialog--resizable,.ds-dialog--maximizable{max-height:calc(100dvh - var(--ds-space-8) * 2)}}.ds-dialog--positioned{max-width:none;max-height:none;transform:none}.ds-dialog--maximized{top:var(--ds-space-4);left:var(--ds-space-4);right:var(--ds-space-4);bottom:var(--ds-space-4);width:auto;max-width:none;height:auto;max-height:none;transform:none}.ds-dialog--resizing,.ds-dialog--moving{-webkit-user-select:none;user-select:none}.ds-dialog--frameless{box-shadow:none;background:0 0;border:none}.ds-dialog--frameless .ds-dialog__body{padding:0;overflow:hidden}.ds-dialog--fill .ds-dialog__body{flex-direction:column;padding:0;display:flex;overflow:hidden}.ds-dialog__resize{z-index:1;touch-action:none;background:0 0;position:absolute}@media (pointer:coarse){.ds-dialog__resize:after{content:"";width:var(--ds-touch-target-min);height:var(--ds-touch-target-min);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}}.ds-dialog__resize:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}.ds-dialog__resize--east{top:0;right:0;bottom:var(--ds-space-5);width:var(--ds-space-4);cursor:ew-resize}.ds-dialog__resize--south{right:var(--ds-space-5);height:var(--ds-space-4);cursor:ns-resize;bottom:0;left:0}.ds-dialog__resize--corner{width:var(--ds-space-5);height:var(--ds-space-5);cursor:nwse-resize;bottom:0;right:0}.ds-dialog__resize--corner:before{content:"";right:var(--ds-space-1);bottom:var(--ds-space-1);width:var(--ds-space-4);height:var(--ds-space-4);border-right:2px solid var(--ds-color-text-muted);border-bottom:2px solid var(--ds-color-text-muted);opacity:.6;pointer-events:none;border-end-end-radius:var(--ds-radius-sm);position:absolute}@keyframes ds-dialog-backdrop-in{0%{opacity:0}to{opacity:1}}@keyframes ds-dialog-in{0%{opacity:0;transform:translate(-50%,-48%)scale(.98)}to{opacity:1;transform:translate(-50%,-50%)scale(1)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}.ds-dialog__header{padding:var(--ds-card-padding);border-bottom:1px solid var(--ds-color-border)}.ds-dialog__header-actions{align-items:center;gap:var(--ds-space-2);display:inline-flex}.ds-dialog__body{min-height:0;padding:var(--ds-card-padding);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex:1;overflow:auto}.ds-dialog__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-4) var(--ds-card-padding);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}@media (width<=520px){.ds-dialog{width:100%;max-width:none;max-height:calc(100vh - var(--ds-space-6));inset:auto 0 0}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-6))}}.ds-dialog{border-radius:var(--ds-radius-lg) var(--ds-radius-lg) 0 0;animation:ds-dialog-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);border-bottom:none;transform:none}.ds-dialog--resizable,.ds-dialog--maximizable{width:100%;max-width:none;height:auto}.ds-dialog--maximized{width:100%;max-width:none;height:auto;max-height:calc(100vh - var(--ds-space-6));inset:auto 0 0}@supports (height:100dvh){.ds-dialog--maximized{max-height:calc(100dvh - var(--ds-space-6))}}.ds-dialog--maximized{animation:ds-dialog-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);transform:none}.ds-dialog__footer{padding-bottom:calc(var(--ds-space-4) + env(safe-area-inset-bottom,0px))}.ds-dialog__resize{display:none}}@keyframes ds-dialog-sheet-in{0%{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}`})))()}function normalizeDimension(e){return typeof e==`number`&&Number.isFinite(e)&&e>0?Math.round(e):void 0}function clamp(e,t,n){return n<t?t:Math.min(Math.max(e,t),n)}var R,z,B,V,H,U,W,G;function init_dialog$1(){return(init_dialog$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(),init_dialog(),v(),t(),init_breakpoints(),j(),O(),E(),N(),R=320,z=240,B=16,V=8,H=class DsDialogFooter{},H=n([g({selector:`[dsDialogFooter]`})],H),U=class DsDialogHeaderAction{},U=n([g({selector:`[dsDialogHeaderAction]`})],U),W=0,G=class DsDialog{host=u(i);document=u(C);overlayService=u(P);mediaQueries=u(D);templateRef=r(`overlayTemplate`);fallbackId=`ds-dialog-${++W}`;overlayRef=null;resizeObserver=null;resizeGesture=null;moveGesture=null;viewportListener=null;open=l(!1);heading=y(void 0);description=y(void 0);size=y(void 0);maxWidth=y(void 0);role=y(`dialog`);showClose=y(!0);closeLabel=y(`Close dialog`);closeOnBackdrop=y(!0);closeOnEscape=y(!0);ariaLabel=y(void 0);resizable=y(!1);maximizable=y(!1);initialWidth=y(void 0);initialHeight=y(void 0);minWidth=y(R);minHeight=y(z);fill=y(!1);frameless=y(!1);movable=y(!1);beforeClose=y(void 0);maximizeLabel=y(`Maximize dialog`);restoreLabel=y(`Restore dialog`);resizeWidthLabel=y(`Resize dialog width`);resizeHeightLabel=y(`Resize dialog height`);resizeCornerLabel=y(`Resize dialog width and height`);maximized=l(!1);closed=d();dismissed=d();resized=d();headingId=`${this.fallbackId}-heading`;descriptionId=`${this.fallbackId}-description`;footer=p(H);headerAction=p(U);initialWidthSource=s(()=>normalizeDimension(this.initialWidth()));initialHeightSource=s(()=>normalizeDimension(this.initialHeight()));width=T({source:this.initialWidthSource,computation:e=>e,debugName:`dialog.width`});height=T({source:this.initialHeightSource,computation:e=>e,debugName:`dialog.height`});positionState=a(null,{debugName:`dialog.position`});observedSize=a(null,{debugName:`dialog.observedSize`});viewportSize=a({width:0,height:0},{debugName:`dialog.viewportSize`});resizing=a(!1,{debugName:`dialog.resizing`});moving=a(!1,{debugName:`dialog.moving`});compact=this.mediaQueries.matches(dsBreakpointDownQuery(`sm`));canResize=s(()=>this.resizable()&&!this.compact()&&!this.maximized(),{debugName:`dialog.canResize`});canMove=s(()=>this.movable()&&!this.compact()&&!this.maximized(),{debugName:`dialog.canMove`});canMaximize=s(()=>this.maximizable()&&!this.compact(),{debugName:`dialog.canMaximize`});appliedWidth=s(()=>{if(!(this.compact()||this.maximized()))return this.width()});appliedHeight=s(()=>{if(!(this.compact()||this.maximized()))return this.height()});appliedPosition=s(()=>this.compact()||this.maximized()?null:this.positionState());displayWidth=s(()=>Math.round(this.appliedWidth()??this.observedSize()?.width??this.minWidth()));displayHeight=s(()=>Math.round(this.appliedHeight()??this.observedSize()?.height??this.minHeight()));maxViewportWidth=s(()=>Math.max(this.minWidth(),Math.max(0,this.viewportSize().width-V)));maxViewportHeight=s(()=>Math.max(this.minHeight(),Math.max(0,this.viewportSize().height-V)));maximizeButtonLabel=s(()=>this.maximized()?this.restoreLabel():this.maximizeLabel(),{debugName:`dialog.maximizeButtonLabel`});maximizeButtonIcon=s(()=>this.maximized()?`minimize`:`maximize`,{debugName:`dialog.maximizeButtonIcon`});constructor(){x(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?(h(()=>this.resetInteractionState()),this.show(t)):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),u(f).onDestroy(()=>{this.detachObservers(),this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.overlayRef?.close(e)}startMove(e){if(!this.canMove()||e.button!==0||!e.isPrimary)return;let t=this.dialogElement();if(!t)return;e.preventDefault(),this.pinPosition();let n=t.getBoundingClientRect();t.setPointerCapture(e.pointerId),this.moveGesture={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,startLeft:n.left,startTop:n.top},this.moving.set(!0)}onMoveMove(e){let t=this.moveGesture;if(!t||t.pointerId!==e.pointerId)return;let n=this.dialogElement();if(!n)return;let r=n.getBoundingClientRect(),i=t.startLeft+(e.clientX-t.startX),a=t.startTop+(e.clientY-t.startY);this.positionState.set(this.clampPosition(i,a,r.width,r.height))}onMoveEnd(e){let t=this.moveGesture;if(!t||t.pointerId!==e.pointerId)return;let n=this.dialogElement();n?.isConnected&&n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId),this.moveGesture=null,this.moving.set(!1)}onBackdropClick(){this.closeOnBackdrop()&&this.close(`backdrop`)}onMaximizeToggle(){this.canMaximize()&&(this.cancelResize(),this.cancelMove(),this.positionState.set(null),this.maximized.update(e=>!e))}onResizeStart(e,t){if(!this.canResize()||e.button!==0||!e.isPrimary)return;let n=e.currentTarget,r=this.dialogElement();if(!(n instanceof HTMLElement)||!r)return;e.preventDefault(),n.focus({preventScroll:!0}),n.setPointerCapture(e.pointerId),this.pinPosition();let i=r.getBoundingClientRect();this.resizeGesture={pointerId:e.pointerId,direction:t,startX:e.clientX,startY:e.clientY,startWidth:i.width,startHeight:i.height,startLeft:i.left,startTop:i.top,handle:n},this.resizing.set(!0)}onResizeMove(e){let t=this.resizeGesture;if(!t||t.pointerId!==e.pointerId)return;let n=e.clientX-t.startX,r=e.clientY-t.startY,i=t.direction===`south`?t.startWidth:t.startWidth+n,a=t.direction===`east`?t.startHeight:t.startHeight+r,o=this.clampSize(i,a,{left:t.startLeft,top:t.startTop});this.width.set(o.width),this.height.set(o.height)}onResizeEnd(e){let t=this.resizeGesture;t&&t.pointerId===e.pointerId&&(t.handle.isConnected&&t.handle.hasPointerCapture(e.pointerId)&&t.handle.releasePointerCapture(e.pointerId),this.resizeGesture=null,this.resizing.set(!1),this.emitResized())}onResizeKeydown(e,t){if(!this.canResize())return;let n=this.dialogElement();if(!n)return;let r=t!==`south`,i=t!==`east`,a=e.shiftKey?48:B;this.pinPosition();let o=n.getBoundingClientRect(),s=this.width()??Math.round(o.width),c=this.height()??Math.round(o.height);switch(e.key){case`ArrowLeft`:if(!r)return;s-=a;break;case`ArrowRight`:if(!r)return;s+=a;break;case`ArrowUp`:if(!i)return;c-=a;break;case`ArrowDown`:if(!i)return;c+=a;break;case`Home`:r&&(s=this.minWidth()),i&&(c=this.minHeight());break;case`End`:r&&(s=this.maxViewportWidth()),i&&(c=this.maxViewportHeight());break;default:return}e.preventDefault();let l=this.clampSize(s,c);(l.width!==this.width()||l.height!==this.height())&&(this.width.set(l.width),this.height.set(l.height),this.emitResized())}show(e){let t=null;t=this.overlayService.openTemplate({template:e,modal:!0,zIndex:`modal`,closeOnEscape:this.closeOnEscape(),closeOnOutsidePointer:!1,density:this.size()??void 0,beforeClose:e=>this.allowClose(e),onClose:e=>{this.overlayRef===t&&(this.overlayRef=null,this.cancelResize(),this.cancelMove(),this.detachObservers(),h(()=>{this.resetInteractionState(),this.maximized()&&this.maximized.set(!1)}),this.open()&&this.open.set(!1),this.dismissed.emit(e),this.closed.emit())}}),this.overlayRef=t,this.attachObservers()}attachObservers(){let e=this.dialogElement();e&&typeof ResizeObserver<`u`&&(this.resizeObserver=new ResizeObserver(()=>{this.measureDialog(e)}),this.resizeObserver.observe(e),this.measureDialog(e));let t=this.document.defaultView;if(t){let update=()=>this.updateViewportSize();this.viewportListener=update,t.addEventListener(`resize`,update)}this.updateViewportSize()}detachObservers(){this.resizeObserver?.disconnect(),this.resizeObserver=null;let e=this.document.defaultView;e&&this.viewportListener&&e.removeEventListener(`resize`,this.viewportListener),this.viewportListener=null}measureDialog(e){let t=e.getBoundingClientRect();this.observedSize.set({width:Math.round(t.width),height:Math.round(t.height)})}updateViewportSize(){let e=this.document.defaultView,t=e?.innerWidth??this.document.documentElement.clientWidth,n=e?.innerHeight??this.document.documentElement.clientHeight;this.viewportSize.set({width:t,height:n})}dialogElement(){return this.overlayRef?.element.querySelector(`.ds-dialog`)??null}pinPosition(){if(this.positionState())return;let e=this.dialogElement()?.getBoundingClientRect();if(!e)return;let t=Math.round(e.width),n=Math.round(e.height);this.positionState.set({left:Math.round(e.left),top:Math.round(e.top)}),this.width()===void 0&&this.width.set(t),this.height()===void 0&&this.height.set(n)}clampPosition(e,t,n,r){let i=this.viewportSize(),a=Math.max(0,i.width-n),o=Math.max(0,i.height-r);return{left:Math.round(clamp(e,0,a)),top:Math.round(clamp(t,0,o))}}clampSize(e,t,n){let r=n??this.positionState()??{left:0,top:0},i=this.viewportSize(),a=i.width>0?Math.max(this.minWidth(),i.width-r.left-V):1/0,o=i.height>0?Math.max(this.minHeight(),i.height-r.top-V):1/0;return{width:Math.round(clamp(e,this.minWidth(),a)),height:Math.round(clamp(t,this.minHeight(),o))}}emitResized(){let e=this.width(),t=this.height();e!==void 0&&t!==void 0&&this.resized.emit({width:e,height:t})}allowClose(e){if(e===`programmatic`)return!0;let t=this.beforeClose();return!t||t(e)}cancelResize(){let e=this.resizeGesture;e?.handle.isConnected&&e.handle.hasPointerCapture(e.pointerId)&&e.handle.releasePointerCapture(e.pointerId),this.resizeGesture=null,this.resizing.set(!1)}cancelMove(){let e=this.moveGesture,t=this.dialogElement();e&&t?.isConnected&&t.hasPointerCapture(e.pointerId)&&t.releasePointerCapture(e.pointerId),this.moveGesture=null,this.moving.set(!1)}resetInteractionState(){this.positionState.set(null),this.observedSize.set(null),this.resizing.set(!1),this.resizeGesture=null,this.moving.set(!1),this.moveGesture=null}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:S,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:o,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:_,args:[`openChange`]}],heading:[{type:o,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:o,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],maxWidth:[{type:o,args:[{isSignal:!0,alias:`maxWidth`,required:!1}]}],role:[{type:o,args:[{isSignal:!0,alias:`role`,required:!1}]}],showClose:[{type:o,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:o,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],closeOnBackdrop:[{type:o,args:[{isSignal:!0,alias:`closeOnBackdrop`,required:!1}]}],closeOnEscape:[{type:o,args:[{isSignal:!0,alias:`closeOnEscape`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],resizable:[{type:o,args:[{isSignal:!0,alias:`resizable`,required:!1}]}],maximizable:[{type:o,args:[{isSignal:!0,alias:`maximizable`,required:!1}]}],initialWidth:[{type:o,args:[{isSignal:!0,alias:`initialWidth`,required:!1}]}],initialHeight:[{type:o,args:[{isSignal:!0,alias:`initialHeight`,required:!1}]}],minWidth:[{type:o,args:[{isSignal:!0,alias:`minWidth`,required:!1}]}],minHeight:[{type:o,args:[{isSignal:!0,alias:`minHeight`,required:!1}]}],fill:[{type:o,args:[{isSignal:!0,alias:`fill`,required:!1}]}],frameless:[{type:o,args:[{isSignal:!0,alias:`frameless`,required:!1}]}],movable:[{type:o,args:[{isSignal:!0,alias:`movable`,required:!1}]}],beforeClose:[{type:o,args:[{isSignal:!0,alias:`beforeClose`,required:!1}]}],maximizeLabel:[{type:o,args:[{isSignal:!0,alias:`maximizeLabel`,required:!1}]}],restoreLabel:[{type:o,args:[{isSignal:!0,alias:`restoreLabel`,required:!1}]}],resizeWidthLabel:[{type:o,args:[{isSignal:!0,alias:`resizeWidthLabel`,required:!1}]}],resizeHeightLabel:[{type:o,args:[{isSignal:!0,alias:`resizeHeightLabel`,required:!1}]}],resizeCornerLabel:[{type:o,args:[{isSignal:!0,alias:`resizeCornerLabel`,required:!1}]}],maximized:[{type:o,args:[{isSignal:!0,alias:`maximized`,required:!1}]},{type:_,args:[`maximizedChange`]}],closed:[{type:_,args:[`closed`]}],dismissed:[{type:_,args:[`dismissed`]}],resized:[{type:_,args:[`resized`]}],footer:[{type:w,args:[H,{isSignal:!0}]}],headerAction:[{type:w,args:[U,{isSignal:!0}]}]}},G=n([m({selector:`ds-dialog`,imports:[M,A,k],template:I,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[L]}),b(`design:paramtypes`,[])],G)})))()}export{init_dialog$1 as n,G as t};