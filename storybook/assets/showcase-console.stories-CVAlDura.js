import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,M as r,N as i,Pn as a,Rt as o,V as s,X as c,kn as l,z as u}from"./angular-platform-BXBICozA.js";import{n as d,t as f}from"./button-BrZs3S0a.js";import{r as p,t as m}from"./banner-CEwREIbz.js";import{f as h,l as g}from"./iframe-rAEJxsgy.js";import{a as _,i as v,n as y,r as b,t as x}from"./widget-story-host-eacrCU5u.js";import{r as S,t as C}from"./widget-content-CrDEItwc.js";import{n as w,t as T}from"./input-DvC-G9B1.js";import{n as E,t as D}from"./toggle-BZQ6YXE-.js";import{n as O,t as k}from"./select-CwMZfj-r.js";import{i as A,n as j,r as M,t as N}from"./host-command.service-D3S6Y-b7.js";var P;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s=e((()=>{P=`<app-widget-content>
    @if (!connected()) {
    <ds-banner
        tone="warning"
        icon="alert-triangle"
        role="status"
        size="sm"
        data-test="sconsole-disconnected"
    >
        Host commands are unavailable. Open this widget inside showcase to
        control navigation and notifications.
    </ds-banner>
    } @if (status(); as result) {
    <ds-banner
        data-test="sconsole-status"
        [tone]="result.ok ? 'success' : 'warning'"
        [icon]="result.ok ? 'check' : 'alert-triangle'"
        role="status"
        size="sm"
    >
        {{ result.message }}
    </ds-banner>
    }

    <section
        class="showcase-console__section"
        aria-labelledby="showcase-console-navigate-heading"
        data-test="sconsole-navigate"
    >
        <h3
            id="showcase-console-navigate-heading"
            class="showcase-console__section-title"
        >
            Navigate
        </h3>
        <ds-select
            data-test="sconsole-app"
            label="App"
            placeholder="No apps available"
            [options]="appOptions()"
            [value]="selectedAppId()"
            [disabled]="!connected() || appOptions().length === 0"
            (valueChange)="onAppSelect($event)"
        />
        <ds-select
            data-test="sconsole-workspace"
            label="Workspace"
            placeholder="No workspaces available"
            [options]="workspaceOptions()"
            [value]="selectedWorkspaceId()"
            [disabled]="!connected() || workspaceOptions().length === 0"
            (valueChange)="onWorkspaceSelect($event)"
        />
        <ds-button
            variant="primary"
            iconStart="code"
            data-test="sconsole-open-app"
            [fullWidth]="true"
            [disabled]="!connected() || !selectedApp()"
            (clicked)="openApp()"
        >
            Open app
        </ds-button>
    </section>

    <section
        class="showcase-console__section"
        aria-labelledby="showcase-console-lock-heading"
        data-test="sconsole-lock-section"
    >
        <h3
            id="showcase-console-lock-heading"
            class="showcase-console__section-title"
        >
            Navigation lock
        </h3>
        <ds-toggle
            data-test="sconsole-lock"
            label="Block navigation"
            description="Stops tabs, apps, workspaces, and URL changes while enabled."
            [checked]="navigationLocked()"
            [disabled]="!connected()"
            (changed)="onNavigationLockChange($event)"
        />
    </section>

    <section
        class="showcase-console__section"
        aria-labelledby="showcase-console-notify-heading"
        data-test="sconsole-notify"
    >
        <h3
            id="showcase-console-notify-heading"
            class="showcase-console__section-title"
        >
            Notifications
        </h3>
        <ds-input
            data-test="sconsole-notify-title"
            label="Title (optional)"
            placeholder="Notification title"
            [value]="notificationTitle()"
            [disabled]="!connected()"
            (valueChange)="notificationTitle.set($event)"
        />
        <ds-input
            data-test="sconsole-notify-message"
            label="Message"
            placeholder="Notification message"
            [value]="notificationMessage()"
            [disabled]="!connected()"
            (valueChange)="notificationMessage.set($event)"
        />
        <ds-select
            data-test="sconsole-notify-variant"
            label="Variant"
            [options]="variantOptions"
            [value]="notificationVariant()"
            [disabled]="!connected()"
            (valueChange)="onVariantChange($event)"
        />
        <ds-select
            data-test="sconsole-notify-surface"
            label="Surface"
            [options]="surfaceOptions"
            [value]="notificationSurface()"
            [disabled]="!connected()"
            (valueChange)="onSurfaceChange($event)"
        />
        <ds-button
            variant="primary"
            iconStart="bell"
            data-test="sconsole-notify-send"
            [fullWidth]="true"
            [disabled]="!connected() || !canSendNotification()"
            (clicked)="sendNotification()"
        >
            Send notification
        </ds-button>
    </section>
</app-widget-content>
`})))()}var F;function init_showcase_console(){return(init_showcase_console=e((()=>{F=`:host{height:100%;min-height:0;display:block}.showcase-console__section{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-muted);color:var(--ds-color-text);align-items:stretch;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-3);flex-direction:column;display:flex}.showcase-console__section-title{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;margin:0}`})))()}function isShowcaseConsoleNotificationVariant(e){return typeof e==`string`&&I.includes(e)}var I,L,R,z,B;function init_showcase_console_constants(){return(init_showcase_console_constants=e((()=>{I=[`neutral`,`info`,`success`,`warning`,`danger`],L=[{value:`neutral`,label:`Neutral`},{value:`info`,label:`Info`},{value:`success`,label:`Success`},{value:`warning`,label:`Warning`},{value:`danger`,label:`Danger`}],R=[{value:`both`,label:`Bell and snackbar`},{value:`bell`,label:`Bell only`},{value:`snackbar`,label:`Snackbar only`}],z=`info`,B=`both`})))()}function isShowcaseConsoleNotificationSurface(e){return e===`bell`||e===`snackbar`||e===`both`}function init_showcase_console_model(){return(init_showcase_console_model=e((()=>{})))()}var V;function init_showcase_console$1(){return(init_showcase_console$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s(),init_showcase_console(),r(),p(),d(),w(),O(),E(),j(),A(),S(),init_showcase_console_constants(),init_showcase_console_model(),V=class ShowcaseConsole{hostCommands=t(N);host=i.required();connected=this.hostCommands.connected;apps=this.hostCommands.apps;navigationLocked=this.hostCommands.navigationLocked;variantOptions=L;surfaceOptions=R;selectedAppId=s({source:this.apps,computation:(e,t)=>{let n=t?.value??null;return n&&e.some(e=>e.appId===n)?n:e[0]?.appId??null},debugName:`showcaseConsole.selectedAppId`});selectedApp=u(()=>this.apps().find(e=>e.appId===this.selectedAppId())??this.apps()[0],{debugName:`showcaseConsole.selectedApp`});selectedWorkspaceId=s({source:this.selectedApp,computation:(e,t)=>{let n=t?.value??null;return n&&e?.workspaces.some(e=>e.id===n)?n:e?.workspaces[0]?.id??null},debugName:`showcaseConsole.selectedWorkspaceId`});appOptions=u(()=>this.apps().map(e=>({value:e.appId,label:e.name,icon:e.icon})),{debugName:`showcaseConsole.appOptions`});workspaceOptions=u(()=>(this.selectedApp()?.workspaces??[]).map(e=>({value:e.id,label:e.label})),{debugName:`showcaseConsole.workspaceOptions`});notificationTitle=o(``,{debugName:`showcaseConsole.notificationTitle`});notificationMessage=o(``,{debugName:`showcaseConsole.notificationMessage`});notificationVariant=o(z,{debugName:`showcaseConsole.notificationVariant`});notificationSurface=o(B,{debugName:`showcaseConsole.notificationSurface`});status=o(null,{debugName:`showcaseConsole.status`});canSendNotification=u(()=>this.connected()&&this.notificationMessage().trim().length>0,{debugName:`showcaseConsole.canSendNotification`});onAppSelect(e){typeof e==`string`&&(this.selectedAppId.set(e),this.status.set(null))}onWorkspaceSelect(e){typeof e==`string`&&this.selectedWorkspaceId.set(e)}onNavigationLockChange(e){let t=this.hostCommands.execute({type:M.NavigationSetLocked,locked:e});this.report(t,e?`Navigation locked`:`Navigation unlocked`)}onVariantChange(e){isShowcaseConsoleNotificationVariant(e)&&this.notificationVariant.set(e)}onSurfaceChange(e){isShowcaseConsoleNotificationSurface(e)&&this.notificationSurface.set(e)}openApp(){let e=this.selectedApp();if(!e)return;let t=this.selectedWorkspaceId()??void 0,n=this.hostCommands.execute({type:M.AppOpen,appId:e.appId,workspaceId:t}),r=e.workspaces.find(e=>e.id===t);this.report(n,r?`Opened ${e.name} in ${r.label}`:`Opened ${e.name}`)}sendNotification(){let e=this.notificationMessage().trim();if(!e)return;let t=this.notificationTitle().trim()||void 0,n=this.hostCommands.execute({type:M.NotificationShow,notification:{title:t,message:e,variant:this.notificationVariant(),surface:this.notificationSurface()}});n.ok&&this.notificationMessage.set(``),this.report(n,`Notification sent`)}report(e,t){this.status.set(e.ok?{ok:!0,message:t}:{ok:!1,message:e.reason})}static propDecorators={host:[{type:c,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=l([n({selector:`app-showcase-console`,imports:[C,m,f,T,k,D],template:P,host:{"data-test":`sconsole-root`},styles:[F]})],V)})))()}var H;function init_showcase_console_metadata(){return(init_showcase_console_metadata=e((()=>{H={type:`showcase-console`,name:`Showcase Console`,description:`Triggers showcase navigation, navigation lock, and notifications.`,category:`Developer tools`,tags:[`console`,`navigation`,`notifications`,`demo`],icon:`code`,iconTone:`primary`,defaultCols:4,defaultRows:8,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createShowcaseConsoleStoryArgs(e={}){return y(H,e)}var U,W,G;function init_showcase_console_mocks(){return(init_showcase_console_mocks=e((()=>{v(),init_showcase_console_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:480,frameHeight:620},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:620}},G=U().mockName(`showcase-console.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_showcase_console_stories(){return(init_showcase_console_stories=e((()=>{g(),v(),init_showcase_console$1(),init_showcase_console_metadata(),init_showcase_console_mocks(),K={title:`Widgets/Core/Diagnostics/Showcase Console`,component:V,tags:[`autodocs`],decorators:[h({imports:[x]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createShowcaseConsoleStoryArgs(),argTypes:_,render:e=>({props:{component:V,host:b(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createShowcaseConsoleStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createShowcaseConsoleStoryArgs(W.compact)},X={args:createShowcaseConsoleStoryArgs({collapsed:!0})},Z={args:createShowcaseConsoleStoryArgs({manageable:!0})},Q={args:createShowcaseConsoleStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_showcase_console_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};