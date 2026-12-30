import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,I as r,M as i,N as a,Pn as o,Q as s,Rt as c,X as l,jn as u,kn as d,wt as f}from"./angular-platform-BXBICozA.js";import{n as p,t as m}from"./timer-tyWVbckF.js";import{n as h,t as g}from"./icon-button-4glDuwj3.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA=e((()=>{_=`@if (showCopy()) {
<ds-icon-button
    icon="copy"
    size="sm"
    [label]="copiedState() ? copiedLabel() : copyLabel()"
    (clicked)="copy()"
/>
} @if (showFeedback()) {
<ds-icon-button
    icon="thumbs-up"
    size="sm"
    [label]="thumbsUpLabel()"
    [pressed]="feedback() === 'up'"
    (clicked)="selectFeedback('up')"
/>
<ds-icon-button
    icon="thumbs-down"
    size="sm"
    [label]="thumbsDownLabel()"
    [pressed]="feedback() === 'down'"
    (clicked)="selectFeedback('down')"
/>
} @if (showRegenerate()) {
<ds-icon-button
    icon="refresh"
    size="sm"
    [label]="regenerateLabel()"
    (clicked)="regenerate()"
/>
}
`})))()}var v;function init_wk_message_actions(){return(init_wk_message_actions=e((()=>{v=`:host{align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;display:flex}`})))()}var y;function init_wk_message_actions$1(){return(init_wk_message_actions$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA(),init_wk_message_actions(),i(),m(),h(),y=class WkMessageActions{copiedTimer=null;messageId=a.required();content=a.required();feedback=a(void 0);copyLabel=a(`Copy message`);copiedLabel=a(`Copied`);thumbsUpLabel=a(`Good response`);thumbsDownLabel=a(`Bad response`);regenerateLabel=a(`Regenerate response`);showCopy=a(!0);showFeedback=a(!0);showRegenerate=a(!0);testId=a(void 0);feedbackSelected=r();regenerateRequested=r();copied=r();copiedState=c(!1);constructor(){t(f).onDestroy(()=>this.copiedTimer?.unsubscribe())}copy(){let e=globalThis.navigator?.clipboard;e?e.writeText(this.content()).then(()=>{this.markCopied(),this.copied.emit()}).catch(()=>void 0):this.copied.emit()}selectFeedback(e){this.feedbackSelected.emit(e)}regenerate(){this.regenerateRequested.emit()}markCopied(){this.copiedTimer?.unsubscribe(),this.copiedState.set(!0),this.copiedTimer=p(2e3).subscribe(()=>{this.copiedState.set(!1)})}static ctorParameters=()=>[];static propDecorators={messageId:[{type:l,args:[{isSignal:!0,alias:`messageId`,required:!0}]}],content:[{type:l,args:[{isSignal:!0,alias:`content`,required:!0}]}],feedback:[{type:l,args:[{isSignal:!0,alias:`feedback`,required:!1}]}],copyLabel:[{type:l,args:[{isSignal:!0,alias:`copyLabel`,required:!1}]}],copiedLabel:[{type:l,args:[{isSignal:!0,alias:`copiedLabel`,required:!1}]}],thumbsUpLabel:[{type:l,args:[{isSignal:!0,alias:`thumbsUpLabel`,required:!1}]}],thumbsDownLabel:[{type:l,args:[{isSignal:!0,alias:`thumbsDownLabel`,required:!1}]}],regenerateLabel:[{type:l,args:[{isSignal:!0,alias:`regenerateLabel`,required:!1}]}],showCopy:[{type:l,args:[{isSignal:!0,alias:`showCopy`,required:!1}]}],showFeedback:[{type:l,args:[{isSignal:!0,alias:`showFeedback`,required:!1}]}],showRegenerate:[{type:l,args:[{isSignal:!0,alias:`showRegenerate`,required:!1}]}],testId:[{type:l,args:[{isSignal:!0,alias:`testId`,required:!1}]}],feedbackSelected:[{type:s,args:[`feedbackSelected`]}],regenerateRequested:[{type:s,args:[`regenerateRequested`]}],copied:[{type:s,args:[`copied`]}]}},y=d([n({selector:`wk-message-actions`,imports:[g],template:_,host:{class:`wk-message-actions`,"[attr.data-test]":`testId() ?? null`},styles:[v]}),u(`design:paramtypes`,[])],y)})))()}export{init_wk_message_actions$1 as n,y as t};