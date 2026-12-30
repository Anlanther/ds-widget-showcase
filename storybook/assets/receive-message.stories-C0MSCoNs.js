import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,M as r,N as i,Pn as a,X as ee,Y as te,jn as ne,jt as re,kn as o,z as s}from"./angular-platform-BXBICozA.js";import{n as ie,t as ae}from"./button-BrZs3S0a.js";import{n as c,t as l}from"./badge-guKIGorL.js";import{i as oe,t as se}from"./card-BTdhV5o8.js";import{n as ce,t as le}from"./empty-state-BPJFUGCs.js";import{f as u,l as d}from"./iframe-rAEJxsgy.js";import{a as f,i as p,n as ue,r as de,t as fe}from"./widget-story-host-eacrCU5u.js";import{d as pe,f as me,l as he,n as ge,o as m,r as h,s as g,t as _e,u as _}from"./interop-client-CfFPuhHh.js";import{i as v,n as y,r as b,t as x}from"./widget-state.service-BMUMvGZX.js";import{n as S,t as C}from"./persisted-widget-state-CNFI4yyA.js";import{r as w,t as T}from"./widget-content-CrDEItwc.js";import{n as E,t as D}from"./chip-list-DafbjLdk.js";import{n as O,t as k}from"./message-catalog-B0qmxBjD.js";import{n as A,r as j}from"./message.model-eu64iYjH.js";import{n as ve,t as M}from"./inline-JBC2IRkZ.js";import{n as N,t as P}from"./date.pipe-BNpr4d2t.js";var F;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw=e((()=>{F=`<app-widget-content>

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
`})))()}var I;function init_receive_message(){return(init_receive_message=e((()=>{I=`:host{height:100%;min-height:0;display:block}.receive-message__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.receive-message__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.receive-message__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);font-weight:var(--ds-font-weight-medium)}.receive-message__list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.receive-message__list time{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.receive-message__text{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.receive-message__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var L,R,z;function init_receive_message_constants(){return(init_receive_message_constants=e((()=>{O(),m(),L={subscribedTypes:[...h],messages:[]},R=`state`,z=h.map(e=>{let t=k[e];return{value:e,label:t.label,icon:t.icon}})})))()}function parseReceiveMessageState(e,t){if(t!==1||!isRecord(e))return;let n=e.subscribedTypes,r=e.messages;if(!Array.isArray(n)||!Array.isArray(r)||!n.every(g))return;let i=Array.from(new Set(n)),a=[];for(let e of r){let t=parseReceivedWidgetMessage(e);if(t&&(a.push(t),a.length>=40))break}return{subscribedTypes:i,messages:a}}function nextReceiveMessageId(e){return e.reduce((e,t)=>Math.max(e,t.id),0)+1}function parseReceivedWidgetMessage(e){if(!isRecord(e))return;let t=e.id,n=e.type,r=e.text,i=parseSender(e.sender),a=e.sentAt;if(typeof t==`number`&&Number.isFinite(t)&&g(n)&&typeof r==`string`&&i&&typeof a==`number`&&Number.isFinite(a))return{id:t,type:n,text:r,sender:i,sentAt:a}}function parseSender(e){if(!isRecord(e))return;let t=e.appId,n=e.workspaceId,r=e.widgetId;if(typeof t==`string`&&typeof n==`string`&&typeof r==`string`)return{appId:t,workspaceId:n,widgetId:r}}function isRecord(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function init_receive_message_state(){return(init_receive_message_state=e((()=>{m(),init_receive_message_constants()})))()}var B;function init_receive_message_store(){return(init_receive_message_store=e((()=>{a(),r(),S(),y(),A(),init_receive_message_constants(),init_receive_message_state(),B=class ReceiveMessageStore{widgetState=t(x);persistedStateKey;persisted=new C({service:this.widgetState,key:()=>this.currentKey(),schemaVersion:1,parse:parseReceiveMessageState,fallback:()=>L,debugName:`receiveMessageStore.persisted`});selectedTypes=s(()=>this.persisted.state().subscribedTypes,{debugName:`receiveMessage.selectedTypes`});messages=s(()=>this.persisted.state().messages,{debugName:`receiveMessage.messages`});bindKey(e){this.persistedStateKey=e}setSelectedTypes(e){this.persisted.update(t=>({...t,subscribedTypes:[...e]}))}receive(e){let t={id:nextReceiveMessageId(this.persisted.state().messages),type:e.type,text:j(e),sender:{...e.sender},sentAt:e.sentAt};this.persisted.update(e=>({...e,messages:[t,...e.messages].slice(0,40)}))}clear(){this.persisted.update(e=>({...e,messages:[]}))}currentKey(){if(!this.persistedStateKey)throw Error(`ReceiveMessageStore.bindKey() must be called before reading persisted state.`);return this.persistedStateKey()}},B=o([te()],B)})))()}var V;function init_receive_message$1(){return(init_receive_message$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvcmVjZWl2ZS1tZXNzYWdlL3NyYy9hcHAvcmVjZWl2ZS1tZXNzYWdlLmh0bWw(),init_receive_message(),r(),N(),c(),ie(),oe(),ce(),E(),ve(),O(),m(),_(),_e(),pe(),b(),w(),init_receive_message_constants(),init_receive_message_store(),V=class ReceiveMessage{host=i.required();identity=me(this.host);interop=ge(this.identity);store=t(B);subscription;typeOptions=z;selectedTypes=this.store.selectedTypes;messages=this.store.messages;channelLabel=s(()=>he(this.interop.selection()),{debugName:`receiveMessage.channelLabel`});selectionSummary=s(()=>{let e=this.selectedTypes().length;return e===0?`No message types selected`:`${e} ${e===1?`type`:`types`} subscribed`});constructor(){this.store.bindKey(()=>v({appId:this.identity.appId(),workspaceId:this.identity.workspaceId(),widgetId:this.identity.widgetId(),key:R})),re(()=>{let e=this.selectedTypes();this.syncSubscriptions(e)},{debugName:`receiveMessage.subscriptions`})}onSelectionChange(e){let t;t=Array.isArray(e)?e.filter(g):typeof e==`string`&&g(e)?[e]:[],this.store.setSelectedTypes(t)}typeLabel(e){return k[e].label}typeBadgeVariant(e){return k[e].severity}clear(){this.store.clear()}syncSubscriptions(e){this.subscription?.unsubscribe(),this.subscription=void 0;let t=h.filter(t=>e.includes(t));t.length!==0&&(this.subscription=this.interop.subscribeMany(t,e=>this.receive(e)))}receive(e){this.store.receive(e)}static ctorParameters=()=>[];static propDecorators={host:[{type:ee,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=o([n({selector:`app-receive-message`,imports:[T,P,l,ae,se,D,le,M],providers:[B],template:F,host:{"data-test":`recvmsg-root`},styles:[I]}),ne(`design:paramtypes`,[])],V)})))()}var H;function init_receive_message_metadata(){return(init_receive_message_metadata=e((()=>{H={type:`receive-message`,name:`Receive Message`,description:`Subscribes to selected message types and shows received messages.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`receive`],icon:`inbox`,iconTone:`info`,defaultCols:4,defaultRows:5,publishes:[],subscribes:[`message.info`,`message.warning`,`message.alert`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createReceiveMessageStoryArgs(e={}){return ue(H,e)}var U,W,G;function init_receive_message_mocks(){return(init_receive_message_mocks=e((()=>{p(),init_receive_message_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:520},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`receive-message.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_receive_message_stories(){return(init_receive_message_stories=e((()=>{d(),p(),init_receive_message$1(),init_receive_message_metadata(),init_receive_message_mocks(),K={title:`Widgets/Core/Messaging/Receive Message`,component:V,tags:[`autodocs`],decorators:[u({imports:[fe]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createReceiveMessageStoryArgs(),argTypes:f,render:e=>({props:{component:V,host:de(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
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