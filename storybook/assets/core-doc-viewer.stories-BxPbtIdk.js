import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ct as t,Ft as n,G as r,In as ee,M as i,N as te,Rt as ne,X as re,jn as a,o,p as s,s as ie,z as c}from"./angular-platform-DAXuvqrY.js";import{n as ae,t as oe}from"./button-lU-jj0SM.js";import{n as se,t as ce}from"./badge-CG0G2UW7.js";import{n as le,t as ue}from"./empty-state-M1y48O36.js";import{l as de,p as fe}from"./iframe-Kq0ejUHf.js";import{a as pe,i as l,n as me,o as he,r as ge,s as _e,t as ve}from"./widget-story-host-DLmSyAcn.js";import{r as ye,t as u}from"./widget-content-lSYKgUfH.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw=e((()=>{d=`<app-widget-content>
    @if (source(); as item) {
    <div class="core-doc-viewer" data-test="core-doc-viewer-content">
        <div
            class="core-doc-viewer__toolbar"
            data-test="core-doc-viewer-toolbar"
        >
            <div class="core-doc-viewer__meta">
                <ds-badge
                    size="sm"
                    variant="outline"
                    data-test="core-doc-viewer-kind"
                >
                    {{ kindBadge(item) }}
                </ds-badge>
                <span
                    class="core-doc-viewer__title"
                    data-test="core-doc-viewer-title"
                >
                    {{ item.title }}
                </span>
                <span
                    class="core-doc-viewer__url"
                    data-test="core-doc-viewer-url"
                >
                    {{ item.url }}
                </span>
            </div>
            <div class="core-doc-viewer__actions">
                <ds-button
                    size="sm"
                    variant="secondary"
                    iconStart="refresh"
                    data-test="core-doc-viewer-reload"
                    (clicked)="reload()"
                >
                    Reload
                </ds-button>
                <ds-button
                    size="sm"
                    variant="secondary"
                    iconStart="external-link"
                    data-test="core-doc-viewer-open"
                    (clicked)="openInNewTab()"
                >
                    Open in new tab
                </ds-button>
            </div>
        </div>

        @if (item.kind === "pdf") {
        <iframe
            class="core-doc-viewer__frame"
            data-test="core-doc-viewer-pdf"
            [src]="safeFrameSrc()"
            [attr.title]="item.title"
        ></iframe>
        } @else {
        <iframe
            class="core-doc-viewer__frame"
            data-test="core-doc-viewer-web"
            [src]="safeFrameSrc()"
            [attr.title]="item.title"
            sandbox="allow-scripts allow-popups allow-forms"
            referrerpolicy="no-referrer"
        ></iframe>
        }

        <p class="core-doc-viewer__hint" data-test="core-doc-viewer-fallback">
            {{ fallbackHint }}
        </p>
    </div>
    } @else {
    <ds-empty-state
        icon="file"
        [tone]="hasContext() ? 'danger' : 'neutral'"
        [heading]="hasContext() ? invalidHeading : emptyHeading"
        [description]="
            hasContext() ? invalidDescription : emptyDescription
        "
        [fill]="true"
        data-test="core-doc-viewer-empty"
    />
    }
</app-widget-content>
`})))()}var f;function init_core_doc_viewer(){return(init_core_doc_viewer=e((()=>{f=`:host{height:100%;min-height:0;display:block}.core-doc-viewer{gap:var(--ds-space-3);flex-direction:column;flex:auto;min-width:0;min-height:0;display:flex}.core-doc-viewer__toolbar{justify-content:space-between;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;flex:none;min-width:0;display:flex}.core-doc-viewer__meta{justify-content:flex-start;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;min-width:0;display:flex}.core-doc-viewer__title{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:100%;color:var(--ds-color-text);font-size:var(--ds-font-size-sm);overflow:hidden}.core-doc-viewer__url{text-overflow:ellipsis;white-space:nowrap;max-width:100%;color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);overflow:hidden}.core-doc-viewer__actions{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;flex:none;min-width:0;display:flex}.core-doc-viewer__frame{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);flex:auto;width:100%;min-width:0;min-height:240px;display:block}.core-doc-viewer__hint{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);flex:none;margin:0}`})))()}var p,m,h,g,_,v;function init_core_doc_viewer_constants(){return(init_core_doc_viewer_constants=e((()=>{p=`No source selected`,m=`Open a citation to view its document or website here.`,h=`Source unavailable`,g=`This source link cannot be opened in the viewer.`,_=`Website`,v=`If this document does not load, open it in a new tab.`})))()}function inferKind(e,t){let n=t?.trim().toLowerCase();return n===`pdf`?`pdf`:n===`web`?`web`:e.pathname.toLowerCase().endsWith(`.pdf`)?`pdf`:`web`}function parseCoreDocViewerSource(e){if(!e)return;let t=e.url?.trim();if(!t)return;let n;try{n=new URL(t)}catch{return}if(n.protocol!==`http:`&&n.protocol!==`https:`)return;let r=e.title?.trim()||n.hostname||`Source`;return{url:n.toString(),title:r,kind:inferKind(n,e.kind)}}function init_core_doc_viewer_model(){return(init_core_doc_viewer_model=e((()=>{})))()}var y;function init_core_doc_viewer$1(){return(init_core_doc_viewer$1=e((()=>{ee(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw(),init_core_doc_viewer(),s(),i(),ie(),se(),ae(),le(),ye(),init_core_doc_viewer_constants(),init_core_doc_viewer_model(),y=class CoreDocViewer{document=n(t);sanitizer=n(o);reloadToken=ne(0);host=te.required();source=c(()=>parseCoreDocViewerSource(this.host().dialog?.context),{debugName:`coreDocViewer.source`});hasContext=c(()=>!!this.host().dialog?.context,{debugName:`coreDocViewer.hasContext`});frameSrc=c(()=>{let e=this.source();if(!e)return null;let t=this.reloadToken();if(t===0)return e.url;try{let n=new URL(e.url);return n.searchParams.set(`_dsViewerReload`,String(t)),n.toString()}catch{return e.url}});safeFrameSrc=c(()=>{let e=this.frameSrc();return e?this.sanitizer.bypassSecurityTrustResourceUrl(e):null});emptyHeading=p;emptyDescription=m;invalidHeading=h;invalidDescription=g;pdfBadge=`PDF`;webBadge=_;fallbackHint=v;reload(){this.reloadToken.update(e=>e+1)}openInNewTab(){let e=this.source();e&&this.document.defaultView?.open(e.url,`_blank`,`noopener,noreferrer`)}kindBadge(e){return e.kind===`pdf`?this.pdfBadge:this.webBadge}static propDecorators={host:[{type:re,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},y=a([r({selector:`app-core-doc-viewer`,imports:[u,ce,oe,ue],template:d,host:{"data-test":`core-doc-viewer-root`},styles:[f]})],y)})))()}var b;function init_core_doc_viewer_metadata(){return(init_core_doc_viewer_metadata=e((()=>{b={type:`core-doc-viewer`,name:`Core Doc Viewer`,description:`Render cited PDF documents and websites in a host-owned dialog.`,category:`Data`,tags:[`core-doc-viewer`,`document`,`pdf`,`viewer`],icon:`file`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var x,S;function init_core_doc_viewer_docs(){return(init_core_doc_viewer_docs=e((()=>{x=[{packageName:`@design-system/ui`,className:`DsBadge`,selector:`ds-badge`},{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`}],S=[{name:`CoreDocViewer`,path:`apps/widgets/core/data-display/core-doc-viewer/src/app/core-doc-viewer.ts`,purpose:`Widget shell parsing dialog context, sanitizing frame URLs, and rendering the toolbar, iframe, and empty states.`},{name:`parseCoreDocViewerSource`,path:`apps/widgets/core/data-display/core-doc-viewer/src/app/models/core-doc-viewer.model.ts`,purpose:`Pure helper validating source URLs, resolving titles, and inferring PDF or website kind.`},{name:`WidgetContent`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container that supplies the widget body layout.`}]})))()}var C;function init_features_docs(){return(init_features_docs=e((()=>{C=[`Dialog-first viewer that reads a PDF or website source from host dialog context.`,`Parses and validates http and https URLs, resolves a fallback title, and infers PDF or website kind.`,`Renders a kind badge, title, URL, Reload, and Open in new tab toolbar.`,`Renders PDF sources in an unsandboxed iframe and websites in a sandboxed iframe with no-referrer policy.`,`Shows explicit empty and invalid source states when dialog context is absent or unsafe.`,`Shows a fallback hint because sites can refuse framing through X-Frame-Options or CSP.`]})))()}var w;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{w=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context.`,`Host actions: the widget declares onAction but does not emit host actions; the host owns dialog chrome and closing.`,`Host commands: none; core-chat opens this widget through HostCommandType.WidgetDialogOpen.`,`Interop: no published or subscribed message types.`,`Dialog context: url is required; optional title and kind (pdf or web) refine the source.`]})))()}var T;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{T=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`DialogContextPdf, DialogContextWeb, InvalidContext`,description:`Seeded PDF and website sources plus the invalid source error state.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Compact toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`Widget content without a selected source renders its empty state while no source loads.`},{name:`MockData`,description:`Seeded PDF dialog context renders a realistic document toolbar and frame with Actions spies.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`Invalid source context renders the danger source unavailable state.`}]})))()}var E;function init_docs(){return(init_docs=e((()=>{_e(),init_core_doc_viewer_metadata(),init_core_doc_viewer_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),E=he({metadata:b,features:C,designSystemComponents:x,customComponents:S,hostContract:w,storyGuide:T})})))()}function storybookDocumentUrl(e){return typeof document<`u`?new URL(e,document.baseURI).toString():`http://localhost:4500/${e}`}var D,O,k;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{D={url:storybookDocumentUrl(`index.json?view=pdf`),title:`Mock source document`,kind:`pdf`},O={url:storybookDocumentUrl(`index.json?view=web`),title:`Workspace reference page`,kind:`web`},k={url:`javascript:alert('invalid')`,title:`Invalid source`}})))()}var A,j,M;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:A}=__STORYBOOK_MODULE_TEST__),j=A().mockName(`core-doc-viewer.host.onAction`),M=A().mockName(`core-doc-viewer.frame.onRetry`)})))()}function createCoreDocViewerStoryArgs(e={}){return me(b,e)}var N;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{l(),init_core_doc_viewer_metadata(),N={desktop:{frameWidth:960,frameHeight:720},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_fixtures_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_core_doc_viewer_stories(){return(init_core_doc_viewer_stories=e((()=>{de(),l(),init_core_doc_viewer$1(),init_core_doc_viewer_metadata(),init_docs(),init_mocks(),P={title:`Widgets/Core/Data Display/Core Doc Viewer`,component:y,tags:[`autodocs`],decorators:[fe({imports:[ve]})],parameters:{layout:`centered`,docs:{description:{component:E}}},args:createCoreDocViewerStoryArgs(),argTypes:pe,render:e=>({props:{component:y,host:ge(b,e,{onAction:j}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},F={variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1},I={},L={args:createCoreDocViewerStoryArgs(F)},R={args:createCoreDocViewerStoryArgs({...N.desktop,...F,dialogContext:D})},z={args:createCoreDocViewerStoryArgs({...N.desktop,...F,dialogContext:O})},B={args:createCoreDocViewerStoryArgs({...F,dialogContext:k})},V={args:createCoreDocViewerStoryArgs(N.compact)},H={args:createCoreDocViewerStoryArgs({collapsed:!0})},U={args:createCoreDocViewerStoryArgs({manageable:!0})},W={args:createCoreDocViewerStoryArgs(N.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},G={args:createCoreDocViewerStoryArgs({loading:!0})},K={args:createCoreDocViewerStoryArgs({...F,loading:!0})},q={args:createCoreDocViewerStoryArgs({variant:`preview`,loading:!0})},J={args:createCoreDocViewerStoryArgs()},Y={args:createCoreDocViewerStoryArgs({...N.desktop,dialogContext:D})},X={args:createCoreDocViewerStoryArgs({error:`The document frame could not be prepared.`,showRetry:!0,onRetry:M})},Z={args:createCoreDocViewerStoryArgs({...F,error:`The document frame could not be prepared.`,showRetry:!0,onRetry:M})},Q={args:createCoreDocViewerStoryArgs({...F,dialogContext:k})},$=[`ResizableWidgetFrame`,`WindowFrame`,`DialogContextPdf`,`DialogContextWeb`,`InvalidContext`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`],I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs(WINDOW_OVERRIDES)
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
    ...WINDOW_OVERRIDES,
    dialogContext: CORE_DOC_VIEWER_PDF_CONTEXT
  })
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
    ...WINDOW_OVERRIDES,
    dialogContext: CORE_DOC_VIEWER_WEB_CONTEXT
  })
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...WINDOW_OVERRIDES,
    dialogContext: CORE_DOC_VIEWER_INVALID_CONTEXT
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.compact)
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    collapsed: true
  })
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    manageable: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...WINDOW_OVERRIDES,
    loading: true
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs()
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
    dialogContext: CORE_DOC_VIEWER_PDF_CONTEXT
  })
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    error: "The document frame could not be prepared.",
    showRetry: true,
    onRetry: coreDocViewerFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...WINDOW_OVERRIDES,
    error: "The document frame could not be prepared.",
    showRetry: true,
    onRetry: coreDocViewerFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...WINDOW_OVERRIDES,
    dialogContext: CORE_DOC_VIEWER_INVALID_CONTEXT
  })
}`,...Q.parameters?.docs?.source}}}})))()}init_core_doc_viewer_stories();export{H as Collapsed,V as CompactFrame,Q as ContentError,R as DialogContextPdf,z as DialogContextWeb,Z as ErrorWindow,X as ErrorWorkspace,B as InvalidContext,J as LoadingContent,q as LoadingPreview,K as LoadingWindow,G as LoadingWorkspace,U as Manageable,W as MobileViewport,Y as MockData,I as ResizableWidgetFrame,L as WindowFrame,$ as __namedExportsOrder,P as default};