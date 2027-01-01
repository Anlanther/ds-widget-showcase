import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,In as r,M as i,N as a,Nn as ee,X as te,Y as ne,jn as re,jt as ie,z as o}from"./angular-platform-DAXuvqrY.js";import{n as ae,t as oe}from"./button-lU-jj0SM.js";import{n as se,t as ce}from"./badge-CG0G2UW7.js";import{i as le,t as ue}from"./card-rYgx1ukL.js";import{n as de,t as fe}from"./empty-state-M1y48O36.js";import{l as pe,p as me,u as s}from"./iframe-Kq0ejUHf.js";import{a as he,i as ge,n as _e,o as ve,r as ye,s as be,t as xe}from"./widget-story-host-DLmSyAcn.js";import{_ as Se,c,d as l,f as u,g as Ce,h as we,n as Te,o as Ee,s as De,t as Oe,u as d,v as ke}from"./interop-client-zFC7u20Y.js";import{i as Ae,n as je,r as Me,t as Ne}from"./widget-state.service-BbxtJhXO.js";import{n as Pe,t as Fe}from"./persisted-widget-state-BEpzLU8p.js";import{r as Ie,t as Le}from"./widget-content-lSYKgUfH.js";import{n as Re,t as ze}from"./chip-list-Cl5-FVJ7.js";import{i as f,n as p,r as m,t as Be}from"./interop-fixture-DSM5i7ZS.js";import{n as Ve,t as He}from"./inline-7OkkbXc_.js";import{n as Ue,t as We}from"./date.pipe-BIp59hoW.js";var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw=e((()=>{h=`<app-widget-content>

    <div class="receive-message__channel" data-test="recvmsg-channel">
        <span class="receive-message__channel-label">Channel</span>
        <ds-badge size="sm" variant="outline">{{ channelLabel() }}</ds-badge>
    </div>

    <ds-chip-list
        data-test="recvmsg-types"
        label="Subscribed message types"
        [options]="typeOptions"
        [value]="selectedTypes()"
        selectionMode="multiple"
        [hint]="selectionSummary()"
        (valueChange)="onSelectionChange($event)"
    />

    <ds-inline justify="between" [gap]="2">
        <span class="receive-message__count" data-test="recvmsg-count"
            >{{ messages().length }} received</span
        >
        <ds-button
            variant="ghost"
            size="sm"
            iconStart="refresh"
            data-test="recvmsg-clear"
            [disabled]="messages().length === 0"
            (clicked)="clear()"
        >
            Clear
        </ds-button>
    </ds-inline>

    @if (messages().length === 0) {
    <ds-empty-state
        data-test="recvmsg-empty"
        [fill]="true"
        [framed]="true"
        description="No messages received yet. Send a message on this channel to see it here."
    />
    } @else {
    <ul class="receive-message__list" data-test="recvmsg-list">
        @for (message of messages(); track message.id) {
        <li [attr.data-test]="'recvmsg-item-' + message.id">
            <ds-card variant="filled" padding="sm">
                <ds-inline justify="between" [gap]="2">
                    <ds-badge
                        size="sm"
                        [variant]="typeBadgeVariant(message.type)"
                    >
                        {{ typeLabel(message.type) }}
                    </ds-badge>
                    <time [attr.datetime]="message.sentAt"
                        >{{ message.sentAt | dsDate: "HH:mm:ss" }}</time
                    >
                </ds-inline>
                <p class="receive-message__text">{{ message.text }}</p>
                <p class="receive-message__meta">
                    {{ message.sender.appId }} / {{ message.sender.workspaceId
                    }} / {{ message.sender.widgetId }}
                </p>
            </ds-card>
        </li>
        }
    </ul>
    }
</app-widget-content>
`})))()}var g;function init_receive_message(){return(init_receive_message=e((()=>{g=`:host{height:100%;min-height:0;display:block}.receive-message__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.receive-message__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.receive-message__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);font-weight:var(--ds-font-weight-medium)}.receive-message__list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.receive-message__list time{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.receive-message__text{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.receive-message__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var _,v,Ge;function init_receive_message_constants(){return(init_receive_message_constants=e((()=>{f(),l(),_={subscribedTypes:[...c],messages:[]},v=`state`,Ge=c.map(e=>{let t=m[e];return{value:e,label:t.label,icon:t.icon}})})))()}function parseReceiveMessageState(e,t){if(t!==1||!isRecord(e))return;let n=e.subscribedTypes,r=e.messages;if(!Array.isArray(n)||!Array.isArray(r)||!n.every(u))return;let i=Array.from(new Set(n)),a=[];for(let e of r){let t=parseReceivedWidgetMessage(e);if(t&&(a.push(t),a.length>=40))break}return{subscribedTypes:i,messages:a}}function nextReceiveMessageId(e){return e.reduce((e,t)=>Math.max(e,t.id),0)+1}function parseReceivedWidgetMessage(e){if(!isRecord(e))return;let t=e.id,n=e.type,r=e.text,i=parseSender(e.sender),a=e.sentAt;if(typeof t==`number`&&Number.isFinite(t)&&u(n)&&typeof r==`string`&&i&&typeof a==`number`&&Number.isFinite(a))return{id:t,type:n,text:r,sender:i,sentAt:a}}function parseSender(e){if(!isRecord(e))return;let t=e.appId,n=e.workspaceId,r=e.widgetId;if(typeof t==`string`&&typeof n==`string`&&typeof r==`string`)return{appId:t,workspaceId:n,widgetId:r}}function isRecord(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function init_receive_message_state(){return(init_receive_message_state=e((()=>{l(),init_receive_message_constants()})))()}var y;function init_receive_message_store(){return(init_receive_message_store=e((()=>{r(),i(),Pe(),je(),Ee(),init_receive_message_constants(),init_receive_message_state(),y=class ReceiveMessageStore{widgetState=t(Ne);persistedStateKey;persisted=new Fe({service:this.widgetState,key:()=>this.currentKey(),schemaVersion:1,parse:parseReceiveMessageState,fallback:()=>_,debugName:`receiveMessageStore.persisted`});selectedTypes=o(()=>this.persisted.state().subscribedTypes,{debugName:`receiveMessage.selectedTypes`});messages=o(()=>this.persisted.state().messages,{debugName:`receiveMessage.messages`});bindKey(e){this.persistedStateKey=e}setSelectedTypes(e){this.persisted.update(t=>({...t,subscribedTypes:[...e]}))}receive(e){let t={id:nextReceiveMessageId(this.persisted.state().messages),type:e.type,text:De(e),sender:{...e.sender},sentAt:e.sentAt};this.persisted.update(e=>({...e,messages:[t,...e.messages].slice(0,40)}))}clear(){this.persisted.update(e=>({...e,messages:[]}))}currentKey(){if(!this.persistedStateKey)throw Error(`ReceiveMessageStore.bindKey() must be called before reading persisted state.`);return this.persistedStateKey()}},y=re([ne()],y)})))()}var b;function init_receive_message$1(){return(init_receive_message$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(),init_receive_message(),i(),Ue(),se(),ae(),le(),de(),Re(),Ve(),f(),l(),Ce(),Oe(),Se(),Me(),Ie(),init_receive_message_constants(),init_receive_message_store(),b=class ReceiveMessage{host=a.required();identity=ke(this.host);interop=Te(this.identity);store=t(y);subscription;typeOptions=Ge;selectedTypes=this.store.selectedTypes;messages=this.store.messages;channelLabel=o(()=>we(this.interop.selection()),{debugName:`receiveMessage.channelLabel`});selectionSummary=o(()=>{let e=this.selectedTypes().length;return e===0?`No message types selected`:`${e} ${e===1?`type`:`types`} subscribed`});constructor(){this.store.bindKey(()=>Ae({appId:this.identity.appId(),workspaceId:this.identity.workspaceId(),widgetId:this.identity.widgetId(),key:v})),ie(()=>{let e=this.selectedTypes();this.syncSubscriptions(e)},{debugName:`receiveMessage.subscriptions`})}onSelectionChange(e){let t;t=Array.isArray(e)?e.filter(u):typeof e==`string`&&u(e)?[e]:[],this.store.setSelectedTypes(t)}typeLabel(e){return m[e].label}typeBadgeVariant(e){return m[e].severity}clear(){this.store.clear()}syncSubscriptions(e){this.subscription?.unsubscribe(),this.subscription=void 0;let t=c.filter(t=>e.includes(t));t.length!==0&&(this.subscription=this.interop.subscribeMany(t,e=>this.receive(e)))}receive(e){this.store.receive(e)}static ctorParameters=()=>[];static propDecorators={host:[{type:te,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},b=re([n({selector:`app-receive-message`,imports:[Le,We,ce,oe,ue,ze,fe,He],providers:[y],template:h,host:{"data-test":`recvmsg-root`},styles:[g]}),ee(`design:paramtypes`,[])],b)})))()}var x;function init_receive_message_metadata(){return(init_receive_message_metadata=e((()=>{x={type:`receive-message`,name:`Receive Message`,description:`Subscribes to selected message types and shows received messages.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`receive`],icon:`inbox`,iconTone:`info`,defaultCols:4,defaultRows:5,publishes:[],subscribes:[`message.info`,`message.warning`,`message.alert`,`core.demo.v1`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var S,C;function init_receive_message_docs(){return(init_receive_message_docs=e((()=>{S=[{packageName:`@design-system/pipes`,className:`DsDatePipe`,selector:`dsDate pipe`},{packageName:`@design-system/ui`,className:`DsBadge`,selector:`ds-badge`},{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/ui`,className:`DsCard`,selector:`ds-card`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`},{packageName:`@design-system/forms`,className:`DsChipList`,selector:`ds-chip-list`},{packageName:`@design-system/layout`,className:`DsInline`,selector:`ds-inline`}],C=[{name:`ReceiveMessage`,path:`apps/widgets/core/messaging/receive-message/src/app/receive-message.ts`,purpose:`Widget shell that syncs interop subscriptions from selected types and renders received messages.`},{name:`ReceiveMessageStore`,path:`apps/widgets/core/messaging/receive-message/src/app/state/receive-message.store.ts`,purpose:`Component-provided store using PersistedWidgetState for subscriptions and message history.`},{name:`receive-message-state helpers`,path:`apps/widgets/core/messaging/receive-message/src/app/state/receive-message-state.ts`,purpose:`Parses persisted state, drops invalid entries, and assigns monotonic message IDs.`},{name:`WidgetContent`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container that supplies the widget body layout.`}]})))()}var w;function init_features_docs(){return(init_features_docs=e((()=>{w=[`Shows the current app channel and lets users choose which catalog message types to subscribe to.`,`Uses subscribeMany so changing chips replaces subscriptions and unselected types stop arriving.`,`Displays received messages newest first with type badge, text, timestamp, and sender identity.`,`Persists selected subscriptions and up to 40 received messages through the generic widget state service.`,`Clears received messages with an explicit action that saves an empty message list.`]})))()}var T;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{T=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host actions: the widget declares onAction but does not emit host actions.`,`Interop: subscribes with subscribeMany to the selected message.info, message.warning, message.alert, and core.demo.v1 types.`,`Interop: never publishes messages.`,`State: subscriptions and up to 40 received messages persist under widget state key state with schema version 1.`]})))()}var E;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{E=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Chip wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`Pending interop subscription keeps the empty state visible while no messages arrive.`},{name:`MockData`,description:`Fixture interop messages populate the received list with Actions spies.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`The receiver has no failing subscription path; the story renders the empty state with a failing interop stub.`}]})))()}var D;function init_docs(){return(init_docs=e((()=>{be(),init_receive_message_metadata(),init_receive_message_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),D=ve({metadata:x,features:w,designSystemComponents:S,customComponents:C,hostContract:T,storyGuide:E})})))()}var O;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{l(),O=[{type:d.Info,payload:{text:`Rebalance completed for the Core Portfolio.`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`send-message-1`},sentAt:176590074e4},{type:d.Warning,payload:{text:`Quote volume for EURUSD moved above the alert threshold.`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`send-message-1`},sentAt:17659008e5},{type:d.CoreDemo,payload:{source:`core-chart`,topic:`point-selected`,detail:`Chart point "EURUSD" in Quote volume: 24500000`},sender:{appId:`core-dashboard`,workspaceId:`widget-showcase-interactions`,widgetId:`core-chart-1`},sentAt:176590092e4}]})))()}var k,A,j,M,N;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:k}=__STORYBOOK_MODULE_TEST__),A=k().mockName(`receive-message.host.onAction`),j=k().mockName(`receive-message.frame.onRetry`),M=k().mockName(`receive-message.interop.subscribe`),N=k().mockName(`receive-message.interop.publish`)})))()}var P,F,I,L;function init_providers_mocks(){return(init_providers_mocks=e((()=>{Be(),init_fixtures_mocks(),init_spies_mocks(),P={onSubscribe:(e,t)=>M(e,t),onPublish:(e,t)=>N(e,t)},F=[p({messages:O,...P})],I=[p({messages:[],deliver:!1,...P})],L=[p({messages:[],deliver:!1,...P})]})))()}function createReceiveMessageStoryArgs(e={}){return _e(x,e)}var R;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{ge(),init_receive_message_metadata(),R={desktop:{frameWidth:480,frameHeight:520},mockData:{frameWidth:560,frameHeight:640},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_fixtures_mocks(),init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var Ke,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_receive_message_stories(){return(init_receive_message_stories=e((()=>{pe(),ge(),init_receive_message$1(),init_receive_message_metadata(),init_docs(),init_mocks(),Ke={title:`Widgets/Core/Messaging/Receive Message`,component:b,tags:[`autodocs`],decorators:[me({imports:[xe]})],parameters:{layout:`centered`,docs:{description:{component:D}}},args:createReceiveMessageStoryArgs(),argTypes:he,render:e=>({props:{component:b,host:ye(x,e,{onAction:A}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},z={},B={args:createReceiveMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},V={args:createReceiveMessageStoryArgs(R.compact)},H={args:createReceiveMessageStoryArgs({collapsed:!0})},U={args:createReceiveMessageStoryArgs({manageable:!0})},W={args:createReceiveMessageStoryArgs(R.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},G={args:createReceiveMessageStoryArgs({loading:!0})},K={args:createReceiveMessageStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},q={args:createReceiveMessageStoryArgs({variant:`preview`,loading:!0})},J={args:createReceiveMessageStoryArgs(),decorators:[s({providers:I})]},Y={args:createReceiveMessageStoryArgs(R.mockData),decorators:[s({providers:F})]},X={args:createReceiveMessageStoryArgs({error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:j})},Z={args:createReceiveMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:j})},Q={args:createReceiveMessageStoryArgs(),decorators:[s({providers:L})]},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`],z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.compact)
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    collapsed: true
  })
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    manageable: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(),
  decorators: [applicationConfig({
    providers: RECEIVE_MESSAGE_PENDING_CONTENT_PROVIDERS
  })]
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: RECEIVE_MESSAGE_FIXTURE_PROVIDERS
  })]
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: receiveMessageFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: receiveMessageFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(),
  decorators: [applicationConfig({
    providers: RECEIVE_MESSAGE_FAILING_CONTENT_PROVIDERS
  })]
}`,...Q.parameters?.docs?.source}}}})))()}init_receive_message_stories();export{H as Collapsed,V as CompactFrame,Q as ContentError,Z as ErrorWindow,X as ErrorWorkspace,J as LoadingContent,q as LoadingPreview,K as LoadingWindow,G as LoadingWorkspace,U as Manageable,W as MobileViewport,Y as MockData,z as ResizableWidgetFrame,B as WindowFrame,$ as __namedExportsOrder,Ke as default};