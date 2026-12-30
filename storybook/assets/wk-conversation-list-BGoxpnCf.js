import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,M as i,N as a,Pn as o,Q as s,X as c,kn as l,z as u}from"./angular-platform-BXBICozA.js";import{n as d,t as f}from"./button-BrZs3S0a.js";import{n as p,t as m}from"./date-service-NmoxZHVv.js";import{n as h,t as g}from"./nav-list-D0S3UwJV.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw=e((()=>{_=`<div class="wk-conversation-list">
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
`})))()}var v;function init_wk_conversation_list(){return(init_wk_conversation_list=e((()=>{v=`:host{min-width:0;min-height:0;font-family:var(--ds-font-family);flex-direction:column;display:flex}.wk-conversation-list{gap:var(--ds-space-2);flex-direction:column;flex:1;min-width:0;min-height:0;display:flex}.wk-conversation-list__header{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.wk-conversation-list__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.wk-conversation-list__body{flex:1;min-height:0;overflow-y:auto}.wk-conversation-list__empty{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);padding:var(--ds-space-2);margin:0}`})))()}var y;function init_wk_conversation_list$1(){return(init_wk_conversation_list$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2NvbnZlcnNhdGlvbi1saXN0L3drLWNvbnZlcnNhdGlvbi1saXN0Lmh0bWw(),init_wk_conversation_list(),i(),p(),h(),d(),y=class WkConversationList{conversations=a([]);activeId=t(null);heading=a(`Conversations`);ariaLabel=a(`Conversations`);newLabel=a(`New chat`);emptyLabel=a(`No conversations yet`);showCreate=a(!0);testId=a(void 0);selected=r();created=r();items=u(()=>this.conversations().map(e=>({id:e.id,label:e.title,description:this.describe(e),icon:`message-square`,testId:e.testId})));onSelect(e){this.selected.emit(e.id)}create(){this.created.emit()}describe(e){let t=[];return e.updatedAt&&m.isValid(e.updatedAt)&&t.push(m.format(e.updatedAt,`DDD`)),e.preview&&t.push(e.preview),t.length>0?t.join(` · `):void 0}static propDecorators={conversations:[{type:c,args:[{isSignal:!0,alias:`conversations`,required:!1}]}],activeId:[{type:c,args:[{isSignal:!0,alias:`activeId`,required:!1}]},{type:s,args:[`activeIdChange`]}],heading:[{type:c,args:[{isSignal:!0,alias:`heading`,required:!1}]}],ariaLabel:[{type:c,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],newLabel:[{type:c,args:[{isSignal:!0,alias:`newLabel`,required:!1}]}],emptyLabel:[{type:c,args:[{isSignal:!0,alias:`emptyLabel`,required:!1}]}],showCreate:[{type:c,args:[{isSignal:!0,alias:`showCreate`,required:!1}]}],testId:[{type:c,args:[{isSignal:!0,alias:`testId`,required:!1}]}],selected:[{type:s,args:[`selected`]}],created:[{type:s,args:[`created`]}]}},y=l([n({selector:`wk-conversation-list`,imports:[f,g],template:_,host:{class:`wk-conversation-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[v]})],y)})))()}export{init_wk_conversation_list$1 as n,y as t};