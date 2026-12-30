import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,H as ee,M as r,N as i,Pn as a,Rt as o,X as s,kn as c,z as l}from"./angular-platform-BXBICozA.js";import{n as te,t as ne}from"./firstValueFrom-BIetO1Zr.js";import{n as re,t as ie}from"./button-BrZs3S0a.js";import{n as u,t as d}from"./empty-state-BPJFUGCs.js";import{f,l as p}from"./iframe-rAEJxsgy.js";import{a as m,i as h,n as g,r as _,t as v}from"./widget-story-host-eacrCU5u.js";import{a as y,d as b,f as x,n as S,o as ae,t as oe}from"./interop-client-CfFPuhHh.js";import{r as se,t as ce}from"./widget-content-CrDEItwc.js";import{n as le,t as C}from"./input-DvC-G9B1.js";import{n as w,t as T}from"./message-payloads-Dcv1VLL5.js";import{n as E,t as D}from"./message.model-eu64iYjH.js";import{r as O,t as k}from"./expansion-panel-DniRiat8.js";import{n as A,t as j}from"./instrument-service-Dztm1viG.js";import{r as M,t as N}from"./table-BoO7AVdN.js";var P;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw=e((()=>{P=`<app-widget-content>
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

    <app-instrument-reference-panel [instrument]="selectedInstrument()" />

    @if (instrumentsResource.isLoading()) {
    <ds-empty-state
        data-test="secsearch-loading"
        [fill]="true"
        [framed]="true"
        [loading]="true"
        heading="Securities"
        description="Loading mock securities..."
    />
    } @else if (errorMessage()) {
    <ds-empty-state
        data-test="secsearch-error"
        [fill]="true"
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
`})))()}var F;function init_security_search(){return(init_security_search=e((()=>{F=`:host{height:100%;min-height:0;display:block}.security-search__selection{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin:0;overflow:hidden}.security-search__list{gap:var(--ds-space-2);flex-direction:column;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.security-search__item{display:flex}.security-search__symbol{margin-right:var(--ds-space-2);font-weight:600}.security-search__name{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}`})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvY29tcG9uZW50cy9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvY29tcG9uZW50cy9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC5odG1s=e((()=>{I=`<ds-expansion-panel
    data-test="secsearch-reference"
    title="Reference data"
    subtitle="Static instrument fields for the selected security"
    variant="flat"
    [expanded]="expanded()"
    (toggled)="expanded.set($event)"
>
    @if (rows().length > 0) {
    <ds-table
        data-test="secsearch-reference-table"
        ariaLabel="Instrument reference data"
        [columns]="columns"
        [rows]="rows()"
        [dense]="true"
        [stickyHeader]="false"
    />
    } @else {
    <p class="instrument-reference-panel__empty" data-test="secsearch-reference-empty">
        Select an instrument to view its reference data.
    </p>
    }
</ds-expansion-panel>
`})))()}var L;function init_instrument_reference_panel(){return(init_instrument_reference_panel=e((()=>{L=`:host{min-width:0;display:block}.instrument-reference-panel__empty{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}`})))()}var R,z;function init_instrument_reference_panel$1(){return(init_instrument_reference_panel$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvY29tcG9uZW50cy9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC9pbnN0cnVtZW50LXJlZmVyZW5jZS1wYW5lbC5odG1s(),init_instrument_reference_panel(),r(),O(),M(),R=[{id:`field`,header:`Field`},{id:`value`,header:`Value`}],z=class InstrumentReferencePanel{instrument=i(null);expanded=o(!1);columns=R;rows=l(()=>{let e=this.instrument();return e?[[`Symbol`,e.symbol],[`Name`,e.name],[`Type`,e.type],[`Asset class`,e.assetClass],[`ISIN`,e.isin??`Not available`],[`Sector`,e.sector??`Not available`],[`Exchange`,e.exchange],[`Currency`,e.currency],[`Lot size`,String(e.lotSize)],[`Tick size`,String(e.tickSize)],[`Status`,e.status]].map(([e,t])=>({field:e,value:t})):[]});static propDecorators={instrument:[{type:s,args:[{isSignal:!0,alias:`instrument`,required:!1}]}]}},z=c([n({selector:`app-instrument-reference-panel`,imports:[k,N],template:I,styles:[L]})],z)})))()}var B;function init_security_search_constants(){return(init_security_search_constants=e((()=>{B=`showcase-fixture`})))()}var V;function init_security_search$1(){return(init_security_search$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvc2VjdXJpdHktc2VhcmNoL3NyYy9hcHAvc2VjdXJpdHktc2VhcmNoLmh0bWw(),init_security_search(),r(),re(),u(),le(),A(),ae(),E(),oe(),T(),b(),se(),te(),init_instrument_reference_panel$1(),init_security_search_constants(),V=class SecuritySearch{host=i.required();identity=x(this.host);interop=S(this.identity);instrumentService=t(j);query=o(``,{debugName:`securitySearch.query`});selectedInstrumentId=o(null,{debugName:`securitySearch.selectedInstrumentId`});instrumentsResource=ee({loader:()=>ne(this.instrumentService.listInstruments({status:`active`})),debugName:`securitySearch.instruments`});instruments=l(()=>this.instrumentsResource.value()??[],{debugName:`securitySearch.instruments`});filteredInstruments=l(()=>{let e=this.query().trim().toLowerCase();return this.instruments().filter(t=>!e||[t.id,t.symbol,t.name,t.isin??``,t.sector??``,t.exchange].some(t=>t.toLowerCase().includes(e)))},{debugName:`securitySearch.filteredInstruments`});selectedInstrument=l(()=>this.instruments().find(e=>e.id===this.selectedInstrumentId())??null,{debugName:`securitySearch.selectedInstrument`});selectionSummary=l(()=>{let e=this.selectedInstrument();return e?`Selected ${e.name} (${e.symbol})`:`No instrument selected yet.`});errorMessage=l(()=>{let e=this.instrumentsResource.error();return e?e instanceof Error?e.message:`Mock securities could not be loaded.`:null});select(e){let t={scheme:B,instrumentId:e.id};w(t)&&(this.selectedInstrumentId.set(e.id),this.interop.publish(D(y.ResearchInstrumentSelected,t)))}reload(){this.instrumentsResource.reload()}static propDecorators={host:[{type:s,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=c([n({selector:`app-security-search`,imports:[ce,ie,d,C,z],template:P,host:{"data-test":`secsearch-root`},styles:[F]})],V)})))()}var H;function init_security_search_metadata(){return(init_security_search_metadata=e((()=>{H={type:`security-search`,name:`Security Search`,description:`Searches mock securities and publishes the selected instrument.`,category:`Research`,tags:[`research`,`instruments`,`search`],icon:`search`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[`research.instrument-selected.v1`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createSecuritySearchStoryArgs(e={}){return g(H,e)}var U,W,G;function init_security_search_mocks(){return(init_security_search_mocks=e((()=>{h(),init_security_search_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:480},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`security-search.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_security_search_stories(){return(init_security_search_stories=e((()=>{p(),h(),init_security_search$1(),init_security_search_metadata(),init_security_search_mocks(),K={title:`Widgets/Investment Research/Issuer Research/Security Search`,component:V,tags:[`autodocs`],decorators:[f({imports:[v]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createSecuritySearchStoryArgs(),argTypes:m,render:e=>({props:{component:V,host:_(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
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