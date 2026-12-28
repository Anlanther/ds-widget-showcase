import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,B as n,Dn as r,It as i,J as a,L as o,Mn as s,Nt as c,U as l,j as u}from"./angular-platform-B6_R1CBT.js";import{n as d,t as f}from"./firstValueFrom-BiEJyuYv.js";import{n as p,t as m}from"./button-CrxXPe9B.js";import{n as h,t as g}from"./empty-state-DL4YuOya.js";import{f as _,l as v}from"./iframe-BGPT0t2b.js";import{a as y,i as b,n as ee,r as x,t as S}from"./widget-story-host-D90pyyFC.js";import{a as C,d as w,f as T,n as E,o as D,t as O}from"./interop-client-B9tBaDFb.js";import{r as k,t as A}from"./widget-content-phKe3iBJ.js";import{n as j,t as M}from"./input-PPkxui2k.js";import{n as N,t as P}from"./message-payloads-Dcv1VLL5.js";import{n as F,t as I}from"./message.model-DHlKPv8R.js";import{n as te,t as L}from"./instrument-service-DJ7IKCTY.js";var R;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw=e((()=>{R=`<app-widget-content>
    <ds-input
        type="search"
        data-test="secsearch-query"
        label="Search securities"
        placeholder="Search by symbol, name, sector, or exchange"
        prefixIcon="search"
        [clearable]="true"
        [value]="query()"
        (valueChange)="query.set($event)"
    />

    <p class="security-search__selection" data-test="secsearch-selected">
        {{ selectionSummary() }}
    </p>

    @if (instrumentsResource.isLoading()) {
    <ds-empty-state
        data-test="secsearch-loading"
        [framed]="true"
        [loading]="true"
        heading="Securities"
        description="Loading mock securities..."
    />
    } @else if (errorMessage()) {
    <ds-empty-state
        data-test="secsearch-error"
        [framed]="true"
        icon="alert-triangle"
        tone="danger"
        heading="Securities unavailable"
        [description]="errorMessage() ?? ''"
    >
        <ds-button
            variant="secondary"
            size="sm"
            data-test="secsearch-retry"
            (clicked)="reload()"
        >
            Retry
        </ds-button>
    </ds-empty-state>
    } @else if (filteredInstruments().length === 0) {
    <ds-empty-state
        data-test="secsearch-empty"
        [fill]="true"
        [framed]="true"
        heading="No matching securities"
        description="Try a different symbol, name, sector, or exchange."
    />
    } @else {
    <ul class="security-search__list" data-test="secsearch-list">
        @for (instrument of filteredInstruments(); track instrument.id) {
        <li class="security-search__item">
            <ds-button
                variant="secondary"
                size="sm"
                [attr.data-test]="'secsearch-select-' + instrument.id"
                [attr.aria-label]="'Select ' + instrument.name"
                (clicked)="select(instrument)"
            >
                <span class="security-search__symbol"
                    >{{ instrument.symbol }}</span
                >
                <span class="security-search__name">{{ instrument.name }}</span>
            </ds-button>
        </li>
        }
    </ul>
    }
</app-widget-content>
`})))()}var z;function init_security_search(){return(init_security_search=e((()=>{z=`:host{height:100%;min-height:0;display:block}.security-search__selection{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin:0;overflow:hidden}.security-search__list{gap:var(--ds-space-2);flex-direction:column;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.security-search__item{display:flex}.security-search__symbol{margin-right:var(--ds-space-2);font-weight:600}.security-search__name{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}`})))()}var B;function init_security_search_constants(){return(init_security_search_constants=e((()=>{B=`showcase-fixture`})))()}var V;function init_security_search$1(){return(init_security_search$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw(),init_security_search(),t(),p(),h(),j(),te(),D(),F(),O(),P(),w(),k(),d(),init_security_search_constants(),V=class SecuritySearch{host=u.required();identity=T(this.host);interop=E(this.identity);instrumentService=c(L);query=i(``,{debugName:`securitySearch.query`});selectedInstrumentId=i(null,{debugName:`securitySearch.selectedInstrumentId`});instrumentsResource=n({loader:()=>f(this.instrumentService.listInstruments({status:`active`})),debugName:`securitySearch.instruments`});instruments=o(()=>this.instrumentsResource.value()??[],{debugName:`securitySearch.instruments`});filteredInstruments=o(()=>{let e=this.query().trim().toLowerCase();return this.instruments().filter(t=>!e||[t.id,t.symbol,t.name,t.isin??``,t.sector??``,t.exchange].some(t=>t.toLowerCase().includes(e)))},{debugName:`securitySearch.filteredInstruments`});selectedInstrument=o(()=>this.instruments().find(e=>e.id===this.selectedInstrumentId())??null,{debugName:`securitySearch.selectedInstrument`});selectionSummary=o(()=>{let e=this.selectedInstrument();return e?`Selected ${e.name} (${e.symbol})`:`No instrument selected yet.`});errorMessage=o(()=>{let e=this.instrumentsResource.error();return e?e instanceof Error?e.message:`Mock securities could not be loaded.`:null});select(e){let t={scheme:B,instrumentId:e.id};N(t)&&(this.selectedInstrumentId.set(e.id),this.interop.publish(I(C.ResearchInstrumentSelected,t)))}reload(){this.instrumentsResource.reload()}static propDecorators={host:[{type:a,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=r([l({selector:`app-security-search`,imports:[A,m,g,M],template:R,host:{"data-test":`secsearch-root`},styles:[z]})],V)})))()}var H;function init_security_search_metadata(){return(init_security_search_metadata=e((()=>{H={type:`security-search`,name:`Security Search`,description:`Searches mock securities and publishes the selected instrument.`,category:`Research`,tags:[`research`,`instruments`,`search`],icon:`search`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[`research.instrument-selected.v1`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createSecuritySearchStoryArgs(e={}){return ee(H,e)}var U,W,G;function init_security_search_mocks(){return(init_security_search_mocks=e((()=>{b(),init_security_search_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:480},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`security-search.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_security_search_stories(){return(init_security_search_stories=e((()=>{v(),b(),init_security_search$1(),init_security_search_metadata(),init_security_search_mocks(),K={title:`Widgets/Investment Research/Issuer Research/Security Search`,component:V,tags:[`autodocs`],decorators:[_({imports:[S]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createSecuritySearchStoryArgs(),argTypes:y,render:e=>({props:{component:V,host:x(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createSecuritySearchStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createSecuritySearchStoryArgs(W.compact)},X={args:createSecuritySearchStoryArgs({collapsed:!0})},Z={args:createSecuritySearchStoryArgs({manageable:!0})},Q={args:createSecuritySearchStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createSecuritySearchStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createSecuritySearchStoryArgs(SECURITY_SEARCH_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createSecuritySearchStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createSecuritySearchStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createSecuritySearchStoryArgs(SECURITY_SEARCH_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_security_search_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};