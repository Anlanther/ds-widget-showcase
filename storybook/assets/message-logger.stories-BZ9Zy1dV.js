import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,It as r,J as i,L as a,Mn as o,U as s,j as c,kn as l}from"./angular-platform-B6_R1CBT.js";import{n as u,t as d}from"./button-CrxXPe9B.js";import{n as f,t as p}from"./badge-C1lfJ4ru.js";import{i as m,t as h}from"./card-DtgCDZzH.js";import{n as g,t as _}from"./empty-state-DL4YuOya.js";import{f as v,l as y}from"./iframe-BGPT0t2b.js";import{a as ee,i as b,n as x,r as S,t as C}from"./widget-story-host-D90pyyFC.js";import{d as w,f as T,l as E,n as D,t as O,u as k}from"./interop-client-B9tBaDFb.js";import{r as A,t as j}from"./widget-content-phKe3iBJ.js";import{n as M,t as N}from"./inline-CX7ClOmE.js";import{n as P,t as te}from"./date.pipe-CXpbfhvt.js";import{n as F,t as I}from"./message-catalog-mugbGkff.js";import{n as L,r as R}from"./message.model-DHlKPv8R.js";var z;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s=e((()=>{z=`<app-widget-content>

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
`})))()}var B;function init_message_logger(){return(init_message_logger=e((()=>{B=`:host{height:100%;min-height:0;display:block}.message-logger__channel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-muted);color:var(--ds-color-text);justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-2) var(--ds-space-3);display:flex}.message-logger__channel-label{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.message-logger__count{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);font-weight:var(--ds-font-weight-medium)}.message-logger__list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.message-logger__list time{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.message-logger__text{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.message-logger__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var V;function init_message_logger$1(){return(init_message_logger$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9tZXNzYWdpbmcvbWVzc2FnZS1sb2dnZXIvc3JjL2FwcC9tZXNzYWdlLWxvZ2dlci5odG1s(),init_message_logger(),t(),P(),f(),u(),m(),g(),M(),F(),k(),O(),L(),w(),A(),V=class MessageLogger{host=c.required();identity=T(this.host);interop=D(this.identity);nextLogId=1;entries=r([],{debugName:`messageLogger.entries`});channelLabel=a(()=>E(this.interop.selection()),{debugName:`messageLogger.channelLabel`});historyLimit=100;constructor(){this.interop.subscribeAll(e=>this.log(e))}typeLabel(e){return I[e].label}typeBadgeVariant(e){return I[e].severity}clear(){this.entries.set([])}log(e){let t={id:this.nextLogId++,type:e.type,text:R(e),sender:{...e.sender},sentAt:e.sentAt};this.entries.update(e=>[t,...e].slice(0,100))}static ctorParameters=()=>[];static propDecorators={host:[{type:i,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=n([s({selector:`app-message-logger`,imports:[j,te,p,d,h,_,N],template:z,host:{"data-test":`msglog-root`},styles:[B]}),l(`design:paramtypes`,[])],V)})))()}var H;function init_message_logger_metadata(){return(init_message_logger_metadata=e((()=>{H={type:`message-logger`,name:`Message Logger`,description:`Logs all typed messages seen on the app channel.`,category:`Messaging`,tags:[`messaging`,`pub-sub`,`logger`],icon:`activity`,iconTone:`success`,defaultCols:5,defaultRows:5,publishes:[],subscribes:[`message.info`,`message.warning`,`message.alert`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createMessageLoggerStoryArgs(e={}){return x(H,e)}var U,W,G;function init_message_logger_mocks(){return(init_message_logger_mocks=e((()=>{b(),init_message_logger_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:520,frameHeight:480},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`message-logger.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_message_logger_stories(){return(init_message_logger_stories=e((()=>{y(),b(),init_message_logger$1(),init_message_logger_metadata(),init_message_logger_mocks(),K={title:`Widgets/Core/Messaging/Message Logger`,component:V,tags:[`autodocs`],decorators:[v({imports:[C]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createMessageLoggerStoryArgs(),argTypes:ee,render:e=>({props:{component:V,host:S(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createMessageLoggerStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createMessageLoggerStoryArgs(W.compact)},X={args:createMessageLoggerStoryArgs({collapsed:!0})},Z={args:createMessageLoggerStoryArgs({manageable:!0})},Q={args:createMessageLoggerStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_message_logger_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};