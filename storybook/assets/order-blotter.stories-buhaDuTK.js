import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,B as n,Dn as r,J as i,L as a,Mn as o,Nt as s,U as c,j as l}from"./angular-platform-B6_R1CBT.js";import{n as u,t as d}from"./firstValueFrom-BiEJyuYv.js";import{n as f,t as p}from"./button-CrxXPe9B.js";import{n as m,t as h}from"./badge-C1lfJ4ru.js";import{n as g,t as _}from"./empty-state-DL4YuOya.js";import{f as v,l as y}from"./iframe-BGPT0t2b.js";import{a as b,i as x,n as S,r as C,t as w}from"./widget-story-host-D90pyyFC.js";import{r as T,t as E}from"./widget-content-phKe3iBJ.js";import{n as D,t as O}from"./order-service-Ponf56_B.js";import{n as k,r as A,t as j}from"./table-DxZ1y4bs.js";var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvdHJhZGluZy1leGVjdXRpb24vb3JkZXItbWFuYWdlbWVudC9vcmRlci1ibG90dGVyL3NyYy9hcHAvb3JkZXItYmxvdHRlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvdHJhZGluZy1leGVjdXRpb24vb3JkZXItbWFuYWdlbWVudC9vcmRlci1ibG90dGVyL3NyYy9hcHAvb3JkZXItYmxvdHRlci5odG1s=e((()=>{M=`<app-widget-content>
    @if (ordersResource.isLoading()) {
    <ds-empty-state
        data-test="ordblot-loading"
        [framed]="true"
        [loading]="true"
        heading="Order blotter"
        description="Loading mock orders..."
    />
    } @else if (errorMessage()) {
    <ds-empty-state
        data-test="ordblot-error"
        [framed]="true"
        icon="alert-triangle"
        tone="danger"
        heading="Orders unavailable"
        [description]="errorMessage() ?? ''"
    >
        <ds-button
            variant="secondary"
            size="sm"
            data-test="ordblot-retry"
            (clicked)="reload()"
        >
            Retry
        </ds-button>
    </ds-empty-state>
    } @else {
    <p class="order-blotter__summary" data-test="ordblot-summary">
        {{ summaryText() }}
    </p>
    <ds-table
        data-test="ordblot-table"
        ariaLabel="Order blotter"
        [columns]="columns"
        [rows]="orderRows()"
        [striped]="true"
        [dense]="true"
        emptyText="No orders available."
    >
        <ng-template dsTableCell="reference" let-row="row">
            <span [attr.data-test]="'ordblot-ref-' + $any(row)['id']">
                {{ $any(row)["reference"] }}
            </span>
        </ng-template>
        <ng-template dsTableCell="instrument" let-row="row">
            <span
                class="order-blotter__instrument"
                [attr.data-test]="'ordblot-inst-' + $any(row)['id']"
            >
                {{ $any(row)["instrument"] }}
            </span>
        </ng-template>
        <ng-template dsTableCell="sideLabel" let-row="row">
            <ds-badge
                size="sm"
                [variant]="$any(row)['sideVariant']"
                [attr.data-test]="'ordblot-side-' + $any(row)['id']"
            >
                {{ $any(row)["sideLabel"] }}
            </ds-badge>
        </ng-template>
        <ng-template dsTableCell="statusLabel" let-row="row">
            <ds-badge
                size="sm"
                [variant]="$any(row)['statusVariant']"
                [attr.data-test]="'ordblot-status-' + $any(row)['id']"
            >
                {{ $any(row)["statusLabel"] }}
            </ds-badge>
        </ng-template>
    </ds-table>
    }
</app-widget-content>
`})))()}var N;function init_order_blotter(){return(init_order_blotter=e((()=>{N=`:host{height:100%;min-height:0;display:block}.order-blotter__summary{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0 0 var(--ds-space-3)}.order-blotter__instrument{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}`})))()}var P,F,I,L;function init_order_blotter_constants(){return(init_order_blotter_constants=e((()=>{P=[{id:`reference`,header:`Reference`,width:`9rem`},{id:`instrument`,header:`Instrument`},{id:`sideLabel`,header:`Side`},{id:`typeLabel`,header:`Type`},{id:`statusLabel`,header:`Status`},{id:`quantity`,header:`Quantity`,align:`end`},{id:`filled`,header:`Filled`,align:`end`},{id:`limitPrice`,header:`Limit / market`,align:`end`}],F={open:`Open`,partiallyFilled:`Partially filled`,filled:`Filled`,cancelled:`Cancelled`,rejected:`Rejected`},I={open:`info`,partiallyFilled:`warning`,filled:`success`,cancelled:`neutral`,rejected:`danger`},L={market:`Market`,limit:`Limit`,stop:`Stop`}})))()}function toOrderBlotterRow(e){return{id:e.id,reference:e.reference,instrument:`${e.instrumentSymbol} - ${e.instrumentName}`,sideLabel:e.side===`buy`?`Buy`:`Sell`,sideVariant:e.side===`buy`?`success`:`danger`,typeLabel:L[e.type],status:e.status,statusLabel:F[e.status],statusVariant:I[e.status],quantity:String(e.quantity),filled:String(e.filledQuantity),limitPrice:e.limitPrice===null?`Market`:`${e.limitPrice} ${e.currency}`}}var R;function init_order_blotter$1(){return(init_order_blotter$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvdHJhZGluZy1leGVjdXRpb24vb3JkZXItbWFuYWdlbWVudC9vcmRlci1ibG90dGVyL3NyYy9hcHAvb3JkZXItYmxvdHRlci5odG1s(),init_order_blotter(),t(),A(),m(),f(),g(),D(),T(),u(),init_order_blotter_constants(),R=class OrderBlotter{host=l.required();orders=s(O);columns=P;ordersResource=n({loader:()=>d(this.orders.listOrders()),debugName:`orderBlotter.orders`});orderRows=a(()=>(this.ordersResource.value()??[]).map(toOrderBlotterRow),{debugName:`orderBlotter.orderRows`});summary=a(()=>{let e=this.ordersResource.value()??[];return{total:e.length,open:e.filter(e=>e.status===`open`).length,partiallyFilled:e.filter(e=>e.status===`partiallyFilled`).length,filled:e.filter(e=>e.status===`filled`).length,cancelled:e.filter(e=>e.status===`cancelled`).length,rejected:e.filter(e=>e.status===`rejected`).length}});summaryText=a(()=>{let e=this.summary(),t=e.total===1?`order`:`orders`;return`${e.total} ${t}: ${e.open} open, ${e.partiallyFilled} partially filled, ${e.filled} filled, ${e.cancelled} cancelled, ${e.rejected} rejected`});errorMessage=a(()=>{let e=this.ordersResource.error();return e?e instanceof Error?e.message:`The order blotter could not be loaded.`:null});reload(){this.ordersResource.reload()}static propDecorators={host:[{type:i,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},R=r([c({selector:`app-order-blotter`,imports:[E,h,p,_,j,k],template:M,host:{"data-test":`ordblot-root`},styles:[N]})],R)})))()}var z;function init_order_blotter_metadata(){return(init_order_blotter_metadata=e((()=>{z={type:`order-blotter`,name:`Order Blotter`,description:`Reviews mock orders, execution status and fill progress for a trading desk.`,category:`Trading`,tags:[`orders`,`execution`,`blotter`,`trading`],icon:`activity`,iconTone:`primary`,defaultCols:12,defaultRows:6,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createOrderBlotterStoryArgs(e={}){return S(z,e)}var B,V,H;function init_order_blotter_mocks(){return(init_order_blotter_mocks=e((()=>{x(),init_order_blotter_metadata(),{fn:B}=__STORYBOOK_MODULE_TEST__,V={desktop:{frameWidth:900,frameHeight:520},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},H=B().mockName(`order-blotter.host.onAction`)})))()}var U,W,G,K,q,J,Y,X;function init_order_blotter_stories(){return(init_order_blotter_stories=e((()=>{y(),x(),init_order_blotter$1(),init_order_blotter_metadata(),init_order_blotter_mocks(),U={title:`Widgets/Trading Execution/Order Management/Order Blotter`,component:R,tags:[`autodocs`],decorators:[v({imports:[w]})],parameters:{layout:`centered`,docs:{description:{component:z.description}}},args:createOrderBlotterStoryArgs(),argTypes:b,render:e=>({props:{component:R,host:C(z,e,{onAction:H}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},W={},G={args:createOrderBlotterStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},K={args:createOrderBlotterStoryArgs(V.compact)},q={args:createOrderBlotterStoryArgs({collapsed:!0})},J={args:createOrderBlotterStoryArgs({manageable:!0})},Y={args:createOrderBlotterStoryArgs(V.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},X=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createOrderBlotterStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createOrderBlotterStoryArgs(ORDER_BLOTTER_STORY_PRESETS.compact)
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createOrderBlotterStoryArgs({
    collapsed: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createOrderBlotterStoryArgs({
    manageable: true
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createOrderBlotterStoryArgs(ORDER_BLOTTER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Y.parameters?.docs?.source}}}})))()}init_order_blotter_stories();export{q as Collapsed,K as CompactFrame,J as Manageable,Y as MobileViewport,W as ResizableWidgetFrame,G as WindowFrame,X as __namedExportsOrder,U as default};