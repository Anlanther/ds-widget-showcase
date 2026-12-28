import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,It as r,J as i,Mn as a,Nt as o,P as s,St as c,U as l,X as u,j as d,kn as f}from"./angular-platform-B6_R1CBT.js";import{n as p,t as m}from"./timer-CdUFm75k.js";import{n as h,t as g}from"./icon-button-DwsNiklU.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA=e((()=>{_=`@if (showCopy()) {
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
`})))()}var v;function init_wk_message_actions(){return(init_wk_message_actions=e((()=>{v=`:host{align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;display:flex}`})))()}var y;function init_wk_message_actions$1(){return(init_wk_message_actions$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtYWN0aW9ucy93ay1tZXNzYWdlLWFjdGlvbnMuaHRtbA(),init_wk_message_actions(),t(),m(),h(),y=class WkMessageActions{copiedTimer=null;messageId=d.required();content=d.required();feedback=d(void 0);copyLabel=d(`Copy message`);copiedLabel=d(`Copied`);thumbsUpLabel=d(`Good response`);thumbsDownLabel=d(`Bad response`);regenerateLabel=d(`Regenerate response`);showCopy=d(!0);showFeedback=d(!0);showRegenerate=d(!0);testId=d(void 0);feedbackSelected=s();regenerateRequested=s();copied=s();copiedState=r(!1);constructor(){o(c).onDestroy(()=>this.copiedTimer?.unsubscribe())}copy(){let e=globalThis.navigator?.clipboard;e?e.writeText(this.content()).then(()=>{this.markCopied(),this.copied.emit()}).catch(()=>void 0):this.copied.emit()}selectFeedback(e){this.feedbackSelected.emit(e)}regenerate(){this.regenerateRequested.emit()}markCopied(){this.copiedTimer?.unsubscribe(),this.copiedState.set(!0),this.copiedTimer=p(2e3).subscribe(()=>{this.copiedState.set(!1)})}static ctorParameters=()=>[];static propDecorators={messageId:[{type:i,args:[{isSignal:!0,alias:`messageId`,required:!0}]}],content:[{type:i,args:[{isSignal:!0,alias:`content`,required:!0}]}],feedback:[{type:i,args:[{isSignal:!0,alias:`feedback`,required:!1}]}],copyLabel:[{type:i,args:[{isSignal:!0,alias:`copyLabel`,required:!1}]}],copiedLabel:[{type:i,args:[{isSignal:!0,alias:`copiedLabel`,required:!1}]}],thumbsUpLabel:[{type:i,args:[{isSignal:!0,alias:`thumbsUpLabel`,required:!1}]}],thumbsDownLabel:[{type:i,args:[{isSignal:!0,alias:`thumbsDownLabel`,required:!1}]}],regenerateLabel:[{type:i,args:[{isSignal:!0,alias:`regenerateLabel`,required:!1}]}],showCopy:[{type:i,args:[{isSignal:!0,alias:`showCopy`,required:!1}]}],showFeedback:[{type:i,args:[{isSignal:!0,alias:`showFeedback`,required:!1}]}],showRegenerate:[{type:i,args:[{isSignal:!0,alias:`showRegenerate`,required:!1}]}],testId:[{type:i,args:[{isSignal:!0,alias:`testId`,required:!1}]}],feedbackSelected:[{type:u,args:[`feedbackSelected`]}],regenerateRequested:[{type:u,args:[`regenerateRequested`]}],copied:[{type:u,args:[`copied`]}]}},y=n([l({selector:`wk-message-actions`,imports:[g],template:_,host:{class:`wk-message-actions`,"[attr.data-test]":`testId() ?? null`},styles:[v]}),f(`design:paramtypes`,[])],y)})))()}export{init_wk_message_actions$1 as n,y as t};