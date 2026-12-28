import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,Nt as o,U as s,j as c,kn as ee,kt as te,q as ne}from"./angular-platform-B6_R1CBT.js";import{n as re,t as l}from"./button-CrxXPe9B.js";import{n as u,t as d}from"./badge-C1lfJ4ru.js";import{i as ie,t as ae}from"./card-DtgCDZzH.js";import{n as oe,t as se}from"./empty-state-DL4YuOya.js";import{f as ce,l as le}from"./iframe-BGPT0t2b.js";import{a as ue,i as f,n as de,r as fe,t as pe}from"./widget-story-host-D90pyyFC.js";import{d as me,f as he,l as ge,n as _e,o as p,r as m,s as h,t as g,u as _}from"./interop-client-B9tBaDFb.js";import{i as v,n as y,r as b,t as x}from"./widget-state.service-gKHYwm8o.js";import{n as S,t as C}from"./persisted-widget-state-BvqKObeX.js";import{r as w,t as T}from"./widget-content-phKe3iBJ.js";import{n as E,t as D}from"./chip-list-DT-67vVc.js";import{n as O,t as k}from"./inline-CX7ClOmE.js";import{n as A,t as j}from"./date.pipe-CXpbfhvt.js";import{n as M,t as N}from"./message-catalog-mugbGkff.js";import{n as P,r as ve}from"./message.model-DHlKPv8R.js";var F;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw=e((()=>{F=`<app-widget-content>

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
`})))()}var I;function init_receive_message(){return(init_receive_message=e((()=>{I=`:host{height:100%;min-height:0;display:block}.receive-message__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.receive-message__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.receive-message__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);font-weight:var(--ds-font-weight-medium)}.receive-message__list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.receive-message__list time{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.receive-message__text{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.receive-message__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var L,R,z;function init_receive_message_constants(){return(init_receive_message_constants=e((()=>{M(),p(),L={subscribedTypes:[...m],messages:[]},R=`state`,z=m.map(e=>{let t=N[e];return{value:e,label:t.label,icon:t.icon}})})))()}function parseReceiveMessageState(e,t){if(t!==1||!isRecord(e))return;let n=e.subscribedTypes,r=e.messages;if(!Array.isArray(n)||!Array.isArray(r)||!n.every(h))return;let i=Array.from(new Set(n)),a=[];for(let e of r){let t=parseReceivedWidgetMessage(e);if(t&&(a.push(t),a.length>=40))break}return{subscribedTypes:i,messages:a}}function nextReceiveMessageId(e){return e.reduce((e,t)=>Math.max(e,t.id),0)+1}function parseReceivedWidgetMessage(e){if(!isRecord(e))return;let t=e.id,n=e.type,r=e.text,i=parseSender(e.sender),a=e.sentAt;if(typeof t==`number`&&Number.isFinite(t)&&h(n)&&typeof r==`string`&&i&&typeof a==`number`&&Number.isFinite(a))return{id:t,type:n,text:r,sender:i,sentAt:a}}function parseSender(e){if(!isRecord(e))return;let t=e.appId,n=e.workspaceId,r=e.widgetId;if(typeof t==`string`&&typeof n==`string`&&typeof r==`string`)return{appId:t,workspaceId:n,widgetId:r}}function isRecord(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function init_receive_message_state(){return(init_receive_message_state=e((()=>{p(),init_receive_message_constants()})))()}var B;function init_receive_message_store(){return(init_receive_message_store=e((()=>{a(),t(),S(),y(),P(),init_receive_message_constants(),init_receive_message_state(),B=class ReceiveMessageStore{widgetState=o(x);persistedStateKey;persisted=new C({service:this.widgetState,key:()=>this.currentKey(),schemaVersion:1,parse:parseReceiveMessageState,fallback:()=>L,debugName:`receiveMessageStore.persisted`});selectedTypes=i(()=>this.persisted.state().subscribedTypes,{debugName:`receiveMessage.selectedTypes`});messages=i(()=>this.persisted.state().messages,{debugName:`receiveMessage.messages`});bindKey(e){this.persistedStateKey=e}setSelectedTypes(e){this.persisted.update(t=>({...t,subscribedTypes:[...e]}))}receive(e){let t={id:nextReceiveMessageId(this.persisted.state().messages),type:e.type,text:ve(e),sender:{...e.sender},sentAt:e.sentAt};this.persisted.update(e=>({...e,messages:[t,...e.messages].slice(0,40)}))}clear(){this.persisted.update(e=>({...e,messages:[]}))}currentKey(){if(!this.persistedStateKey)throw Error(`ReceiveMessageStore.bindKey() must be called before reading persisted state.`);return this.persistedStateKey()}},B=n([ne()],B)})))()}var V;function init_receive_message$1(){return(init_receive_message$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(),init_receive_message(),t(),A(),u(),re(),ie(),oe(),E(),O(),M(),p(),_(),g(),me(),b(),w(),init_receive_message_constants(),init_receive_message_store(),V=class ReceiveMessage{host=c.required();identity=he(this.host);interop=_e(this.identity);store=o(B);subscription;typeOptions=z;selectedTypes=this.store.selectedTypes;messages=this.store.messages;channelLabel=i(()=>ge(this.interop.selection()),{debugName:`receiveMessage.channelLabel`});selectionSummary=i(()=>{let e=this.selectedTypes().length;return e===0?`No message types selected`:`${e} ${e===1?`type`:`types`} subscribed`});constructor(){this.store.bindKey(()=>v({appId:this.identity.appId(),workspaceId:this.identity.workspaceId(),widgetId:this.identity.widgetId(),key:R})),te(()=>{let e=this.selectedTypes();this.syncSubscriptions(e)},{debugName:`receiveMessage.subscriptions`})}onSelectionChange(e){let t;t=Array.isArray(e)?e.filter(h):typeof e==`string`&&h(e)?[e]:[],this.store.setSelectedTypes(t)}typeLabel(e){return N[e].label}typeBadgeVariant(e){return N[e].severity}clear(){this.store.clear()}syncSubscriptions(e){this.subscription?.unsubscribe(),this.subscription=void 0;let t=m.filter(t=>e.includes(t));t.length!==0&&(this.subscription=this.interop.subscribeMany(t,e=>this.receive(e)))}receive(e){this.store.receive(e)}static ctorParameters=()=>[];static propDecorators={host:[{type:r,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=n([s({selector:`app-receive-message`,imports:[T,j,d,l,ae,D,se,k],providers:[B],template:F,host:{"data-test":`recvmsg-root`},styles:[I]}),ee(`design:paramtypes`,[])],V)})))()}var H;function init_receive_message_metadata(){return(init_receive_message_metadata=e((()=>{H={type:`receive-message`,name:`Receive Message`,description:`Subscribes to selected message types and shows received messages.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`receive`],icon:`inbox`,iconTone:`info`,defaultCols:4,defaultRows:5,publishes:[],subscribes:[`message.info`,`message.warning`,`message.alert`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createReceiveMessageStoryArgs(e={}){return de(H,e)}var U,W,G;function init_receive_message_mocks(){return(init_receive_message_mocks=e((()=>{f(),init_receive_message_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:520},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`receive-message.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_receive_message_stories(){return(init_receive_message_stories=e((()=>{le(),f(),init_receive_message$1(),init_receive_message_metadata(),init_receive_message_mocks(),K={title:`Widgets/Core/Messaging/Receive Message`,component:V,tags:[`autodocs`],decorators:[ce({imports:[pe]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createReceiveMessageStoryArgs(),argTypes:ue,render:e=>({props:{component:V,host:fe(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createReceiveMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createReceiveMessageStoryArgs(W.compact)},X={args:createReceiveMessageStoryArgs({collapsed:!0})},Z={args:createReceiveMessageStoryArgs({manageable:!0})},Q={args:createReceiveMessageStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_receive_message_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};