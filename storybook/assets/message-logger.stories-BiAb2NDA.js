import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as ee,M as te,N as ne,Nn as re,Rt as ie,X as ae,jn as n,z as r}from"./angular-platform-DAXuvqrY.js";import{n as i,t as a}from"./button-lU-jj0SM.js";import{n as o,t as s}from"./badge-CG0G2UW7.js";import{i as c,t as oe}from"./card-rYgx1ukL.js";import{n as se,t as ce}from"./empty-state-M1y48O36.js";import{l as le,p as ue,u as l}from"./iframe-Kq0ejUHf.js";import{a as de,i as u,n as fe,o as pe,r as me,s as he,t as ge}from"./widget-story-host-DLmSyAcn.js";import{_ as _e,d as ve,g as ye,h as be,n as xe,o as Se,s as Ce,t as we,u as d,v as Te}from"./interop-client-zFC7u20Y.js";import{r as Ee,t as De}from"./widget-content-lSYKgUfH.js";import{i as Oe,n as f,r as p,t as ke}from"./interop-fixture-DSM5i7ZS.js";import{n as m,t as Ae}from"./inline-7OkkbXc_.js";import{n as h,t as g}from"./date.pipe-BIp59hoW.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s=e((()=>{_=`<app-widget-content>

    <div class="message-logger__channel" data-test="msglog-channel">
        <span class="message-logger__channel-label">Channel</span>
        <ds-badge size="sm" variant="outline">{{ channelLabel() }}</ds-badge>
    </div>

    <ds-inline justify="between" [gap]="2">
        <span class="message-logger__count" data-test="msglog-count">
            {{ entries().length }} logged (last {{ historyLimit }})
        </span>
        <ds-button
            variant="ghost"
            size="sm"
            iconStart="refresh"
            data-test="msglog-clear"
            [disabled]="entries().length === 0"
            (clicked)="clear()"
        >
            Clear
        </ds-button>
    </ds-inline>

    @if (entries().length === 0) {
    <ds-empty-state
        data-test="msglog-empty"
        [fill]="true"
        [framed]="true"
        description="No messages logged yet. Messages on this channel will appear here."
    />
    } @else {
    <ol class="message-logger__list" data-test="msglog-list">
        @for (entry of entries(); track entry.id) {
        <li [attr.data-test]="'msglog-item-' + entry.id">
            <ds-card variant="filled" padding="sm">
                <ds-inline justify="between" [gap]="2">
                    <ds-badge
                        size="sm"
                        [variant]="typeBadgeVariant(entry.type)"
                    >
                        {{ typeLabel(entry.type) }}
                    </ds-badge>
                    <time [attr.datetime]="entry.sentAt"
                        >{{ entry.sentAt | dsDate: "HH:mm:ss" }}</time
                    >
                </ds-inline>
                <p class="message-logger__text">{{ entry.text }}</p>
                <p class="message-logger__meta">
                    {{ entry.sender.appId }} / {{ entry.sender.workspaceId }} /
                    {{ entry.sender.widgetId }}
                </p>
            </ds-card>
        </li>
        }
    </ol>
    }
</app-widget-content>
`})))()}var v;function init_message_logger(){return(init_message_logger=e((()=>{v=`:host{height:100%;min-height:0;display:block}.message-logger__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.message-logger__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.message-logger__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);font-weight:var(--ds-font-weight-medium)}.message-logger__list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.message-logger__list time{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.message-logger__text{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.message-logger__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var y;function init_message_logger$1(){return(init_message_logger$1=e((()=>{ee(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s(),init_message_logger(),te(),h(),o(),i(),c(),se(),m(),Oe(),ye(),we(),Se(),_e(),Ee(),y=class MessageLogger{host=ne.required();identity=Te(this.host);interop=xe(this.identity);nextLogId=1;entries=ie([],{debugName:`messageLogger.entries`});channelLabel=r(()=>be(this.interop.selection()),{debugName:`messageLogger.channelLabel`});historyLimit=100;constructor(){this.interop.subscribeAll(e=>this.log(e))}typeLabel(e){return p[e].label}typeBadgeVariant(e){return p[e].severity}clear(){this.entries.set([])}log(e){let t={id:this.nextLogId++,type:e.type,text:Ce(e),sender:{...e.sender},sentAt:e.sentAt};this.entries.update(e=>[t,...e].slice(0,100))}static ctorParameters=()=>[];static propDecorators={host:[{type:ae,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},y=n([t({selector:`app-message-logger`,imports:[De,g,s,a,oe,ce,Ae],template:_,host:{"data-test":`msglog-root`},styles:[v]}),re(`design:paramtypes`,[])],y)})))()}var b;function init_message_logger_metadata(){return(init_message_logger_metadata=e((()=>{b={type:`message-logger`,name:`Message Logger`,description:`Logs all typed messages seen on the app channel.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`logger`],icon:`activity`,iconTone:`success`,defaultCols:5,defaultRows:5,publishes:[],subscribes:[`message.info`,`message.warning`,`message.alert`,`core.demo.v1`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var x,S;function init_message_logger_docs(){return(init_message_logger_docs=e((()=>{x=[{packageName:`@design-system/pipes`,className:`DsDatePipe`,selector:`dsDate pipe`},{packageName:`@design-system/ui`,className:`DsBadge`,selector:`ds-badge`},{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/ui`,className:`DsCard`,selector:`ds-card`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`},{packageName:`@design-system/layout`,className:`DsInline`,selector:`ds-inline`}],S=[{name:`MessageLogger`,path:`apps/widgets/core/messaging/message-logger/src/app/message-logger.ts`,purpose:`Widget shell that subscribes through injectInterop, keeps the local history signal, and renders log entries.`},{name:`LoggedWidgetMessage model`,path:`apps/widgets/core/messaging/message-logger/src/app/models/message-logger.model.ts`,purpose:`Entry shape for logged messages including type, text, sender, and sentAt.`},{name:`WidgetContent`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container that supplies the widget body layout.`}]})))()}var C;function init_features_docs(){return(init_features_docs=e((()=>{C=[`Subscribes to every catalog message type on the current app channel through subscribeAll.`,`Shows the resolved app channel label and logs entries newest first with type badge, text, timestamp, and sender.`,`Keeps up to 100 logged messages locally and provides a clear action.`,`Displays an explicit empty state when no messages have been observed yet.`,`Does not publish messages, so it never filters self echoes.`]})))()}var w;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{w=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host actions: the widget declares onAction but does not emit host actions.`,`Interop: subscribes to message.info, message.warning, message.alert, and core.demo.v1 through injectInterop and subscribeAll.`,`Interop: never publishes messages.`,`State: keeps logged entries only in component signals with no persisted widget state.`]})))()}var T;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{T=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`Pending interop subscription keeps the empty state visible while no messages arrive.`},{name:`MockData`,description:`Fixture interop messages populate the log with all four catalog types and Actions spies.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`The log has no failing subscription path; the story renders the empty state with a failing interop stub.`}]})))()}var E;function init_docs(){return(init_docs=e((()=>{he(),init_message_logger_metadata(),init_message_logger_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),E=pe({metadata:b,features:C,designSystemComponents:x,customComponents:S,hostContract:w,storyGuide:T})})))()}var D;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{ve(),D=[{type:d.Info,payload:{text:`Rebalance completed for the Core Portfolio.`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`send-message-1`},sentAt:176590074e4},{type:d.Warning,payload:{text:`Quote volume for EURUSD moved above the alert threshold.`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`send-message-1`},sentAt:17659008e5},{type:d.Alert,payload:{text:`Navigation lock is enabled by the demo operator.`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`send-message-1`},sentAt:176590086e4},{type:d.CoreDemo,payload:{source:`core-grid`,topic:`cell-action`,detail:`Grid action "broadcast" on ORD-2026-1001`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`core-grid-1`},sentAt:176590092e4}]})))()}var O,k,A,j,M;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:O}=__STORYBOOK_MODULE_TEST__),k=O().mockName(`message-logger.host.onAction`),A=O().mockName(`message-logger.frame.onRetry`),j=O().mockName(`message-logger.interop.subscribe`),M=O().mockName(`message-logger.interop.publish`)})))()}var N,P,F,I;function init_providers_mocks(){return(init_providers_mocks=e((()=>{ke(),init_fixtures_mocks(),init_spies_mocks(),N={onSubscribe:(e,t)=>j(e,t),onPublish:(e,t)=>M(e,t)},P=[f({messages:D,...N})],F=[f({messages:[],deliver:!1,...N})],I=[f({messages:[],deliver:!1,...N})]})))()}function createMessageLoggerStoryArgs(e={}){return fe(b,e)}var L;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{u(),init_message_logger_metadata(),L={desktop:{frameWidth:520,frameHeight:480},mockData:{frameWidth:620,frameHeight:620},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_fixtures_mocks(),init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_message_logger_stories(){return(init_message_logger_stories=e((()=>{le(),u(),init_message_logger$1(),init_message_logger_metadata(),init_docs(),init_mocks(),R={title:`Widgets/Core/Messaging/Message Logger`,component:y,tags:[`autodocs`],decorators:[ue({imports:[ge]})],parameters:{layout:`centered`,docs:{description:{component:E}}},args:createMessageLoggerStoryArgs(),argTypes:de,render:e=>({props:{component:y,host:me(b,e,{onAction:k}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},z={},B={args:createMessageLoggerStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},V={args:createMessageLoggerStoryArgs(L.compact)},H={args:createMessageLoggerStoryArgs({collapsed:!0})},U={args:createMessageLoggerStoryArgs({manageable:!0})},W={args:createMessageLoggerStoryArgs(L.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},G={args:createMessageLoggerStoryArgs({loading:!0})},K={args:createMessageLoggerStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},q={args:createMessageLoggerStoryArgs({variant:`preview`,loading:!0})},J={args:createMessageLoggerStoryArgs(),decorators:[l({providers:F})]},Y={args:createMessageLoggerStoryArgs(L.mockData),decorators:[l({providers:P})]},X={args:createMessageLoggerStoryArgs({error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:A})},Z={args:createMessageLoggerStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:A})},Q={args:createMessageLoggerStoryArgs(),decorators:[l({providers:I})]},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`],z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.compact)
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    collapsed: true
  })
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    manageable: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(),
  decorators: [applicationConfig({
    providers: MESSAGE_LOGGER_PENDING_CONTENT_PROVIDERS
  })]
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: MESSAGE_LOGGER_FIXTURE_PROVIDERS
  })]
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: messageLoggerFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: messageLoggerFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(),
  decorators: [applicationConfig({
    providers: MESSAGE_LOGGER_FAILING_CONTENT_PROVIDERS
  })]
}`,...Q.parameters?.docs?.source}}}})))()}init_message_logger_stories();export{H as Collapsed,V as CompactFrame,Q as ContentError,Z as ErrorWindow,X as ErrorWorkspace,J as LoadingContent,q as LoadingPreview,K as LoadingWindow,G as LoadingWorkspace,U as Manageable,W as MobileViewport,Y as MockData,z as ResizableWidgetFrame,B as WindowFrame,$ as __namedExportsOrder,R as default};