import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,B as n,Dn as r,It as i,J as a,Kt as o,L as s,Mn as c,Nt as l,U as ee,et as te,j as ne,o as u,qt as d,s as f}from"./angular-platform-B6_R1CBT.js";import{n as p,t as m}from"./timer-CdUFm75k.js";import{n as h,t as g}from"./firstValueFrom-BiEJyuYv.js";import{i as _,t as v}from"./card-DtgCDZzH.js";import{n as y,t as b}from"./empty-state-DL4YuOya.js";import{f as x,l as S}from"./iframe-BGPT0t2b.js";import{a as C,i as w,n as re,r as T,t as E}from"./widget-story-host-D90pyyFC.js";import{d as D,f as O}from"./interop-client-B9tBaDFb.js";import{r as k,t as A}from"./widget-content-phKe3iBJ.js";import{n as j,t as M}from"./inline-CX7ClOmE.js";import{n as N,t as P}from"./wk-instrument-panel-B6YTjVi9.js";var F;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvcG9ydGZvbGlvLW1hbmFnZW1lbnQvcG9ydGZvbGlvLWFuYWx5c2lzL3BvcnRmb2xpby1leHBvc3VyZS9zcmMvYXBwL3BvcnRmb2xpby1leHBvc3VyZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvcG9ydGZvbGlvLW1hbmFnZW1lbnQvcG9ydGZvbGlvLWFuYWx5c2lzL3BvcnRmb2xpby1leHBvc3VyZS9zcmMvYXBwL3BvcnRmb2xpby1leHBvc3VyZS5odG1s=e((()=>{F=`<app-widget-content>
    <wk-instrument-panel
        [identity]="identity"
        [(selectedInstrumentId)]="selectedInstrumentId"
        [loading]="exposureResource.isLoading()"
        [errorMessage]="errorMessage()"
        emptyIcon="layers"
        emptyHeading="No instrument selected"
        [emptyDescription]="noSelectionMessage"
        loadingHeading="Portfolio exposure"
        loadingDescription="Resolving exposure for the selected instrument..."
        errorHeading="Portfolio exposure unavailable"
        testIdPrefix="pfexpo"
        (retry)="reload()"
    >
        @if (exposure(); as exposure) {
        <ds-card data-test="pfexpo-exposure" variant="filled" padding="sm">
            <ds-inline justify="between" [gap]="2">
                <span
                    class="portfolio-exposure__instrument"
                    data-test="pfexpo-instrument"
                >
                    {{ exposure.instrumentName }}
                </span>
                <span
                    class="portfolio-exposure__weight"
                    data-test="pfexpo-weight"
                >
                    {{ exposure.weightPercent }}%
                </span>
            </ds-inline>
            <p
                class="portfolio-exposure__portfolio"
                data-test="pfexpo-portfolio"
            >
                {{ exposure.portfolioName }}
            </p>
            <p class="portfolio-exposure__value" data-test="pfexpo-value">
                Market value {{ exposure.marketValue }} {{ exposure.currency }}
            </p>
        </ds-card>
        } @else {
        <ds-empty-state
            data-test="pfexpo-missing"
            [fill]="true"
            [framed]="true"
            icon="info"
            heading="No portfolio exposure"
            description="No portfolio exposure is available for the selected instrument."
        />
        }
    </wk-instrument-panel>
</app-widget-content>
`})))()}var I;function init_portfolio_exposure(){return(init_portfolio_exposure=e((()=>{I=`:host{height:100%;min-height:0;display:block}.portfolio-exposure__instrument{text-overflow:ellipsis;white-space:nowrap;font-weight:600;overflow:hidden}.portfolio-exposure__weight{font-weight:600}.portfolio-exposure__portfolio{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);margin:var(--ds-space-2) 0 0}.portfolio-exposure__value{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);margin:var(--ds-space-1) 0 0}`})))()}function randomMockDelayMs(){return Math.floor(Math.random()*2001+L)}function mockResponse(e){return p(randomMockDelayMs()).pipe(d(()=>e()))}var L;function init_mock_response(){return(init_mock_response=e((()=>{o(),m(),L=1e3})))()}function createMockExposures(){return R.map(e=>({...e}))}var R;function init_mock_portfolios(){return(init_mock_portfolios=e((()=>{R=[{instrumentId:`instrument-001`,instrumentName:`Alpha Holdings`,portfolioName:`Core Equity Model`,marketValue:124e4,weightPercent:2.4,currency:`USD`,updatedAt:`2026-12-16T15:59:00.000Z`},{instrumentId:`instrument-002`,instrumentName:`Beta Energy`,portfolioName:`Core Equity Model`,marketValue:61e4,weightPercent:1.1,currency:`USD`,updatedAt:`2026-12-16T15:59:00.000Z`},{instrumentId:`instrument-003`,instrumentName:`Gamma Fixed Income Fund`,portfolioName:`Balanced Income Model`,marketValue:43e4,weightPercent:.8,currency:`USD`,updatedAt:`2026-12-16T15:59:00.000Z`}]})))()}var z;function init_portfolio_service(){return(init_portfolio_service=e((()=>{c(),f(),t(),init_mock_response(),init_mock_portfolios(),z=class PortfolioService{http=l(u,{optional:!0});exposuresState=i(createMockExposures());exposures=this.exposuresState.asReadonly();getExposure(e){return mockResponse(()=>{let t=this.exposuresState().find(t=>t.instrumentId===e);return t?{...t}:void 0})}listExposures(e){return mockResponse(()=>{let t=e?new Set(e):null;return this.exposuresState().filter(e=>!t||t.has(e.instrumentId)).map(e=>({...e}))})}resetPortfolios(){this.exposuresState.set(createMockExposures())}},z=r([te()],z)})))()}var B;function init_portfolio_exposure_constants(){return(init_portfolio_exposure_constants=e((()=>{B=`Select a security in Security Search to see portfolio exposure.`})))()}var V;function init_portfolio_exposure$1(){return(init_portfolio_exposure$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvcG9ydGZvbGlvLW1hbmFnZW1lbnQvcG9ydGZvbGlvLWFuYWx5c2lzL3BvcnRmb2xpby1leHBvc3VyZS9zcmMvYXBwL3BvcnRmb2xpby1leHBvc3VyZS5odG1s(),init_portfolio_exposure(),t(),_(),y(),j(),init_portfolio_service(),D(),k(),N(),h(),init_portfolio_exposure_constants(),V=class PortfolioExposure{host=ne.required();identity=O(this.host);portfolios=l(z);noSelectionMessage=B;selectedInstrumentId=i(null,{debugName:`portfolioExposure.selectedInstrumentId`});exposureResource=n({params:()=>this.selectedInstrumentId(),loader:({params:e})=>e?g(this.portfolios.getExposure(e)):Promise.resolve(void 0),debugName:`portfolioExposure.exposure`});exposure=s(()=>this.exposureResource.value()??void 0,{debugName:`portfolioExposure.exposure`});errorMessage=s(()=>{let e=this.exposureResource.error();return e?e instanceof Error?e.message:`The portfolio exposure could not be loaded.`:null});reload(){this.exposureResource.reload()}static propDecorators={host:[{type:a,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=r([ee({selector:`app-portfolio-exposure`,imports:[A,v,b,M,P],template:F,host:{"data-test":`pfexpo-root`},styles:[I]})],V)})))()}var H;function init_portfolio_exposure_metadata(){return(init_portfolio_exposure_metadata=e((()=>{H={type:`portfolio-exposure`,name:`Portfolio Exposure`,description:`Shows mock portfolio exposure for the selected research instrument.`,category:`Portfolio`,tags:[`portfolio`,`exposure`,`research`],icon:`layers`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[],subscribes:[`research.instrument-selected.v1`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createPortfolioExposureStoryArgs(e={}){return re(H,e)}var U,W,G;function init_portfolio_exposure_mocks(){return(init_portfolio_exposure_mocks=e((()=>{w(),init_portfolio_exposure_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:440},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`portfolio-exposure.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_portfolio_exposure_stories(){return(init_portfolio_exposure_stories=e((()=>{S(),w(),init_portfolio_exposure$1(),init_portfolio_exposure_metadata(),init_portfolio_exposure_mocks(),K={title:`Widgets/Portfolio Management/Portfolio Analysis/Portfolio Exposure`,component:V,tags:[`autodocs`],decorators:[x({imports:[E]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createPortfolioExposureStoryArgs(),argTypes:C,render:e=>({props:{component:V,host:T(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createPortfolioExposureStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createPortfolioExposureStoryArgs(W.compact)},X={args:createPortfolioExposureStoryArgs({collapsed:!0})},Z={args:createPortfolioExposureStoryArgs({manageable:!0})},Q={args:createPortfolioExposureStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createPortfolioExposureStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createPortfolioExposureStoryArgs(PORTFOLIO_EXPOSURE_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createPortfolioExposureStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createPortfolioExposureStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createPortfolioExposureStoryArgs(PORTFOLIO_EXPOSURE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_portfolio_exposure_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};