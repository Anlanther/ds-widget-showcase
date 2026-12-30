import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ct as t,Ft as n,G as r,M as i,N as a,Pn as o,Rt as s,X as c,kn as l,o as u,p as d,s as f,z as p}from"./angular-platform-BXBICozA.js";import{n as m,t as h}from"./button-BrZs3S0a.js";import{n as g,t as ee}from"./badge-guKIGorL.js";import{n as _,t as v}from"./empty-state-BPJFUGCs.js";import{f as y,l as b}from"./iframe-rAEJxsgy.js";import{a as x,i as S,n as C,r as te,t as w}from"./widget-story-host-eacrCU5u.js";import{r as T,t as E}from"./widget-content-CrDEItwc.js";var D;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw=e((()=>{D=`<app-widget-content>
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
`})))()}var O;function init_core_doc_viewer(){return(init_core_doc_viewer=e((()=>{O=`:host{height:100%;min-height:0;display:block}.core-doc-viewer{gap:var(--ds-space-3);flex-direction:column;flex:auto;min-width:0;min-height:0;display:flex}.core-doc-viewer__toolbar{justify-content:space-between;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;flex:none;min-width:0;display:flex}.core-doc-viewer__meta{justify-content:flex-start;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;min-width:0;display:flex}.core-doc-viewer__title{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:100%;color:var(--ds-color-text);font-size:var(--ds-font-size-sm);overflow:hidden}.core-doc-viewer__url{text-overflow:ellipsis;white-space:nowrap;max-width:100%;color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);overflow:hidden}.core-doc-viewer__actions{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;flex:none;min-width:0;display:flex}.core-doc-viewer__frame{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);flex:auto;width:100%;min-width:0;min-height:240px;display:block}.core-doc-viewer__hint{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);flex:none;margin:0}`})))()}var k,A,j,M,N,P;function init_core_doc_viewer_constants(){return(init_core_doc_viewer_constants=e((()=>{k=`No source selected`,A=`Open a citation to view its document or website here.`,j=`Source unavailable`,M=`This source link cannot be opened in the viewer.`,N=`Website`,P=`If this document does not load, open it in a new tab.`})))()}function inferKind(e,t){let n=t?.trim().toLowerCase();return n===`pdf`?`pdf`:n===`web`?`web`:e.pathname.toLowerCase().endsWith(`.pdf`)?`pdf`:`web`}function parseCoreDocViewerSource(e){if(!e)return;let t=e.url?.trim();if(!t)return;let n;try{n=new URL(t)}catch{return}if(n.protocol!==`http:`&&n.protocol!==`https:`)return;let r=e.title?.trim()||n.hostname||`Source`;return{url:n.toString(),title:r,kind:inferKind(n,e.kind)}}function init_core_doc_viewer_model(){return(init_core_doc_viewer_model=e((()=>{})))()}var F;function init_core_doc_viewer$1(){return(init_core_doc_viewer$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc3BsYXkvY29yZS1kb2Mtdmlld2VyL3NyYy9hcHAvY29yZS1kb2Mtdmlld2VyLmh0bWw(),init_core_doc_viewer(),d(),i(),f(),g(),m(),_(),T(),init_core_doc_viewer_constants(),init_core_doc_viewer_model(),F=class CoreDocViewer{document=n(t);sanitizer=n(u);reloadToken=s(0);host=a.required();source=p(()=>parseCoreDocViewerSource(this.host().dialog?.context),{debugName:`coreDocViewer.source`});hasContext=p(()=>!!this.host().dialog?.context,{debugName:`coreDocViewer.hasContext`});frameSrc=p(()=>{let e=this.source();if(!e)return null;let t=this.reloadToken();if(t===0)return e.url;try{let n=new URL(e.url);return n.searchParams.set(`_dsViewerReload`,String(t)),n.toString()}catch{return e.url}});safeFrameSrc=p(()=>{let e=this.frameSrc();return e?this.sanitizer.bypassSecurityTrustResourceUrl(e):null});emptyHeading=k;emptyDescription=A;invalidHeading=j;invalidDescription=M;pdfBadge=`PDF`;webBadge=N;fallbackHint=P;reload(){this.reloadToken.update(e=>e+1)}openInNewTab(){let e=this.source();e&&this.document.defaultView?.open(e.url,`_blank`,`noopener,noreferrer`)}kindBadge(e){return e.kind===`pdf`?this.pdfBadge:this.webBadge}static propDecorators={host:[{type:c,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},F=l([r({selector:`app-core-doc-viewer`,imports:[E,ee,h,v],template:D,host:{"data-test":`core-doc-viewer-root`},styles:[O]})],F)})))()}var I;function init_core_doc_viewer_metadata(){return(init_core_doc_viewer_metadata=e((()=>{I={type:`core-doc-viewer`,name:`Core Doc Viewer`,description:`Render cited PDF documents and websites in a host-owned dialog.`,category:`Data`,tags:[`core-doc-viewer`,`document`,`pdf`,`viewer`],icon:`file`,iconTone:`primary`,defaultCols:4,defaultRows:4,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function storybookDocumentUrl(e){return typeof document<`u`?new URL(e,document.baseURI).toString():`http://localhost:4500/${e}`}function createCoreDocViewerStoryArgs(e={}){return C(I,e)}var L,R,z,B,V,H;function init_core_doc_viewer_mocks(){return(init_core_doc_viewer_mocks=e((()=>{S(),init_core_doc_viewer_metadata(),{fn:L}=__STORYBOOK_MODULE_TEST__,R={desktop:{frameWidth:960,frameHeight:720},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},z={url:storybookDocumentUrl(`index.json?view=pdf`),title:`Mock source document`,kind:`pdf`},B={url:storybookDocumentUrl(`index.json?view=web`),title:`Workspace reference page`,kind:`web`},V={url:`javascript:alert('invalid')`,title:`Invalid source`},H=L().mockName(`core-doc-viewer.host.onAction`)})))()}var U,W,G,K,q,J,Y,X,Z,Q,$;function init_core_doc_viewer_stories(){return(init_core_doc_viewer_stories=e((()=>{b(),S(),init_core_doc_viewer$1(),init_core_doc_viewer_metadata(),init_core_doc_viewer_mocks(),U={title:`Widgets/Core/Data Display/Core Doc Viewer`,component:F,tags:[`autodocs`],decorators:[y({imports:[w]})],parameters:{layout:`centered`,docs:{description:{component:I.description}}},args:createCoreDocViewerStoryArgs(),argTypes:x,render:e=>({props:{component:F,host:te(I,e,{onAction:H}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},W={},G={args:createCoreDocViewerStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},K={args:createCoreDocViewerStoryArgs({...R.desktop,variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,dialogContext:z})},q={args:createCoreDocViewerStoryArgs({...R.desktop,variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,dialogContext:B})},J={args:createCoreDocViewerStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,dialogContext:V})},Y={args:createCoreDocViewerStoryArgs(R.compact)},X={args:createCoreDocViewerStoryArgs({collapsed:!0})},Z={args:createCoreDocViewerStoryArgs({manageable:!0})},Q={args:createCoreDocViewerStoryArgs(R.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`DialogContextPdf`,`DialogContextWeb`,`InvalidContext`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    dialogContext: CORE_DOC_VIEWER_PDF_CONTEXT
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    dialogContext: CORE_DOC_VIEWER_WEB_CONTEXT
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    dialogContext: CORE_DOC_VIEWER_INVALID_CONTEXT
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_core_doc_viewer_stories();export{X as Collapsed,Y as CompactFrame,K as DialogContextPdf,q as DialogContextWeb,J as InvalidContext,Z as Manageable,Q as MobileViewport,W as ResizableWidgetFrame,G as WindowFrame,$ as __namedExportsOrder,U as default};