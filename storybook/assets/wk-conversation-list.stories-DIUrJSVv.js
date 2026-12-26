import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,D as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,j as l,w as u}from"./angular-platform-T79an1Ps.js";import{n as d,t as f}from"./button-4QWwh3Gi.js";import{n as p,t as m}from"./nav-list-dZo2ayuI.js";import{n as h,t as g}from"./date-service-BxkwUogO.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw=e((()=>{_=`<div class="wk-conversation-list">
    <div class="wk-conversation-list__header">
        <h2 class="wk-conversation-list__heading">{{ heading() }}</h2>
        @if (showCreate()) {
        <ds-button
            variant="secondary"
            size="sm"
            iconStart="plus"
            [fullWidth]="true"
            (clicked)="create()"
        >
            {{ newLabel() }}
        </ds-button>
        }
    </div>
    <div class="wk-conversation-list__body">
        @if (conversations().length > 0) {
        <ds-nav-list
            [items]="items()"
            [activeId]="activeId()"
            (activeIdChange)="activeId.set($event)"
            [ariaLabel]="ariaLabel()"
            (itemSelect)="onSelect($event)"
        />
        } @else {
        <p class="wk-conversation-list__empty">{{ emptyLabel() }}</p>
        }
    </div>
</div>
`})))()}var v;function init_wk_conversation_list(){return(init_wk_conversation_list=e((()=>{v=`:host{min-width:0;min-height:0;font-family:var(--ds-font-family);flex-direction:column;display:flex}.wk-conversation-list{gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;display:flex}.wk-conversation-list__header{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.wk-conversation-list__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.wk-conversation-list__body{flex:1;min-height:0;overflow-y:auto}.wk-conversation-list__empty{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);padding:var(--ds-space-2);margin:0}`})))()}var y;function init_wk_conversation_list$1(){return(init_wk_conversation_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw(),init_wk_conversation_list(),u(),h(),p(),d(),y=class WkConversationList{conversations=c([]);activeId=n(null);heading=c(`Conversations`);ariaLabel=c(`Conversations`);newLabel=c(`New chat`);emptyLabel=c(`No conversations yet`);showCreate=c(!0);testId=c(void 0);selected=o();created=o();items=l(()=>this.conversations().map(e=>({id:e.id,label:e.title,description:this.describe(e),icon:`message-square`,testId:e.testId})));onSelect(e){this.selected.emit(e.id)}create(){this.created.emit()}describe(e){let t=[];return e.updatedAt&&g.isValid(e.updatedAt)&&t.push(g.format(e.updatedAt,`DDD`)),e.preview&&t.push(e.preview),t.length>0?t.join(` · `):void 0}static propDecorators={conversations:[{type:t,args:[{isSignal:!0,alias:`conversations`,required:!1}]}],activeId:[{type:t,args:[{isSignal:!0,alias:`activeId`,required:!1}]},{type:i,args:[`activeIdChange`]}],heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],newLabel:[{type:t,args:[{isSignal:!0,alias:`newLabel`,required:!1}]}],emptyLabel:[{type:t,args:[{isSignal:!0,alias:`emptyLabel`,required:!1}]}],showCreate:[{type:t,args:[{isSignal:!0,alias:`showCreate`,required:!1}]}],testId:[{type:t,args:[{isSignal:!0,alias:`testId`,required:!1}]}],selected:[{type:i,args:[`selected`]}],created:[{type:i,args:[`created`]}]}},y=s([r({selector:`wk-conversation-list`,imports:[f,m],template:_,host:{class:`wk-conversation-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[v]})],y)})))()}var b,x,S,C;function init_wk_conversation_list_stories(){return(init_wk_conversation_list_stories=e((()=>{init_wk_conversation_list$1(),b={title:`Widget Kit/Chat/Conversation List`,component:y,args:{heading:`Conversations`,newLabel:`New chat`,showCreate:!0,activeId:`conv-1`,conversations:[{id:`conv-1`,title:`Streaming markdown`,preview:`The lookup completed...`,updatedAt:`2026-12-22T10:15:00.000Z`},{id:`conv-2`,title:`Tool call demo`,preview:`Three matching records.`,updatedAt:`2026-12-21T16:40:00.000Z`}]}},x={},S={args:{conversations:[],activeId:null}},C=[`Default`,`Empty`]})))()}init_wk_conversation_list_stories();export{x as Default,S as Empty,C as __namedExportsOrder,b as default};