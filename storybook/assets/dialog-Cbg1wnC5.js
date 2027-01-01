import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,Ct as n,D as r,F as i,Ft as a,G as o,I as s,In as c,K as l,L as u,M as d,N as f,Nn as p,Q as m,Rt as h,U as g,V as _,X as v,jn as y,jt as b,p as x,wt as S,x as C,z as w}from"./angular-platform-DAXuvqrY.js";import{n as T,t as E}from"./media-query.service-HNJ0CwOu.js";import{n as D,t as O}from"./icon-button-DVknEHWm.js";import{n as k,r as A,t as j}from"./header-BmX2hWGN.js";import{n as M,t as N}from"./overlay.service-BILAcMQu.js";function dsBreakpointDownQuery(e){return`(max-width: ${P[e]}px)`}var P;function init_breakpoints(){return(init_breakpoints=e((()=>{P={sm:520,md:720,lg:900}})))()}var F;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw=e((()=>{F=`<ng-template #overlayTemplate>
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
        (pointermove)="interaction.move($event)"
        (pointerup)="interaction.endMove($event)"
        (pointercancel)="interaction.endMove($event)"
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
        <ds-dialog-header
            [heading]="heading()"
            [description]="description()"
            [headingId]="headingId"
            [descriptionId]="descriptionId"
            [hasHeaderAction]="headerAction() !== undefined"
            [canMaximize]="canMaximize()"
            [maximized]="maximized()"
            [maximizeLabel]="maximizeLabel()"
            [restoreLabel]="restoreLabel()"
            [showClose]="showClose()"
            [closeLabel]="closeLabel()"
            (maximizeToggled)="onMaximizeToggle()"
            (closeRequested)="close('close')"
        >
            <ng-content select="[dsDialogHeaderAction]" />
        </ds-dialog-header>
        }

        <div class="ds-dialog__body">
            <ng-content />
        </div>

        @if (footer()) {
        <footer class="ds-dialog__footer">
            <ng-content select="[dsDialogFooter]" />
        </footer>
        } @if (canResize()) {
        <ds-dialog-resize-handles
            [minWidth]="minWidth()"
            [minHeight]="minHeight()"
            [maxWidth]="maxViewportWidth()"
            [maxHeight]="maxViewportHeight()"
            [displayWidth]="displayWidth()"
            [displayHeight]="displayHeight()"
            [widthLabel]="resizeWidthLabel()"
            [heightLabel]="resizeHeightLabel()"
            [cornerLabel]="resizeCornerLabel()"
            (resizeStart)="interaction.startResize($event)"
            (resizeMove)="interaction.resize($event)"
            (resizeEnd)="interaction.endResize($event)"
            (resizeKeydown)="interaction.resizeKeydown($event)"
        />
        }
    </div>
</ng-template>
`})))()}var I;function init_dialog(){return(init_dialog=e((()=>{I=`:host{display:contents}.ds-dialog__backdrop{background:var(--ds-color-overlay);animation:ds-dialog-backdrop-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);position:fixed;inset:0}.ds-dialog{width:calc(100vw - var(--ds-space-8) * 2);max-width:var(--ds-dialog-max-width,calc(var(--ds-size-base) * 26));max-height:calc(100vh - var(--ds-space-8) * 2);flex-direction:column;display:flex;position:fixed;top:50%;left:50%}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-8) * 2)}}.ds-dialog{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-lg);font-family:var(--ds-font-family);animation:ds-dialog-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);transform:translate(-50%,-50%)}.ds-dialog:focus{outline:none}.ds-dialog:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}.ds-dialog--resizable,.ds-dialog--maximizable{max-width:calc(100vw - var(--ds-space-8) * 2);max-height:calc(100vh - var(--ds-space-8) * 2)}@supports (height:100dvh){.ds-dialog--resizable,.ds-dialog--maximizable{max-height:calc(100dvh - var(--ds-space-8) * 2)}}.ds-dialog--positioned{max-width:none;max-height:none;transform:none}.ds-dialog--maximized{top:var(--ds-space-4);left:var(--ds-space-4);right:var(--ds-space-4);bottom:var(--ds-space-4);width:auto;max-width:none;height:auto;max-height:none;transform:none}.ds-dialog--resizing,.ds-dialog--moving{-webkit-user-select:none;user-select:none}.ds-dialog--frameless{box-shadow:none;background:0 0;border:none}.ds-dialog--frameless .ds-dialog__body{padding:0;overflow:hidden}.ds-dialog--fill .ds-dialog__body{flex-direction:column;padding:0;display:flex;overflow:hidden}@keyframes ds-dialog-backdrop-in{0%{opacity:0}to{opacity:1}}@keyframes ds-dialog-in{0%{opacity:0;transform:translate(-50%,-48%)scale(.98)}to{opacity:1;transform:translate(-50%,-50%)scale(1)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}.ds-dialog__body{min-height:0;padding:var(--ds-card-padding);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex:1;overflow:auto}.ds-dialog__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-4) var(--ds-card-padding);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}@media (width<=520px){.ds-dialog{width:100%;max-width:none;max-height:calc(100vh - var(--ds-space-6));inset:auto 0 0}@supports (height:100dvh){.ds-dialog{max-height:calc(100dvh - var(--ds-space-6))}}.ds-dialog{border-radius:var(--ds-radius-lg) var(--ds-radius-lg) 0 0;animation:ds-dialog-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);border-bottom:none;transform:none}.ds-dialog--resizable,.ds-dialog--maximizable{width:100%;max-width:none;height:auto}.ds-dialog--maximized{width:100%;max-width:none;height:auto;max-height:calc(100vh - var(--ds-space-6));inset:auto 0 0}@supports (height:100dvh){.ds-dialog--maximized{max-height:calc(100dvh - var(--ds-space-6))}}.ds-dialog--maximized{animation:ds-dialog-sheet-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);transform:none}.ds-dialog__footer{padding-bottom:calc(var(--ds-space-4) + env(safe-area-inset-bottom,0px))}}@keyframes ds-dialog-sheet-in{0%{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-dialog__backdrop,.ds-dialog{animation:none}}`})))()}var L;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctaGVhZGVyL2RpYWxvZy1oZWFkZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctaGVhZGVyL2RpYWxvZy1oZWFkZXIuaHRtbA=e((()=>{L=`<header class="ds-dialog__header">
    <ds-header
        [heading]="heading()"
        [headingId]="headingId()"
        [subtitle]="description()"
        [subtitleId]="descriptionId()"
        headingSize="xl"
        subtitleSize="md"
        [gap]="4"
    >
        @if (hasHeaderAction()) {
        <div dsHeaderAction class="ds-dialog__header-actions">
            <ng-content select="[dsDialogHeaderAction]" />
        </div>
        } @if (canMaximize()) {
        <ds-icon-button
            dsHeaderAction
            [icon]="maximizeButtonIcon()"
            [label]="maximizeButtonLabel()"
            shape="circle"
            (clicked)="maximizeToggled.emit()"
        />
        } @if (showClose()) {
        <ds-icon-button
            dsHeaderAction
            icon="x"
            [label]="closeLabel()"
            shape="circle"
            (clicked)="closeRequested.emit()"
        />
        }
    </ds-header>
</header>
`})))()}var R;function init_dialog_header(){return(init_dialog_header=e((()=>{R=`:host{display:contents}.ds-dialog__header{padding:var(--ds-card-padding);border-bottom:1px solid var(--ds-color-border)}.ds-dialog__header-actions{align-items:center;gap:var(--ds-space-2);display:inline-flex}`})))()}var z;function init_dialog_header$1(){return(init_dialog_header$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctaGVhZGVyL2RpYWxvZy1oZWFkZXIuaHRtbA(),init_dialog_header(),d(),A(),D(),z=class DsDialogHeader{heading=f(void 0);description=f(void 0);headingId=f.required();descriptionId=f.required();hasHeaderAction=f(!1);canMaximize=f(!1);maximized=f(!1);maximizeLabel=f(`Maximize dialog`);restoreLabel=f(`Restore dialog`);showClose=f(!0);closeLabel=f(`Close dialog`);maximizeToggled=s();closeRequested=s();maximizeButtonLabel=w(()=>this.maximized()?this.restoreLabel():this.maximizeLabel(),{debugName:`dialog.maximizeButtonLabel`});maximizeButtonIcon=w(()=>this.maximized()?`minimize`:`maximize`,{debugName:`dialog.maximizeButtonIcon`});static propDecorators={heading:[{type:v,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:v,args:[{isSignal:!0,alias:`description`,required:!1}]}],headingId:[{type:v,args:[{isSignal:!0,alias:`headingId`,required:!0}]}],descriptionId:[{type:v,args:[{isSignal:!0,alias:`descriptionId`,required:!0}]}],hasHeaderAction:[{type:v,args:[{isSignal:!0,alias:`hasHeaderAction`,required:!1}]}],canMaximize:[{type:v,args:[{isSignal:!0,alias:`canMaximize`,required:!1}]}],maximized:[{type:v,args:[{isSignal:!0,alias:`maximized`,required:!1}]}],maximizeLabel:[{type:v,args:[{isSignal:!0,alias:`maximizeLabel`,required:!1}]}],restoreLabel:[{type:v,args:[{isSignal:!0,alias:`restoreLabel`,required:!1}]}],showClose:[{type:v,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:v,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],maximizeToggled:[{type:m,args:[`maximizeToggled`]}],closeRequested:[{type:m,args:[`closeRequested`]}]}},z=y([o({selector:`ds-dialog-header`,imports:[j,k,O],template:L,styles:[R]})],z)})))()}var B;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctcmVzaXplLWhhbmRsZXMvZGlhbG9nLXJlc2l6ZS1oYW5kbGVzLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctcmVzaXplLWhhbmRsZXMvZGlhbG9nLXJlc2l6ZS1oYW5kbGVzLmh0bWw=e((()=>{B=`<div
    class="ds-dialog__resize ds-dialog__resize--east"
    role="separator"
    aria-orientation="vertical"
    [attr.aria-label]="widthLabel()"
    [attr.aria-valuemin]="minWidth()"
    [attr.aria-valuemax]="maxWidth()"
    [attr.aria-valuenow]="displayWidth()"
    [attr.aria-valuetext]="displayWidth() + ' pixels'"
    tabindex="0"
    (pointerdown)="onResizeStart($event, 'east')"
    (pointermove)="resizeMove.emit($event)"
    (pointerup)="resizeEnd.emit($event)"
    (pointercancel)="resizeEnd.emit($event)"
    (keydown)="onResizeKeydown($event, 'east')"
></div>
<div
    class="ds-dialog__resize ds-dialog__resize--south"
    role="separator"
    aria-orientation="horizontal"
    [attr.aria-label]="heightLabel()"
    [attr.aria-valuemin]="minHeight()"
    [attr.aria-valuemax]="maxHeight()"
    [attr.aria-valuenow]="displayHeight()"
    [attr.aria-valuetext]="displayHeight() + ' pixels'"
    tabindex="0"
    (pointerdown)="onResizeStart($event, 'south')"
    (pointermove)="resizeMove.emit($event)"
    (pointerup)="resizeEnd.emit($event)"
    (pointercancel)="resizeEnd.emit($event)"
    (keydown)="onResizeKeydown($event, 'south')"
></div>
<div
    class="ds-dialog__resize ds-dialog__resize--corner"
    role="separator"
    aria-orientation="vertical"
    [attr.aria-label]="cornerLabel()"
    [attr.aria-valuemin]="minWidth()"
    [attr.aria-valuemax]="maxWidth()"
    [attr.aria-valuenow]="displayWidth()"
    [attr.aria-valuetext]="
        displayWidth() + ' by ' + displayHeight() + ' pixels'
    "
    tabindex="0"
    (pointerdown)="onResizeStart($event, 'corner')"
    (pointermove)="resizeMove.emit($event)"
    (pointerup)="resizeEnd.emit($event)"
    (pointercancel)="resizeEnd.emit($event)"
    (keydown)="onResizeKeydown($event, 'corner')"
></div>
`})))()}var V;function init_dialog_resize_handles(){return(init_dialog_resize_handles=e((()=>{V=`:host{display:contents}.ds-dialog__resize{z-index:1;touch-action:none;background:0 0;position:absolute}@media (pointer:coarse){.ds-dialog__resize:after{content:"";width:var(--ds-touch-target-min);height:var(--ds-touch-target-min);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}}.ds-dialog__resize:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px}.ds-dialog__resize--east{top:0;right:0;bottom:var(--ds-space-5);width:var(--ds-space-4);cursor:ew-resize}.ds-dialog__resize--south{right:var(--ds-space-5);height:var(--ds-space-4);cursor:ns-resize;bottom:0;left:0}.ds-dialog__resize--corner{width:var(--ds-space-5);height:var(--ds-space-5);cursor:nwse-resize;bottom:0;right:0}.ds-dialog__resize--corner:before{content:"";right:var(--ds-space-1);bottom:var(--ds-space-1);width:var(--ds-space-4);height:var(--ds-space-4);border-right:2px solid var(--ds-color-text-muted);border-bottom:2px solid var(--ds-color-text-muted);opacity:.6;pointer-events:none;border-end-end-radius:var(--ds-radius-sm);position:absolute}`})))()}var H;function init_dialog_resize_handles$1(){return(init_dialog_resize_handles$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvY29tcG9uZW50cy9kaWFsb2ctcmVzaXplLWhhbmRsZXMvZGlhbG9nLXJlc2l6ZS1oYW5kbGVzLmh0bWw(),init_dialog_resize_handles(),d(),H=class DsDialogResizeHandles{minWidth=f.required();minHeight=f.required();maxWidth=f.required();maxHeight=f.required();displayWidth=f.required();displayHeight=f.required();widthLabel=f.required();heightLabel=f.required();cornerLabel=f.required();resizeStart=s();resizeMove=s();resizeEnd=s();resizeKeydown=s();onResizeStart(e,t){let n=e.currentTarget;n instanceof HTMLElement&&this.resizeStart.emit({event:e,direction:t,handle:n})}onResizeKeydown(e,t){this.resizeKeydown.emit({event:e,direction:t})}static propDecorators={minWidth:[{type:v,args:[{isSignal:!0,alias:`minWidth`,required:!0}]}],minHeight:[{type:v,args:[{isSignal:!0,alias:`minHeight`,required:!0}]}],maxWidth:[{type:v,args:[{isSignal:!0,alias:`maxWidth`,required:!0}]}],maxHeight:[{type:v,args:[{isSignal:!0,alias:`maxHeight`,required:!0}]}],displayWidth:[{type:v,args:[{isSignal:!0,alias:`displayWidth`,required:!0}]}],displayHeight:[{type:v,args:[{isSignal:!0,alias:`displayHeight`,required:!0}]}],widthLabel:[{type:v,args:[{isSignal:!0,alias:`widthLabel`,required:!0}]}],heightLabel:[{type:v,args:[{isSignal:!0,alias:`heightLabel`,required:!0}]}],cornerLabel:[{type:v,args:[{isSignal:!0,alias:`cornerLabel`,required:!0}]}],resizeStart:[{type:m,args:[`resizeStart`]}],resizeMove:[{type:m,args:[`resizeMove`]}],resizeEnd:[{type:m,args:[`resizeEnd`]}],resizeKeydown:[{type:m,args:[`resizeKeydown`]}]}},H=y([o({selector:`ds-dialog-resize-handles`,template:B,styles:[V]})],H)})))()}var U,W;function init_dialog_directives(){return(init_dialog_directives=e((()=>{c(),d(),U=class DsDialogFooter{},U=y([l({selector:`[dsDialogFooter]`})],U),W=class DsDialogHeaderAction{},W=y([l({selector:`[dsDialogHeaderAction]`})],W)})))()}function normalizeDimension(e){return typeof e==`number`&&Number.isFinite(e)&&e>0?Math.round(e):void 0}function clamp(e,t,n){return n<t?t:Math.min(Math.max(e,t),n)}function clampDialogPosition(e,t,n,r,i){let a=Math.max(0,i.width-n),o=Math.max(0,i.height-r);return{left:Math.round(clamp(e,0,a)),top:Math.round(clamp(t,0,o))}}function clampDialogSize(e,t,n,r,i,a){let o=a??{left:0,top:0},s=i.width>0?Math.max(n,i.width-o.left-8):1/0,c=i.height>0?Math.max(r,i.height-o.top-8):1/0;return{width:Math.round(clamp(e,n,s)),height:Math.round(clamp(t,r,c))}}function pinnedDialogGeometry(e,t,n){return{position:{left:Math.round(e.left),top:Math.round(e.top)},width:t??Math.round(e.width),height:n??Math.round(e.height)}}function keyboardResizeSize(e,t,n,r,i,a,o,s,c,l){let u=t?48:G,d=n,f=r;switch(e){case`ArrowLeft`:if(!i)return null;d-=u;break;case`ArrowRight`:if(!i)return null;d+=u;break;case`ArrowUp`:if(!a)return null;f-=u;break;case`ArrowDown`:if(!a)return null;f+=u;break;case`Home`:i&&(d=o),a&&(f=s);break;case`End`:i&&(d=c),a&&(f=l);break;default:return null}return{width:d,height:f}}var G;function init_dialog_utils(){return(init_dialog_utils=e((()=>{G=16})))()}var DsDialogInteraction;function init_dialog_interaction(){return(init_dialog_interaction=e((()=>{d(),init_dialog_utils(),DsDialogInteraction=class{host;resizing=h(!1,{debugName:`dialog.resizing`});moving=h(!1,{debugName:`dialog.moving`});resizeGesture=null;moveGesture=null;constructor(e){this.host=e}startMove(e){if(!this.host.canMove()||e.button!==0||!e.isPrimary)return;let t=this.host.dialogElement();if(!t)return;e.preventDefault(),this.pinPosition();let n=t.getBoundingClientRect();t.setPointerCapture(e.pointerId),this.moveGesture={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,startLeft:n.left,startTop:n.top},this.moving.set(!0)}move(e){let t=this.moveGesture;if(!t||t.pointerId!==e.pointerId)return;let n=this.host.dialogElement();if(!n)return;let r=n.getBoundingClientRect(),i=t.startLeft+(e.clientX-t.startX),a=t.startTop+(e.clientY-t.startY);this.host.position.set(clampDialogPosition(i,a,r.width,r.height,this.host.viewport()))}endMove(e){let t=this.moveGesture;if(!t||t.pointerId!==e.pointerId)return;let n=this.host.dialogElement();n?.isConnected&&n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId),this.moveGesture=null,this.moving.set(!1)}startResize(e){let{event:t,direction:n,handle:r}=e;if(!this.host.canResize()||t.button!==0||!t.isPrimary)return;let i=this.host.dialogElement();if(!i)return;t.preventDefault(),r.focus({preventScroll:!0}),r.setPointerCapture(t.pointerId),this.pinPosition();let a=i.getBoundingClientRect();this.resizeGesture={pointerId:t.pointerId,direction:n,startX:t.clientX,startY:t.clientY,startWidth:a.width,startHeight:a.height,startLeft:a.left,startTop:a.top,handle:r},this.resizing.set(!0)}resize(e){let t=this.resizeGesture;if(!t||t.pointerId!==e.pointerId)return;let n=e.clientX-t.startX,r=e.clientY-t.startY,i=t.direction===`south`?t.startWidth:t.startWidth+n,a=t.direction===`east`?t.startHeight:t.startHeight+r,o=this.clampSize(i,a,{left:t.startLeft,top:t.startTop});this.host.width.set(o.width),this.host.height.set(o.height)}endResize(e){let t=this.resizeGesture;t&&t.pointerId===e.pointerId&&(t.handle.isConnected&&t.handle.hasPointerCapture(e.pointerId)&&t.handle.releasePointerCapture(e.pointerId),this.resizeGesture=null,this.resizing.set(!1),this.emitResized())}resizeKeydown(e){let{event:t,direction:n}=e;if(!this.host.canResize())return;let r=this.host.dialogElement();if(!r)return;this.pinPosition();let i=r.getBoundingClientRect(),a=keyboardResizeSize(t.key,t.shiftKey,this.host.width()??Math.round(i.width),this.host.height()??Math.round(i.height),n!==`south`,n!==`east`,this.host.minWidth(),this.host.minHeight(),this.host.maxViewportWidth(),this.host.maxViewportHeight());if(!a)return;t.preventDefault();let o=this.clampSize(a.width,a.height);(o.width!==this.host.width()||o.height!==this.host.height())&&(this.host.width.set(o.width),this.host.height.set(o.height),this.emitResized())}cancelResize(){let e=this.resizeGesture;e?.handle.isConnected&&e.handle.hasPointerCapture(e.pointerId)&&e.handle.releasePointerCapture(e.pointerId),this.resizeGesture=null,this.resizing.set(!1)}cancelMove(){let e=this.moveGesture,t=this.host.dialogElement();e&&t?.isConnected&&t.hasPointerCapture(e.pointerId)&&t.releasePointerCapture(e.pointerId),this.moveGesture=null,this.moving.set(!1)}reset(){this.cancelResize(),this.cancelMove()}pinPosition(){if(this.host.position())return;let e=this.host.dialogElement();if(!e)return;let t=pinnedDialogGeometry(e.getBoundingClientRect(),this.host.width(),this.host.height());this.host.position.set(t.position),this.host.width.set(t.width),this.host.height.set(t.height)}clampSize(e,t,n){return clampDialogSize(e,t,this.host.minWidth(),this.host.minHeight(),this.host.viewport(),n??this.host.position())}emitResized(){let e=this.host.width(),t=this.host.height();e!==void 0&&t!==void 0&&this.host.resized({width:e,height:t})}}})))()}var DsDialogMetrics;function init_dialog_metrics(){return(init_dialog_metrics=e((()=>{d(),DsDialogMetrics=class{document;observedSize=h(null,{debugName:`dialog.observedSize`});viewportSize=h({width:0,height:0},{debugName:`dialog.viewportSize`});resizeObserver=null;viewportListener=null;constructor(e){this.document=e}attach(e){e&&typeof ResizeObserver<`u`&&(this.resizeObserver=new ResizeObserver(()=>{this.measure(e)}),this.resizeObserver.observe(e),this.measure(e));let t=this.document.defaultView;if(t){let update=()=>this.updateViewportSize();this.viewportListener=update,t.addEventListener(`resize`,update)}this.updateViewportSize()}detach(){this.resizeObserver?.disconnect(),this.resizeObserver=null;let e=this.document.defaultView;e&&this.viewportListener&&e.removeEventListener(`resize`,this.viewportListener),this.viewportListener=null}measure(e){let t=e.getBoundingClientRect();this.observedSize.set({width:Math.round(t.width),height:Math.round(t.height)})}updateViewportSize(){let e=this.document.defaultView,t=e?.innerWidth??this.document.documentElement.clientWidth,n=e?.innerHeight??this.document.documentElement.clientHeight;this.viewportSize.set({width:t,height:n})}}})))()}var K,q;function init_dialog$1(){return(init_dialog$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9kaWFsb2cvZGlhbG9nLmh0bWw(),init_dialog(),x(),d(),init_breakpoints(),T(),M(),init_dialog_header$1(),init_dialog_resize_handles$1(),init_dialog_directives(),init_dialog_interaction(),init_dialog_metrics(),init_dialog_utils(),K=0,q=class DsDialog{overlayService=a(N);mediaQueries=a(E);templateRef=u(`overlayTemplate`);fallbackId=`ds-dialog-${++K}`;metrics=new DsDialogMetrics(a(n));overlayRef=null;open=i(!1);heading=f(void 0);description=f(void 0);size=f(void 0);maxWidth=f(void 0);role=f(`dialog`);showClose=f(!0);closeLabel=f(`Close dialog`);closeOnBackdrop=f(!0);closeOnEscape=f(!0);ariaLabel=f(void 0);resizable=f(!1);maximizable=f(!1);initialWidth=f(void 0);initialHeight=f(void 0);minWidth=f(320);minHeight=f(240);fill=f(!1);frameless=f(!1);movable=f(!1);beforeClose=f(void 0);maximizeLabel=f(`Maximize dialog`);restoreLabel=f(`Restore dialog`);resizeWidthLabel=f(`Resize dialog width`);resizeHeightLabel=f(`Resize dialog height`);resizeCornerLabel=f(`Resize dialog width and height`);maximized=i(!1);closed=s();dismissed=s();resized=s();headingId=`${this.fallbackId}-heading`;descriptionId=`${this.fallbackId}-description`;footer=r(U);headerAction=r(W);width=_({source:w(()=>normalizeDimension(this.initialWidth())),computation:e=>e,debugName:`dialog.width`});height=_({source:w(()=>normalizeDimension(this.initialHeight())),computation:e=>e,debugName:`dialog.height`});positionState=h(null,{debugName:`dialog.position`});compact=this.mediaQueries.matches(dsBreakpointDownQuery(`sm`));canResize=w(()=>this.resizable()&&!this.compact()&&!this.maximized(),{debugName:`dialog.canResize`});canMove=w(()=>this.movable()&&!this.compact()&&!this.maximized(),{debugName:`dialog.canMove`});canMaximize=w(()=>this.maximizable()&&!this.compact(),{debugName:`dialog.canMaximize`});appliedWidth=w(()=>{if(!(this.compact()||this.maximized()))return this.width()});appliedHeight=w(()=>{if(!(this.compact()||this.maximized()))return this.height()});appliedPosition=w(()=>this.compact()||this.maximized()?null:this.positionState());displayWidth=w(()=>Math.round(this.appliedWidth()??this.metrics.observedSize()?.width??this.minWidth()));displayHeight=w(()=>Math.round(this.appliedHeight()??this.metrics.observedSize()?.height??this.minHeight()));maxViewportWidth=w(()=>Math.max(this.minWidth(),Math.max(0,this.metrics.viewportSize().width-8)));maxViewportHeight=w(()=>Math.max(this.minHeight(),Math.max(0,this.metrics.viewportSize().height-8)));interaction=new DsDialogInteraction({dialogElement:()=>this.dialogElement(),canMove:this.canMove,canResize:this.canResize,width:this.width,height:this.height,position:this.positionState,viewport:this.metrics.viewportSize,minWidth:this.minWidth,minHeight:this.minHeight,maxViewportWidth:this.maxViewportWidth,maxViewportHeight:this.maxViewportHeight,resized:e=>this.resized.emit(e)});resizing=this.interaction.resizing;moving=this.interaction.moving;constructor(){b(()=>{let e=this.open(),t=this.templateRef();e&&t&&!this.overlayRef?(g(()=>this.resetInteractionState()),this.show(t)):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),a(S).onDestroy(()=>{this.metrics.detach(),this.overlayRef?.close(`programmatic`),this.overlayRef=null})}close(e=`programmatic`){this.overlayRef?.close(e)}startMove(e){this.interaction.startMove(e)}onBackdropClick(){this.closeOnBackdrop()&&this.close(`backdrop`)}onMaximizeToggle(){this.canMaximize()&&(this.interaction.cancelResize(),this.interaction.cancelMove(),this.positionState.set(null),this.maximized.update(e=>!e))}show(e){let t=null;t=this.overlayService.openTemplate({template:e,modal:!0,zIndex:`modal`,closeOnEscape:this.closeOnEscape(),closeOnOutsidePointer:!1,density:this.size()??void 0,beforeClose:e=>this.allowClose(e),onClose:e=>{this.overlayRef===t&&(this.overlayRef=null,this.interaction.cancelResize(),this.interaction.cancelMove(),this.metrics.detach(),g(()=>{this.resetInteractionState(),this.maximized()&&this.maximized.set(!1)}),this.open()&&this.open.set(!1),this.dismissed.emit(e),this.closed.emit())}}),this.overlayRef=t,this.metrics.attach(this.dialogElement())}dialogElement(){return this.overlayRef?.element.querySelector(`.ds-dialog`)??null}allowClose(e){if(e===`programmatic`)return!0;let t=this.beforeClose();return!t||t(e)}resetInteractionState(){this.positionState.set(null),this.metrics.observedSize.set(null),this.interaction.reset()}static ctorParameters=()=>[];static propDecorators={templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],open:[{type:v,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:m,args:[`openChange`]}],heading:[{type:v,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:v,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:v,args:[{isSignal:!0,alias:`size`,required:!1}]}],maxWidth:[{type:v,args:[{isSignal:!0,alias:`maxWidth`,required:!1}]}],role:[{type:v,args:[{isSignal:!0,alias:`role`,required:!1}]}],showClose:[{type:v,args:[{isSignal:!0,alias:`showClose`,required:!1}]}],closeLabel:[{type:v,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],closeOnBackdrop:[{type:v,args:[{isSignal:!0,alias:`closeOnBackdrop`,required:!1}]}],closeOnEscape:[{type:v,args:[{isSignal:!0,alias:`closeOnEscape`,required:!1}]}],ariaLabel:[{type:v,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],resizable:[{type:v,args:[{isSignal:!0,alias:`resizable`,required:!1}]}],maximizable:[{type:v,args:[{isSignal:!0,alias:`maximizable`,required:!1}]}],initialWidth:[{type:v,args:[{isSignal:!0,alias:`initialWidth`,required:!1}]}],initialHeight:[{type:v,args:[{isSignal:!0,alias:`initialHeight`,required:!1}]}],minWidth:[{type:v,args:[{isSignal:!0,alias:`minWidth`,required:!1}]}],minHeight:[{type:v,args:[{isSignal:!0,alias:`minHeight`,required:!1}]}],fill:[{type:v,args:[{isSignal:!0,alias:`fill`,required:!1}]}],frameless:[{type:v,args:[{isSignal:!0,alias:`frameless`,required:!1}]}],movable:[{type:v,args:[{isSignal:!0,alias:`movable`,required:!1}]}],beforeClose:[{type:v,args:[{isSignal:!0,alias:`beforeClose`,required:!1}]}],maximizeLabel:[{type:v,args:[{isSignal:!0,alias:`maximizeLabel`,required:!1}]}],restoreLabel:[{type:v,args:[{isSignal:!0,alias:`restoreLabel`,required:!1}]}],resizeWidthLabel:[{type:v,args:[{isSignal:!0,alias:`resizeWidthLabel`,required:!1}]}],resizeHeightLabel:[{type:v,args:[{isSignal:!0,alias:`resizeHeightLabel`,required:!1}]}],resizeCornerLabel:[{type:v,args:[{isSignal:!0,alias:`resizeCornerLabel`,required:!1}]}],maximized:[{type:v,args:[{isSignal:!0,alias:`maximized`,required:!1}]},{type:m,args:[`maximizedChange`]}],closed:[{type:m,args:[`closed`]}],dismissed:[{type:m,args:[`dismissed`]}],resized:[{type:m,args:[`resized`]}],footer:[{type:C,args:[U,{isSignal:!0}]}],headerAction:[{type:C,args:[W,{isSignal:!0}]}]}},q=y([o({selector:`ds-dialog`,imports:[z,H],template:F,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[I]}),p(`design:paramtypes`,[])],q)})))()}export{init_dialog$1 as n,q as t};