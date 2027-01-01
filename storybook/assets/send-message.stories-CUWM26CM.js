import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as ee,Rt as i,X as a,jn as te,z as o}from"./angular-platform-DAXuvqrY.js";import{n as ne,t as re}from"./button-lU-jj0SM.js";import{n as ie,t as ae}from"./badge-CG0G2UW7.js";import{l as s,p as c,u as l}from"./iframe-Kq0ejUHf.js";import{a as u,i as d,n as oe,o as se,r as ce,s as le,t as ue}from"./widget-story-host-DLmSyAcn.js";import{_ as de,a as fe,d as f,g as pe,h as me,l as he,n as ge,o as _e,p as ve,t as ye,u as be,v as xe}from"./interop-client-zFC7u20Y.js";import{n as Se,r as Ce,t as we}from"./widget-content-lSYKgUfH.js";import{i as Te,r as Ee,t as De}from"./widget-story-interactions-DaKHhkuF.js";import{n as Oe,t as ke}from"./input-Dx94elw2.js";import{n as Ae,t as p}from"./select-DmXqemQ_.js";import{i as m,n as h,r as g,t as je}from"./interop-fixture-DSM5i7ZS.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw=e((()=>{_=`<app-widget-content>

    <div class="send-message__channel" data-test="sendmsg-channel">
        <span class="send-message__channel-label">Channel</span>
        <ds-badge size="sm" variant="outline">{{ channelLabel() }}</ds-badge>
    </div>

    <ds-select
        data-test="sendmsg-type"
        label="Message type"
        [options]="typeOptions"
        [value]="messageType()"
        (valueChange)="onTypeChange($event)"
    />

    <ds-input
        data-test="sendmsg-text"
        label="Message"
        placeholder="Type a message to broadcast"
        [value]="draftText()"
        (valueChange)="draftText.set($event)"
    />

    <span widgetContentFooter class="send-message__note" data-test="sendmsg-note">
        {{ headingNote() }}
    </span>
    <ds-button
        widgetContentFooter
        variant="primary"
        data-test="sendmsg-send"
        iconStart="mail"
        [disabled]="!canSend()"
        (clicked)="send()"
    >
        Send
    </ds-button>
</app-widget-content>
`})))()}var v;function init_send_message(){return(init_send_message=e((()=>{v=`:host{height:100%;min-height:0;display:block}.send-message__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.send-message__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.send-message__note{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin-right:auto;overflow:hidden}`})))()}var y,b;function init_send_message_constants(){return(init_send_message_constants=e((()=>{m(),f(),y={type:be.Info,text:``},b=he.map(e=>{let t=g[e];return{value:e,label:t.label,description:t.description,icon:t.icon}})})))()}var x;function init_send_message$1(){return(init_send_message$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw(),init_send_message(),r(),ie(),ne(),Oe(),Ae(),m(),pe(),_e(),ye(),f(),de(),Ce(),init_send_message_constants(),x=class SendMessage{host=ee.required();identity=xe(this.host);interop=ge(this.identity);messageType=i(y.type,{debugName:`sendMessage.messageType`});draftText=i(y.text,{debugName:`sendMessage.draftText`});sentCount=i(0,{debugName:`sendMessage.sentCount`});lastSent=i(null,{debugName:`sendMessage.lastSent`});typeOptions=b;channelLabel=o(()=>me(this.interop.selection()),{debugName:`sendMessage.channelLabel`});canSend=o(()=>this.draftText().trim().length>0,{debugName:`sendMessage.canSend`});headingNote=o(()=>{let e=this.lastSent();return e?`Last sent: ${e}`:`${this.sentCount()} sent`});onTypeChange(e){typeof e==`string`&&ve(e)&&this.messageType.set(e)}send(){let e=this.draftText().trim();if(!e)return;let t=this.messageType(),n=g[t].label;this.interop.publish(fe(t,{text:e})),this.draftText.set(``),this.sentCount.update(e=>e+1),this.lastSent.set(`${n}: ${e}`),this.host().onAction({type:`notify`,message:`Sent ${n} message`})}static propDecorators={host:[{type:a,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},x=te([t({selector:`app-send-message`,imports:[we,Se,ae,re,ke,p],template:_,host:{"data-test":`sendmsg-root`},styles:[v]})],x)})))()}var S;function init_send_message_metadata(){return(init_send_message_metadata=e((()=>{S={type:`send-message`,name:`Send Message`,description:`Broadcasts typed messages on the app channel.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`send`],icon:`mail`,iconTone:`primary`,defaultCols:4,defaultRows:5,publishes:[`message.info`,`message.warning`,`message.alert`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var C,w;function init_send_message_docs(){return(init_send_message_docs=e((()=>{C=[{packageName:`@design-system/ui`,className:`DsBadge`,selector:`ds-badge`},{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/forms`,className:`DsInput`,selector:`ds-input`},{packageName:`@design-system/forms`,className:`DsSelect`,selector:`ds-select`}],w=[{name:`SendMessage`,path:`apps/widgets/core/messaging/send-message/src/app/send-message.ts`,purpose:`Widget shell with message type select, draft input, send handling, channel label, and host action adaptation.`},{name:`WidgetContent and WidgetContentFooter`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container and footer projection slot holding the note and Send action.`}]})))()}var T;function init_features_docs(){return(init_features_docs=e((()=>{T=[`Shows the current app channel label and lets users pick Info, Warning, or Alert message types.`,`Collects message text and disables Send while the trimmed text is empty.`,`Publishes createInteropMessage(type, { text }) on the app channel and clears the draft.`,`Emits a notify host action after sending and records the last sent label and sent count.`]})))()}var E;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{E=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host actions: sending emits a notify action with the sent message label through onAction.`,`Interop: publishes createInteropMessage for message.info, message.warning, or message.alert with a text payload.`,`Interop: does not subscribe to messages.`,`State: draft, sent count, last sent label, and message type stay in transient component signals with no persistence.`]})))()}var D;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{D=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Control wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`The sender has no content loading stage; a pending interop stub renders the form.`},{name:`MockData`,description:`Fixture draft text is composed and sent with Actions spies for interop and host notify.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`The sender has no content error path; a pending interop stub renders the form.`}]})))()}var O;function init_docs(){return(init_docs=e((()=>{le(),init_send_message_metadata(),init_send_message_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),O=se({metadata:S,features:T,designSystemComponents:C,customComponents:w,hostContract:E,storyGuide:D})})))()}var k;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{k=`Quarterly rebalance completed for the Core Portfolio.`})))()}async function playSendMessageCompose(e,t=k){await Ee(e,`sendmsg-text`,t),await De(e,`sendmsg-send`,{requireEnabled:!0})}function init_play_mocks(){return(init_play_mocks=e((()=>{Te(),init_fixtures_mocks()})))()}var A,j,M,N;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:A}=__STORYBOOK_MODULE_TEST__),j=A().mockName(`send-message.host.onAction`),M=A().mockName(`send-message.frame.onRetry`),N=A().mockName(`send-message.interop.publish`)})))()}var P,F,I;function init_providers_mocks(){return(init_providers_mocks=e((()=>{je(),init_spies_mocks(),P=[h({onPublish:(e,t)=>N(e,t)})],F=[h({pending:!0,onPublish:(e,t)=>N(e,t)})],I=[h({pending:!0,onPublish:(e,t)=>N(e,t)})]})))()}function createSendMessageStoryArgs(e={}){return oe(S,e)}var L;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{d(),init_send_message_metadata(),L={desktop:{frameWidth:480,frameHeight:440},mockData:{frameWidth:560,frameHeight:520},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_play_mocks(),init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_send_message_stories(){return(init_send_message_stories=e((()=>{s(),d(),init_send_message$1(),init_send_message_metadata(),init_docs(),init_mocks(),R={title:`Widgets/Core/Messaging/Send Message`,component:x,tags:[`autodocs`],decorators:[c({imports:[ue]})],parameters:{layout:`centered`,docs:{description:{component:O}}},args:createSendMessageStoryArgs(),argTypes:u,render:e=>({props:{component:x,host:ce(S,e,{onAction:j}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},z={},B={args:createSendMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},V={args:createSendMessageStoryArgs(L.compact)},H={args:createSendMessageStoryArgs({collapsed:!0})},U={args:createSendMessageStoryArgs({manageable:!0})},W={args:createSendMessageStoryArgs(L.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},G={args:createSendMessageStoryArgs({loading:!0})},K={args:createSendMessageStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},q={args:createSendMessageStoryArgs({variant:`preview`,loading:!0})},J={args:createSendMessageStoryArgs(),decorators:[l({providers:F})]},Y={args:createSendMessageStoryArgs(L.mockData),decorators:[l({providers:P})],play:async({canvasElement:e})=>{await playSendMessageCompose(e)}},X={args:createSendMessageStoryArgs({error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:M})},Z={args:createSendMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The message channel did not respond within the expected time.`,showRetry:!0,onRetry:M})},Q={args:createSendMessageStoryArgs(),decorators:[l({providers:I})]},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`],z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.compact)
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    collapsed: true
  })
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    manageable: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(),
  decorators: [applicationConfig({
    providers: SEND_MESSAGE_PENDING_CONTENT_PROVIDERS
  })]
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: SEND_MESSAGE_FIXTURE_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playSendMessageCompose(canvasElement);
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: sendMessageFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The message channel did not respond within the expected time.",
    showRetry: true,
    onRetry: sendMessageFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(),
  decorators: [applicationConfig({
    providers: SEND_MESSAGE_FAILING_CONTENT_PROVIDERS
  })]
}`,...Q.parameters?.docs?.source}}}})))()}init_send_message_stories();export{H as Collapsed,V as CompactFrame,Q as ContentError,Z as ErrorWindow,X as ErrorWorkspace,J as LoadingContent,q as LoadingPreview,K as LoadingWindow,G as LoadingWorkspace,U as Manageable,W as MobileViewport,Y as MockData,z as ResizableWidgetFrame,B as WindowFrame,$ as __namedExportsOrder,R as default};