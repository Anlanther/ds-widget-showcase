import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,M as i,N as a,Pn as o,Q as s,X as c,jn as l,kn as u,z as d}from"./angular-platform-BXBICozA.js";import{n as f,t as p}from"./button-BrZs3S0a.js";import{n as m,t as h}from"./empty-state-BPJFUGCs.js";import{a as g,n as _,o as v,t as y}from"./interop-client-CfFPuhHh.js";import{n as b,t as x}from"./message-payloads-Dcv1VLL5.js";var S;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvaW5zdHJ1bWVudC9zcmMvbGliL2luc3RydW1lbnQtcGFuZWwvd2staW5zdHJ1bWVudC1wYW5lbC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvaW5zdHJ1bWVudC9zcmMvbGliL2luc3RydW1lbnQtcGFuZWwvd2staW5zdHJ1bWVudC1wYW5lbC5odG1s=e((()=>{S=`@if (selectedInstrumentId() === null) {
<ds-empty-state
    [attr.data-test]="testId('empty')"
    [fill]="true"
    [framed]="true"
    [icon]="emptyIcon()"
    [heading]="emptyHeading()"
    [description]="emptyDescription()"
/>
} @else if (loading()) {
<ds-empty-state
    [attr.data-test]="testId('loading')"
    [fill]="true"
    [framed]="true"
    [loading]="true"
    [heading]="loadingHeading()"
    [description]="loadingDescription()"
/>
} @else if (errorMessage()) {
<ds-empty-state
    [attr.data-test]="testId('error')"
    [fill]="true"
    [framed]="true"
    icon="alert-triangle"
    tone="danger"
    [heading]="errorHeading()"
    [description]="errorMessage() ?? ''"
>
    <ds-button
        variant="secondary"
        size="sm"
        [attr.data-test]="testId('retry')"
        (clicked)="requestRetry()"
    >
        {{ retryLabel() }}
    </ds-button>
</ds-empty-state>
} @else {
<ng-content />
}
`})))()}var C;function init_wk_instrument_panel(){return(init_wk_instrument_panel=e((()=>{C=`:host{display:contents}`})))()}var w;function init_wk_instrument_panel$1(){return(init_wk_instrument_panel$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvaW5zdHJ1bWVudC9zcmMvbGliL2luc3RydW1lbnQtcGFuZWwvd2staW5zdHJ1bWVudC1wYW5lbC5odG1s(),init_wk_instrument_panel(),i(),f(),m(),v(),y(),x(),w=class WkInstrumentPanel{identity=a.required();selectedInstrumentId=t(null);loading=a(!1);errorMessage=a(null);emptyIcon=a(`target`);emptyHeading=a(`No instrument selected`);emptyDescription=a.required();loadingHeading=a(`Loading`);loadingDescription=a(`Resolving the selected instrument...`);errorHeading=a(`Selected instrument unavailable`);retryLabel=a(`Retry`);testIdPrefix=a(``);retry=r();interop=_({appId:d(()=>this.identity().appId()),workspaceId:d(()=>this.identity().workspaceId()),widgetId:d(()=>this.identity().widgetId())});constructor(){this.interop.subscribe(g.ResearchInstrumentSelected,e=>{b(e.payload)&&this.selectedInstrumentId.set(e.payload.instrumentId)})}testId(e){let t=this.testIdPrefix();return t?`${t}-${e}`:null}requestRetry(){this.retry.emit()}static ctorParameters=()=>[];static propDecorators={identity:[{type:c,args:[{isSignal:!0,alias:`identity`,required:!0}]}],selectedInstrumentId:[{type:c,args:[{isSignal:!0,alias:`selectedInstrumentId`,required:!1}]},{type:s,args:[`selectedInstrumentIdChange`]}],loading:[{type:c,args:[{isSignal:!0,alias:`loading`,required:!1}]}],errorMessage:[{type:c,args:[{isSignal:!0,alias:`errorMessage`,required:!1}]}],emptyIcon:[{type:c,args:[{isSignal:!0,alias:`emptyIcon`,required:!1}]}],emptyHeading:[{type:c,args:[{isSignal:!0,alias:`emptyHeading`,required:!1}]}],emptyDescription:[{type:c,args:[{isSignal:!0,alias:`emptyDescription`,required:!0}]}],loadingHeading:[{type:c,args:[{isSignal:!0,alias:`loadingHeading`,required:!1}]}],loadingDescription:[{type:c,args:[{isSignal:!0,alias:`loadingDescription`,required:!1}]}],errorHeading:[{type:c,args:[{isSignal:!0,alias:`errorHeading`,required:!1}]}],retryLabel:[{type:c,args:[{isSignal:!0,alias:`retryLabel`,required:!1}]}],testIdPrefix:[{type:c,args:[{isSignal:!0,alias:`testIdPrefix`,required:!1}]}],retry:[{type:s,args:[`retry`]}]}},w=u([n({selector:`wk-instrument-panel`,imports:[p,h],template:S,host:{class:`wk-instrument-panel`},styles:[C]}),l(`design:paramtypes`,[])],w)})))()}export{init_wk_instrument_panel$1 as n,w as t};