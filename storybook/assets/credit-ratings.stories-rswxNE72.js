import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,B as n,Dn as r,It as i,J as ee,Kt as te,L as a,Mn as o,Nt as s,U as c,et as l,j as u,o as d,qt as f,s as p}from"./angular-platform-B6_R1CBT.js";import{n as m,t as ne}from"./timer-CdUFm75k.js";import{n as h,t as g}from"./firstValueFrom-BiEJyuYv.js";import{n as _,t as v}from"./badge-C1lfJ4ru.js";import{i as y,t as b}from"./card-DtgCDZzH.js";import{n as re,t as ie}from"./empty-state-DL4YuOya.js";import{f as ae,l as oe}from"./iframe-BGPT0t2b.js";import{a as se,i as x,n as S,r as C,t as w}from"./widget-story-host-D90pyyFC.js";import{d as T,f as E}from"./interop-client-B9tBaDFb.js";import{r as D,t as O}from"./widget-content-phKe3iBJ.js";import{n as k,t as A}from"./inline-CX7ClOmE.js";import{n as j,t as M}from"./date.pipe-CXpbfhvt.js";import{n as N,t as P}from"./wk-instrument-panel-B6YTjVi9.js";var F;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvY3JlZGl0LXJhdGluZ3Mvc3JjL2FwcC9jcmVkaXQtcmF0aW5ncy5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvY3JlZGl0LXJhdGluZ3Mvc3JjL2FwcC9jcmVkaXQtcmF0aW5ncy5odG1s=e((()=>{F=`<app-widget-content>
    <wk-instrument-panel
        [identity]="identity"
        [(selectedInstrumentId)]="selectedInstrumentId"
        [loading]="ratingResource.isLoading()"
        [errorMessage]="errorMessage()"
        emptyIcon="target"
        emptyHeading="No instrument selected"
        [emptyDescription]="noSelectionMessage"
        loadingHeading="Credit rating"
        loadingDescription="Resolving the selected instrument..."
        errorHeading="Credit rating unavailable"
        testIdPrefix="credrat"
        (retry)="reload()"
    >
        @if (rating(); as rating) {
        <ds-card data-test="credrat-card" variant="filled" padding="sm">
            <ds-inline justify="between" [gap]="2">
                <span
                    class="credit-ratings__issuer"
                    data-test="credrat-instrument"
                >
                    {{ rating.issuerName }}
                </span>
                <ds-badge size="sm" variant="info" data-test="credrat-rating">
                    {{ rating.rating }}
                </ds-badge>
            </ds-inline>
            <p class="credit-ratings__meta">
                <span data-test="credrat-outlook"
                    >Outlook: {{ rating.outlook }}</span
                >
                <span data-test="credrat-agency">{{ rating.agency }}</span>
            </p>
            <p class="credit-ratings__asof">
                As of
                <time [attr.datetime]="rating.updatedAt"
                    >{{ rating.updatedAt | dsDate: "dd MMM yyyy" }}</time
                >
            </p>
        </ds-card>
        } @else {
        <ds-empty-state
            data-test="credrat-missing"
            [fill]="true"
            [framed]="true"
            icon="info"
            heading="No credit rating"
            description="No credit rating is available for the selected instrument."
        />
        }
    </wk-instrument-panel>
</app-widget-content>
`})))()}var I;function init_credit_ratings(){return(init_credit_ratings=e((()=>{I=`:host{height:100%;min-height:0;display:block}.credit-ratings__issuer{text-overflow:ellipsis;white-space:nowrap;font-weight:600;overflow:hidden}.credit-ratings__meta{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);gap:var(--ds-space-2);margin:var(--ds-space-2) 0 0;flex-wrap:wrap;display:flex}.credit-ratings__asof{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);margin:var(--ds-space-2) 0 0}`})))()}function randomMockDelayMs(){return Math.floor(Math.random()*2001+L)}function mockResponse(e){return m(randomMockDelayMs()).pipe(f(()=>e()))}var L;function init_mock_response(){return(init_mock_response=e((()=>{te(),ne(),L=1e3})))()}function createMockCreditRatings(){return R.map(e=>({...e}))}var R;function init_mock_research(){return(init_mock_research=e((()=>{R=[{instrumentId:`instrument-001`,issuerName:`Alpha Holdings`,rating:`AA-`,outlook:`stable`,agency:`Showcase Ratings`,updatedAt:`2026-12-16T15:59:00.000Z`},{instrumentId:`instrument-002`,issuerName:`Beta Energy`,rating:`BBB+`,outlook:`positive`,agency:`Showcase Ratings`,updatedAt:`2026-12-16T15:59:00.000Z`},{instrumentId:`instrument-003`,issuerName:`Gamma Fixed Income Fund`,rating:`A`,outlook:`stable`,agency:`Showcase Ratings`,updatedAt:`2026-12-16T15:59:00.000Z`}]})))()}var z;function init_research_service(){return(init_research_service=e((()=>{o(),p(),t(),init_mock_response(),init_mock_research(),z=class ResearchService{http=s(d,{optional:!0});ratingsState=i(createMockCreditRatings());ratings=this.ratingsState.asReadonly();getCreditRating(e){return mockResponse(()=>{let t=this.ratingsState().find(t=>t.instrumentId===e);return t?{...t}:void 0})}listCreditRatings(e){return mockResponse(()=>{let t=e?new Set(e):null;return this.ratingsState().filter(e=>!t||t.has(e.instrumentId)).map(e=>({...e}))})}resetResearch(){this.ratingsState.set(createMockCreditRatings())}},z=r([l()],z)})))()}var B;function init_credit_ratings_constants(){return(init_credit_ratings_constants=e((()=>{B=`Select a security in Security Search to see its credit rating.`})))()}var V;function init_credit_ratings$1(){return(init_credit_ratings$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvaW52ZXN0bWVudC1yZXNlYXJjaC9pc3N1ZXItcmVzZWFyY2gvY3JlZGl0LXJhdGluZ3Mvc3JjL2FwcC9jcmVkaXQtcmF0aW5ncy5odG1s(),init_credit_ratings(),t(),_(),y(),re(),j(),k(),init_research_service(),T(),D(),N(),h(),init_credit_ratings_constants(),V=class CreditRatings{host=u.required();identity=E(this.host);research=s(z);noSelectionMessage=B;selectedInstrumentId=i(null,{debugName:`creditRatings.selectedInstrumentId`});ratingResource=n({params:()=>this.selectedInstrumentId(),loader:({params:e})=>e?g(this.research.getCreditRating(e)):Promise.resolve(void 0),debugName:`creditRatings.rating`});rating=a(()=>this.ratingResource.value()??void 0,{debugName:`creditRatings.rating`});errorMessage=a(()=>{let e=this.ratingResource.error();return e?e instanceof Error?e.message:`The credit rating could not be loaded.`:null});reload(){this.ratingResource.reload()}static propDecorators={host:[{type:ee,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=r([c({selector:`app-credit-ratings`,imports:[O,v,b,M,ie,A,P],template:F,host:{"data-test":`credrat-root`},styles:[I]})],V)})))()}var H;function init_credit_ratings_metadata(){return(init_credit_ratings_metadata=e((()=>{H={type:`credit-ratings`,name:`Credit Ratings`,description:`Resolves credit ratings for the selected research instrument.`,category:`Research`,tags:[`research`,`credit`,`ratings`],icon:`target`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[],subscribes:[`research.instrument-selected.v1`],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createCreditRatingsStoryArgs(e={}){return S(H,e)}var U,W,G;function init_credit_ratings_mocks(){return(init_credit_ratings_mocks=e((()=>{x(),init_credit_ratings_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:420},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},G=U().mockName(`credit-ratings.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_credit_ratings_stories(){return(init_credit_ratings_stories=e((()=>{oe(),x(),init_credit_ratings$1(),init_credit_ratings_metadata(),init_credit_ratings_mocks(),K={title:`Widgets/Investment Research/Issuer Research/Credit Ratings`,component:V,tags:[`autodocs`],decorators:[ae({imports:[w]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createCreditRatingsStoryArgs(),argTypes:se,render:e=>({props:{component:V,host:C(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createCreditRatingsStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createCreditRatingsStoryArgs(W.compact)},X={args:createCreditRatingsStoryArgs({collapsed:!0})},Z={args:createCreditRatingsStoryArgs({manageable:!0})},Q={args:createCreditRatingsStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCreditRatingsStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCreditRatingsStoryArgs(CREDIT_RATINGS_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCreditRatingsStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCreditRatingsStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCreditRatingsStoryArgs(CREDIT_RATINGS_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_credit_ratings_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};