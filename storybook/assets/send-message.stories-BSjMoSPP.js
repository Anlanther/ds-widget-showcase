import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,It as r,J as i,L as a,Mn as o,U as s,j as c}from"./angular-platform-B6_R1CBT.js";import{n as l,t as u}from"./button-CrxXPe9B.js";import{n as d,t as f}from"./badge-C1lfJ4ru.js";import{f as ee,l as te}from"./iframe-BGPT0t2b.js";import{a as ne,i as p,n as m,r as re,t as h}from"./widget-story-host-D90pyyFC.js";import{a as g,c as _,d as v,f as y,i as b,l as x,n as S,o as C,t as w,u as T}from"./interop-client-B9tBaDFb.js";import{n as E,r as D,t as O}from"./widget-content-phKe3iBJ.js";import{n as k,t as A}from"./input-PPkxui2k.js";import{n as j,t as M}from"./select-sODRZF0E.js";import{n as N,t as P}from"./message-catalog-mugbGkff.js";import{n as F,t as I}from"./message.model-DHlKPv8R.js";var L;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw=e((()=>{L=`<app-widget-content>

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
`})))()}var R;function init_send_message(){return(init_send_message=e((()=>{R=`:host{height:100%;min-height:0;display:block}.send-message__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.send-message__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.send-message__note{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin-right:auto;overflow:hidden}`})))()}var z,B;function init_send_message_constants(){return(init_send_message_constants=e((()=>{N(),C(),z={type:g.Info,text:``},B=b.map(e=>{let t=P[e];return{value:e,label:t.label,description:t.description,icon:t.icon}})})))()}var V;function init_send_message$1(){return(init_send_message$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvc2VuZC1tZXNzYWdlL3NyYy9hcHAvc2VuZC1tZXNzYWdlLmh0bWw(),init_send_message(),t(),d(),l(),k(),j(),N(),T(),F(),w(),C(),v(),D(),init_send_message_constants(),V=class SendMessage{host=c.required();identity=y(this.host);interop=S(this.identity);messageType=r(z.type,{debugName:`sendMessage.messageType`});draftText=r(z.text,{debugName:`sendMessage.draftText`});sentCount=r(0,{debugName:`sendMessage.sentCount`});lastSent=r(null,{debugName:`sendMessage.lastSent`});typeOptions=B;channelLabel=a(()=>x(this.interop.selection()),{debugName:`sendMessage.channelLabel`});canSend=a(()=>this.draftText().trim().length>0,{debugName:`sendMessage.canSend`});headingNote=a(()=>{let e=this.lastSent();return e?`Last sent: ${e}`:`${this.sentCount()} sent`});onTypeChange(e){typeof e==`string`&&_(e)&&this.messageType.set(e)}send(){let e=this.draftText().trim();if(!e)return;let t=this.messageType(),n=P[t].label;this.interop.publish(I(t,{text:e})),this.draftText.set(``),this.sentCount.update(e=>e+1),this.lastSent.set(`${n}: ${e}`),this.host().onAction({type:`notify`,message:`Sent ${n} message`})}static propDecorators={host:[{type:i,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=n([s({selector:`app-send-message`,imports:[O,E,f,u,A,M],template:L,host:{"data-test":`sendmsg-root`},styles:[R]})],V)})))()}var H;function init_send_message_metadata(){return(init_send_message_metadata=e((()=>{H={type:`send-message`,name:`Send Message`,description:`Broadcasts typed messages on the app channel.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`send`],icon:`mail`,iconTone:`primary`,defaultCols:4,defaultRows:5,publishes:[`message.info`,`message.warning`,`message.alert`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createSendMessageStoryArgs(e={}){return m(H,e)}var U,W,G;function init_send_message_mocks(){return(init_send_message_mocks=e((()=>{p(),init_send_message_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:440},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`send-message.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_send_message_stories(){return(init_send_message_stories=e((()=>{te(),p(),init_send_message$1(),init_send_message_metadata(),init_send_message_mocks(),K={title:`Widgets/Core/Messaging/Send Message`,component:V,tags:[`autodocs`],decorators:[ee({imports:[h]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createSendMessageStoryArgs(),argTypes:ne,render:e=>({props:{component:V,host:re(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createSendMessageStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createSendMessageStoryArgs(W.compact)},X={args:createSendMessageStoryArgs({collapsed:!0})},Z={args:createSendMessageStoryArgs({manageable:!0})},Q={args:createSendMessageStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_send_message_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};