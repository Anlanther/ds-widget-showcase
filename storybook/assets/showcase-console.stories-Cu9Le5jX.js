import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,I as r,In as i,M as a,N as o,Q as s,Rt as c,V as l,X as ee,jn as u,nt as te,z as d}from"./angular-platform-DAXuvqrY.js";import{n as f,t as p}from"./button-lU-jj0SM.js";import{n as ne,t as re}from"./empty-state-M1y48O36.js";import{n as ie,r as ae,t as oe}from"./banner-CdZOdg6Z.js";import{l as se,p as ce,u as m}from"./iframe-Kq0ejUHf.js";import{a as le,i as ue,n as de,o as fe,r as pe,s as me,t as he}from"./widget-story-host-DLmSyAcn.js";import{r as ge,t as _e}from"./widget-content-lSYKgUfH.js";import{i as ve,t as ye}from"./widget-story-interactions-DaKHhkuF.js";import{n as be,t as xe}from"./input-Dx94elw2.js";import{n as Se,t as Ce}from"./toggle-hMZnhjLI.js";import{n as h,t as g}from"./select-DmXqemQ_.js";import{i as _,n as v,r as y,t as b}from"./host-command.service-sNTnOWba.js";function hostAccessPolicyId(e){return e.kind===`app`?`app:${e.appId}`:e.kind===`workspace`?`workspace:${e.appId}:${e.workspaceKey}`:e.appId?`widget:${e.appId}:${e.workspaceKey}:${e.widgetType}`:`widget:${e.widgetType}`}function init_host_access_model(){return(init_host_access_model=e((()=>{})))()}var we,Te,x;function init_host_access_service(){return(init_host_access_service=e((()=>{i(),a(),we={apps:[],widgetTypes:[]},Te={roles:[],groups:[]},x=class HostAccessAdminService{handlerState=c(null,{debugName:`hostAccessAdmin.handler`});connected=d(()=>this.handlerState()!==null,{debugName:`hostAccessAdmin.connected`});loaded=d(()=>this.handlerState()?.loaded()??!1,{debugName:`hostAccessAdmin.loaded`});loading=d(()=>this.handlerState()?.loading()??!1,{debugName:`hostAccessAdmin.loading`});saving=d(()=>this.handlerState()?.saving()??!1,{debugName:`hostAccessAdmin.saving`});error=d(()=>this.handlerState()?.error()??null,{debugName:`hostAccessAdmin.error`});revision=d(()=>this.handlerState()?.revision()??0,{debugName:`hostAccessAdmin.revision`});policies=d(()=>this.handlerState()?.policies()??[],{debugName:`hostAccessAdmin.policies`});targets=d(()=>this.handlerState()?.targets()??we,{debugName:`hostAccessAdmin.targets`});principals=d(()=>this.handlerState()?.principals()??Te,{debugName:`hostAccessAdmin.principals`});connect(e){return this.handlerState.set(e),()=>{this.handlerState()===e&&this.handlerState.set(null)}}async savePolicy(e){let t=this.handlerState();if(!t)return!1;try{return await t.savePolicy(e)}catch{return!1}}async removePolicy(e){let t=this.handlerState();if(!t)return!1;try{return await t.removePolicy(e)}catch{return!1}}async reload(){let e=this.handlerState();if(e)try{await e.reload()}catch{}}},x=u([te()],x)})))()}var Ee;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s=e((()=>{Ee=`<app-widget-content>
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

    <app-console-navigate (status)="onStatus($event)" />
    <app-console-navigation-lock (status)="onStatus($event)" />
    <app-console-access (status)="onStatus($event)" />
    <app-console-notifications (status)="onStatus($event)" />
</app-widget-content>
`})))()}var S;function init_showcase_console(){return(init_showcase_console=e((()=>{S=`:host{height:100%;min-height:0;display:block}`})))()}var C;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLWFjY2Vzcy9jb25zb2xlLWFjY2Vzcy5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLWFjY2Vzcy9jb25zb2xlLWFjY2Vzcy5odG1s=e((()=>{C=`<section
    class="showcase-console__section"
    aria-labelledby="showcase-console-access-heading"
    data-test="sconsole-access"
>
    <h3
        id="showcase-console-access-heading"
        class="showcase-console__section-title"
    >
        Workspace access
    </h3>
    @if (accessLoading()) {
    <ds-empty-state
        data-test="sconsole-access-loading"
        [fill]="true"
        [framed]="true"
        [loading]="true"
        loadingLabel="Loading access policies"
        heading="Workspace access"
        description="Loading access policies..."
    />
    } @else {
    <ds-select
        data-test="sconsole-access-app"
        label="Access app"
        placeholder="No apps available"
        [options]="accessAppOptions()"
        [value]="accessAppId()"
        [disabled]="!connected() || accessSaving() || accessAppOptions().length === 0"
        (valueChange)="onAccessAppSelect($event)"
    />
    <ds-select
        data-test="sconsole-access-workspace"
        label="Access workspace"
        placeholder="No workspaces available"
        [options]="accessWorkspaceOptions()"
        [value]="accessWorkspaceKey()"
        [disabled]="!connected() || accessSaving() || accessWorkspaceOptions().length === 0"
        (valueChange)="onAccessWorkspaceSelect($event)"
    />
    <p data-test="sconsole-access-current">
        Current policy: {{ currentWorkspacePolicyLabel() }}
    </p>
    <ds-select
        data-test="sconsole-access-level"
        label="Level"
        [options]="accessLevelOptions"
        [value]="accessLevel()"
        [disabled]="!connected() || accessSaving()"
        (valueChange)="onAccessLevelChange($event)"
    />
    <ds-select
        data-test="sconsole-access-roles"
        label="Audience roles"
        [multiple]="true"
        [options]="accessRoleOptions()"
        [value]="accessRoles()"
        [disabled]="!connected() || accessSaving() || accessLevel() === 'visible'"
        (valueChange)="onAccessRolesChange($event)"
    />
    <ds-select
        data-test="sconsole-access-groups"
        label="Audience groups"
        [multiple]="true"
        [options]="accessGroupOptions()"
        [value]="accessGroups()"
        [disabled]="!connected() || accessSaving() || accessLevel() === 'visible'"
        (valueChange)="onAccessGroupsChange($event)"
    />
    <ds-input
        data-test="sconsole-access-reason"
        label="Reason"
        placeholder="Why this workspace is restricted"
        [value]="accessReason()"
        [disabled]="!connected() || accessSaving() || accessLevel() === 'visible'"
        (valueChange)="accessReason.set($event)"
    />
    <ds-button
        variant="primary"
        iconStart="lock"
        data-test="sconsole-access-save"
        [fullWidth]="true"
        [disabled]="
            !connected() ||
            accessSaving() ||
            !accessApp() ||
            !accessWorkspaceKey()
        "
        (clicked)="saveWorkspaceAccess()"
    >
        Save workspace access
    </ds-button>
    @if (accessError(); as error) {
    <ds-banner
        tone="warning"
        role="status"
        size="sm"
        data-test="sconsole-access-error"
    >
        {{ error }}
        <ds-button
            dsBannerAction
            size="sm"
            variant="secondary"
            data-test="sconsole-access-retry"
            (clicked)="reloadAccess()"
        >
            Retry
        </ds-button>
    </ds-banner>
    } }
</section>
`})))()}var w;function init_console_access(){return(init_console_access=e((()=>{w=`:host{min-width:0;display:block}.showcase-console__section{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-muted);color:var(--ds-color-text);align-items:stretch;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-3);flex-direction:column;display:flex}.showcase-console__section-title{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;margin:0}`})))()}function isShowcaseConsoleNotificationVariant(e){return typeof e==`string`&&T.includes(e)}var T,E,D,O,De,Oe;function init_showcase_console_constants(){return(init_showcase_console_constants=e((()=>{T=[`neutral`,`info`,`success`,`warning`,`danger`],E=[{value:`neutral`,label:`Neutral`},{value:`info`,label:`Info`},{value:`success`,label:`Success`},{value:`warning`,label:`Warning`},{value:`danger`,label:`Danger`}],D=[{value:`both`,label:`Bell and snackbar`},{value:`bell`,label:`Bell only`},{value:`snackbar`,label:`Snackbar only`}],O=`info`,De=`both`,Oe=[{value:`visible`,label:`Visible`},{value:`readOnly`,label:`Read-only`},{value:`locked`,label:`Locked`},{value:`hidden`,label:`Hidden`}]})))()}function isShowcaseConsoleNotificationSurface(e){return e===`bell`||e===`snackbar`||e===`both`}function isShowcaseConsoleAccessLevel(e){return e===`visible`||e===`readOnly`||e===`locked`||e===`hidden`}function init_showcase_console_model(){return(init_showcase_console_model=e((()=>{})))()}function statusFromCommandResult(e,t){return e.ok?{ok:!0,message:t}:{ok:!1,message:e.reason}}function findWorkspacePolicy(e,t,n){let r=hostAccessPolicyId({kind:`workspace`,appId:t,workspaceKey:n});return e.find(e=>e.id===r)}function workspacePolicyLabel(e){if(!e)return`Default: visible`;if(e.visibleTo)return`Restricted audience`;let t=[...new Set(e.rules.map(e=>e.level))];return t.length>0?t.join(`, `):`Default: visible`}function buildWorkspaceAccessPolicy(e,t,n,r,i,a){let o={kind:`workspace`,appId:e,workspaceKey:t};return{id:hostAccessPolicyId(o),resource:o,rules:n===`visible`?[]:[{level:n,...r.length>0?{roles:r}:{},...i.length>0?{groups:i}:{},...a?{reason:a}:{}}]}}function init_showcase_console_utils(){return(init_showcase_console_utils=e((()=>{init_host_access_model()})))()}var k;function init_console_access$1(){return(init_console_access$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLWFjY2Vzcy9jb25zb2xlLWFjY2Vzcy5odG1s(),init_console_access(),a(),ae(),f(),ne(),be(),h(),init_host_access_service(),v(),init_showcase_console_constants(),init_showcase_console_model(),init_showcase_console_utils(),k=class ConsoleAccess{hostCommands=t(b);hostAccess=t(x);connected=this.hostCommands.connected;accessLoading=this.hostAccess.loading;accessTargets=this.hostAccess.targets;accessPolicies=this.hostAccess.policies;accessSaving=this.hostAccess.saving;accessError=this.hostAccess.error;accessApps=d(()=>this.accessTargets().apps,{debugName:`showcaseConsole.accessApps`});accessAppId=l({source:this.accessApps,computation:(e,t)=>{let n=t?.value??null;return n&&e.some(e=>e.id===n)?n:e[0]?.id??null},debugName:`showcaseConsole.accessAppId`});accessApp=d(()=>this.accessApps().find(e=>e.id===this.accessAppId())??this.accessApps()[0],{debugName:`showcaseConsole.accessApp`});accessWorkspaceKey=l({source:this.accessApp,computation:(e,t)=>{let n=t?.value??null;return n&&e?.workspaces.some(e=>e.key===n)?n:e?.workspaces[0]?.key??null},debugName:`showcaseConsole.accessWorkspaceKey`});accessAppOptions=d(()=>this.accessApps().map(e=>({value:e.id,label:e.name,icon:e.icon})),{debugName:`showcaseConsole.accessAppOptions`});accessWorkspaceOptions=d(()=>(this.accessApp()?.workspaces??[]).map(e=>({value:e.key,label:e.label})),{debugName:`showcaseConsole.accessWorkspaceOptions`});accessRoleOptions=d(()=>this.hostAccess.principals().roles.map(e=>({value:e,label:e})),{debugName:`showcaseConsole.accessRoleOptions`});accessGroupOptions=d(()=>this.hostAccess.principals().groups.map(e=>({value:e,label:e})),{debugName:`showcaseConsole.accessGroupOptions`});accessLevelOptions=Oe;accessLevel=c(`locked`,{debugName:`showcaseConsole.accessLevel`});accessRoles=c([],{debugName:`showcaseConsole.accessRoles`});accessGroups=c([],{debugName:`showcaseConsole.accessGroups`});accessReason=c(``,{debugName:`showcaseConsole.accessReason`});currentWorkspacePolicy=d(()=>{let e=this.accessApp(),t=this.accessWorkspaceKey();if(e&&t)return findWorkspacePolicy(this.accessPolicies(),e.id,t)});currentWorkspacePolicyLabel=d(()=>workspacePolicyLabel(this.currentWorkspacePolicy()));status=r();onAccessAppSelect(e){typeof e==`string`&&this.accessAppId.set(e)}onAccessWorkspaceSelect(e){typeof e==`string`&&this.accessWorkspaceKey.set(e)}onAccessLevelChange(e){isShowcaseConsoleAccessLevel(e)&&this.accessLevel.set(e)}onAccessRolesChange(e){this.accessRoles.set(Array.isArray(e)?e.filter(e=>typeof e==`string`):[])}onAccessGroupsChange(e){this.accessGroups.set(Array.isArray(e)?e.filter(e=>typeof e==`string`):[])}reloadAccess(){this.hostAccess.reload()}async saveWorkspaceAccess(){let e=this.accessApp(),t=this.accessWorkspaceKey();if(!e||!t)return;let n=this.accessLevel(),r=this.accessRoles(),i=this.accessGroups();if(n!==`visible`&&r.length===0&&i.length===0){this.status.emit({ok:!1,message:`Select at least one role or group for the workspace rule.`});return}let a=buildWorkspaceAccessPolicy(e.id,t,n,r,i,this.accessReason().trim()),o=await this.hostAccess.savePolicy(a);this.status.emit(o?{ok:!0,message:`Saved workspace access policy`}:{ok:!1,message:this.hostAccess.error()??`Workspace access policy could not be saved.`})}static propDecorators={status:[{type:s,args:[`status`]}]}},k=u([n({selector:`app-console-access`,imports:[oe,ie,p,re,xe,g],template:C,styles:[w]})],k)})))()}var ke;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRlL2NvbnNvbGUtbmF2aWdhdGUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRlL2NvbnNvbGUtbmF2aWdhdGUuaHRtbA=e((()=>{ke=`<section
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
`})))()}var Ae;function init_console_navigate(){return(init_console_navigate=e((()=>{Ae=`:host{min-width:0;display:block}.showcase-console__section{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-muted);color:var(--ds-color-text);align-items:stretch;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-3);flex-direction:column;display:flex}.showcase-console__section-title{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;margin:0}`})))()}var A;function init_console_navigate$1(){return(init_console_navigate$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRlL2NvbnNvbGUtbmF2aWdhdGUuaHRtbA(),init_console_navigate(),a(),f(),h(),v(),_(),init_showcase_console_utils(),A=class ConsoleNavigate{hostCommands=t(b);connected=this.hostCommands.connected;apps=this.hostCommands.apps;status=r();selectedAppId=l({source:this.apps,computation:(e,t)=>{let n=t?.value??null;return n&&e.some(e=>e.appId===n)?n:e[0]?.appId??null},debugName:`showcaseConsole.selectedAppId`});selectedApp=d(()=>this.apps().find(e=>e.appId===this.selectedAppId())??this.apps()[0],{debugName:`showcaseConsole.selectedApp`});selectedWorkspaceId=l({source:this.selectedApp,computation:(e,t)=>{let n=t?.value??null;return n&&e?.workspaces.some(e=>e.id===n)?n:e?.workspaces[0]?.id??null},debugName:`showcaseConsole.selectedWorkspaceId`});appOptions=d(()=>this.apps().map(e=>({value:e.appId,label:e.name,icon:e.icon})),{debugName:`showcaseConsole.appOptions`});workspaceOptions=d(()=>(this.selectedApp()?.workspaces??[]).map(e=>({value:e.id,label:e.label})),{debugName:`showcaseConsole.workspaceOptions`});onAppSelect(e){typeof e==`string`&&(this.selectedAppId.set(e),this.status.emit(null))}onWorkspaceSelect(e){typeof e==`string`&&this.selectedWorkspaceId.set(e)}openApp(){let e=this.selectedApp();if(!e)return;let t=this.selectedWorkspaceId()??void 0,n=this.hostCommands.execute({type:y.AppOpen,appId:e.appId,workspaceId:t}),r=e.workspaces.find(e=>e.id===t);this.report(n,r?`Opened ${e.name} in ${r.label}`:`Opened ${e.name}`)}report(e,t){this.status.emit(statusFromCommandResult(e,t))}static propDecorators={status:[{type:s,args:[`status`]}]}},A=u([n({selector:`app-console-navigate`,imports:[p,g],template:ke,styles:[Ae]})],A)})))()}var je;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRpb24tbG9jay9jb25zb2xlLW5hdmlnYXRpb24tbG9jay5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRpb24tbG9jay9jb25zb2xlLW5hdmlnYXRpb24tbG9jay5odG1s=e((()=>{je=`<section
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
`})))()}var Me;function init_console_navigation_lock(){return(init_console_navigation_lock=e((()=>{Me=`:host{min-width:0;display:block}.showcase-console__section{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-muted);color:var(--ds-color-text);align-items:stretch;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-3);flex-direction:column;display:flex}.showcase-console__section-title{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;margin:0}`})))()}var j;function init_console_navigation_lock$1(){return(init_console_navigation_lock$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5hdmlnYXRpb24tbG9jay9jb25zb2xlLW5hdmlnYXRpb24tbG9jay5odG1s(),init_console_navigation_lock(),a(),Se(),v(),_(),init_showcase_console_utils(),j=class ConsoleNavigationLock{hostCommands=t(b);connected=this.hostCommands.connected;navigationLocked=this.hostCommands.navigationLocked;status=r();onNavigationLockChange(e){let t=this.hostCommands.execute({type:y.NavigationSetLocked,locked:e});this.status.emit(statusFromCommandResult(t,e?`Navigation locked`:`Navigation unlocked`))}static propDecorators={status:[{type:s,args:[`status`]}]}},j=u([n({selector:`app-console-navigation-lock`,imports:[Ce],template:je,styles:[Me]})],j)})))()}var Ne;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5vdGlmaWNhdGlvbnMvY29uc29sZS1ub3RpZmljYXRpb25zLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5vdGlmaWNhdGlvbnMvY29uc29sZS1ub3RpZmljYXRpb25zLmh0bWw=e((()=>{Ne=`<section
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
`})))()}var Pe;function init_console_notifications(){return(init_console_notifications=e((()=>{Pe=`:host{min-width:0;display:block}.showcase-console__section{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-muted);color:var(--ds-color-text);align-items:stretch;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-3);flex-direction:column;display:flex}.showcase-console__section-title{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;margin:0}`})))()}var M;function init_console_notifications$1(){return(init_console_notifications$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvY29tcG9uZW50cy9jb25zb2xlLW5vdGlmaWNhdGlvbnMvY29uc29sZS1ub3RpZmljYXRpb25zLmh0bWw(),init_console_notifications(),a(),f(),be(),h(),v(),_(),init_showcase_console_constants(),init_showcase_console_model(),init_showcase_console_utils(),M=class ConsoleNotifications{hostCommands=t(b);connected=this.hostCommands.connected;variantOptions=E;surfaceOptions=D;notificationTitle=c(``,{debugName:`showcaseConsole.notificationTitle`});notificationMessage=c(``,{debugName:`showcaseConsole.notificationMessage`});notificationVariant=c(O,{debugName:`showcaseConsole.notificationVariant`});notificationSurface=c(De,{debugName:`showcaseConsole.notificationSurface`});canSendNotification=d(()=>this.connected()&&this.notificationMessage().trim().length>0,{debugName:`showcaseConsole.canSendNotification`});status=r();onVariantChange(e){isShowcaseConsoleNotificationVariant(e)&&this.notificationVariant.set(e)}onSurfaceChange(e){isShowcaseConsoleNotificationSurface(e)&&this.notificationSurface.set(e)}sendNotification(){let e=this.notificationMessage().trim();if(!e)return;let t=this.notificationTitle().trim()||void 0,n=this.hostCommands.execute({type:y.NotificationShow,notification:{title:t,message:e,variant:this.notificationVariant(),surface:this.notificationSurface()}});n.ok&&this.notificationMessage.set(``),this.status.emit(statusFromCommandResult(n,`Notification sent`))}static propDecorators={status:[{type:s,args:[`status`]}]}},M=u([n({selector:`app-console-notifications`,imports:[p,xe,g],template:Ne,styles:[Pe]})],M)})))()}var N;function init_showcase_console$1(){return(init_showcase_console$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kaWFnbm9zdGljcy9zaG93Y2FzZS1jb25zb2xlL3NyYy9hcHAvc2hvd2Nhc2UtY29uc29sZS5odG1s(),init_showcase_console(),a(),ae(),v(),ge(),init_console_access$1(),init_console_navigate$1(),init_console_navigation_lock$1(),init_console_notifications$1(),N=class ShowcaseConsole{hostCommands=t(b);host=o.required();connected=this.hostCommands.connected;status=c(null,{debugName:`showcaseConsole.status`});onStatus(e){this.status.set(e)}static propDecorators={host:[{type:ee,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},N=u([n({selector:`app-showcase-console`,imports:[_e,oe,k,A,j,M],template:Ee,host:{"data-test":`sconsole-root`},styles:[S]})],N)})))()}var P;function init_showcase_console_metadata(){return(init_showcase_console_metadata=e((()=>{P={type:`showcase-console`,name:`Showcase Console`,description:`Triggers showcase navigation, navigation lock, and notifications.`,category:`Developer tools`,tags:[`console`,`navigation`,`notifications`,`demo`],icon:`code`,iconTone:`primary`,defaultCols:4,defaultRows:8,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var Fe,Ie;function init_showcase_console_docs(){return(init_showcase_console_docs=e((()=>{Fe=[{packageName:`@design-system/ui`,className:`DsBanner`,selector:`ds-banner`},{packageName:`@design-system/ui`,className:`DsBannerAction`,selector:`[dsBannerAction]`},{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`},{packageName:`@design-system/forms`,className:`DsInput`,selector:`ds-input`},{packageName:`@design-system/forms`,className:`DsSelect`,selector:`ds-select`},{packageName:`@design-system/forms`,className:`DsToggle`,selector:`ds-toggle`}],Ie=[{name:`ShowcaseConsole`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/showcase-console.ts`,purpose:`Widget shell with disconnected warning, shared status banner, and section composition.`},{name:`ConsoleNavigate`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/components/console-navigate/console-navigate.ts`,purpose:`App and workspace selection section that executes app open host commands.`},{name:`ConsoleNavigationLock`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/components/console-navigation-lock/console-navigation-lock.ts`,purpose:`Navigation lock toggle section mirroring host navigation state.`},{name:`ConsoleAccess`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/components/console-access/console-access.ts`,purpose:`Workspace access form section with loading state, policy lookup, retry, and save action.`},{name:`ConsoleNotifications`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/components/console-notifications/console-notifications.ts`,purpose:`Notification draft section that executes notification show host commands.`},{name:`showcase-console.utils`,path:`apps/widgets/core/diagnostics/showcase-console/src/app/utils/showcase-console.utils.ts`,purpose:`Command status mapping, workspace policy lookup and labeling, and access policy building.`},{name:`WidgetContent`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container that supplies the widget body layout.`}]})))()}var Le;function init_features_docs(){return(init_features_docs=e((()=>{Le=[`Composes navigate, navigation lock, workspace access, and notification sections in one console.`,`Navigate section lists host app targets and workspaces and executes HostCommandType.AppOpen.`,`Navigation lock toggles HostCommandType.NavigationSetLocked and mirrors the host navigationLocked signal.`,`Workspace access edits persisted host access policies with loading, error, and retry states.`,`Notifications send HostCommandType.NotificationShow with title, message, variant, and surface.`,`Shared inline status banners report success and failure results, and a warning banner shows when no host is connected.`]})))()}var Re;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{Re=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host commands: executes AppOpen, NavigationSetLocked, and NotificationShow through HostCommandService with result status banners.`,`Host access: ConsoleAccess saves and reloads host access policies through HostAccessAdminService.`,`Host actions: the widget does not emit onAction notifications; section results render inline banners.`,`Interop: no published or subscribed message types.`]})))()}var F;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{F=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Stacked section wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`A pending host access service shows the workspace access ds-empty-state loading state.`},{name:`MockData`,description:`Fixture host command and access handlers populate app targets, workspaces, and roles with Actions spies.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`A failing host access service shows the access error banner with a Retry action.`},{name:`ActionError`,description:`A failing host command handler shows the command failure status banner after opening an app.`}]})))()}var ze;function init_docs(){return(init_docs=e((()=>{me(),init_showcase_console_metadata(),init_showcase_console_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),ze=fe({metadata:P,features:Le,designSystemComponents:Fe,customComponents:Ie,hostContract:Re,storyGuide:F})})))()}var Be,Ve,He,Ue;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{Be=[{appId:`core-dashboard`,name:`Core Dashboard`,icon:`layout-dashboard`,workspaces:[{id:`typical-dashboard`,label:`Typical dashboard`},{id:`showcase-interactions`,label:`Showcase interactions`}]},{appId:`ops-console`,name:`Ops Console`,icon:`activity`,workspaces:[{id:`monitoring`,label:`Monitoring`}]}],Ve={apps:[{id:`core-dashboard`,slug:`core-dashboard`,name:`Core Dashboard`,icon:`layout-dashboard`,workspaces:[{key:`typical-dashboard`,label:`Typical dashboard`,description:`Grid, chart, and filter placements.`},{key:`showcase-interactions`,label:`Showcase interactions`,description:`Messaging and console widgets.`}]},{id:`ops-console`,slug:`ops-console`,name:`Ops Console`,icon:`activity`,workspaces:[{key:`monitoring`,label:`Monitoring`,description:`Operational monitoring workspace.`}]}],widgetTypes:[`core-grid`,`core-chart`,`showcase-console`]},He={roles:[`admin`,`analyst`],groups:[`research`,`trading`]},Ue=[]})))()}async function playShowcaseConsoleOpenApp(e){await ye(e,`sconsole-open-app`)}function init_play_mocks(){return(init_play_mocks=e((()=>{ve()})))()}var I,We,L,Ge,Ke,qe;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:I}=__STORYBOOK_MODULE_TEST__),We=I().mockName(`showcase-console.host.onAction`),L=I().mockName(`showcase-console.frame.onRetry`),Ge=I().mockName(`showcase-console.hostCommand.execute`),Ke=I().mockName(`showcase-console.access.savePolicy`),qe=I().mockName(`showcase-console.access.reload`)})))()}function createHostCommandService(e={}){let t=new b,n=c(Be),r=c(!1);return t.connect({apps:n,navigationLocked:r,execute:t=>(Ge(t),e.fail?{ok:!1,reason:`Navigation is locked by the showcase host.`}:(t.type===`navigation.setLocked`&&r.set(t.locked),{ok:!0}))}),t}function createHostAccessService(e={}){let t=new x;return t.connect({loaded:c(!e.loading&&!e.error),loading:c(!!e.loading),saving:c(!1),error:c(e.error??null),revision:c(1),policies:c(Ue),targets:c(Ve),principals:c(He),savePolicy:async e=>(Ke(e),!0),removePolicy:async e=>!0,reload:async()=>{qe()}}),t}var Je,Ye,Xe,Ze;function init_providers_mocks(){return(init_providers_mocks=e((()=>{a(),init_host_access_service(),v(),init_fixtures_mocks(),init_spies_mocks(),Je=[{provide:b,useValue:createHostCommandService()},{provide:x,useValue:createHostAccessService()}],Ye=[{provide:b,useValue:createHostCommandService()},{provide:x,useValue:createHostAccessService({loading:!0})}],Xe=[{provide:b,useValue:createHostCommandService()},{provide:x,useValue:createHostAccessService({error:`Access policies could not be loaded from the host.`})}],Ze=[{provide:b,useValue:createHostCommandService({fail:!0})},{provide:x,useValue:createHostAccessService()}]})))()}function createShowcaseConsoleStoryArgs(e={}){return de(P,e)}var R;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{ue(),init_showcase_console_metadata(),R={desktop:{frameWidth:480,frameHeight:620},mockData:{frameWidth:560,frameHeight:760},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:620}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_play_mocks(),init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var Qe,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$,$e;function init_showcase_console_stories(){return(init_showcase_console_stories=e((()=>{se(),ue(),init_showcase_console$1(),init_showcase_console_metadata(),init_docs(),init_mocks(),Qe={title:`Widgets/Core/Diagnostics/Showcase Console`,component:N,tags:[`autodocs`],decorators:[ce({imports:[he]})],parameters:{layout:`centered`,docs:{description:{component:ze}}},args:createShowcaseConsoleStoryArgs(),argTypes:le,render:e=>({props:{component:N,host:pe(P,e,{onAction:We}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},z={},B={args:createShowcaseConsoleStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},V={args:createShowcaseConsoleStoryArgs(R.compact)},H={args:createShowcaseConsoleStoryArgs({collapsed:!0})},U={args:createShowcaseConsoleStoryArgs({manageable:!0})},W={args:createShowcaseConsoleStoryArgs(R.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},G={args:createShowcaseConsoleStoryArgs({loading:!0})},K={args:createShowcaseConsoleStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},q={args:createShowcaseConsoleStoryArgs({variant:`preview`,loading:!0})},J={args:createShowcaseConsoleStoryArgs(R.desktop),decorators:[m({providers:Ye})]},Y={args:createShowcaseConsoleStoryArgs(R.mockData),decorators:[m({providers:Je})]},X={args:createShowcaseConsoleStoryArgs({error:`The showcase host did not respond within the expected time.`,showRetry:!0,onRetry:L})},Z={args:createShowcaseConsoleStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The showcase host did not respond within the expected time.`,showRetry:!0,onRetry:L})},Q={args:createShowcaseConsoleStoryArgs(R.desktop),decorators:[m({providers:Xe})]},$={args:createShowcaseConsoleStoryArgs(R.desktop),decorators:[m({providers:Ze})],play:async({canvasElement:e})=>{await playShowcaseConsoleOpenApp(e)}},$e=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`,`ActionError`],z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.compact)
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    collapsed: true
  })
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    manageable: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: SHOWCASE_CONSOLE_PENDING_CONTENT_PROVIDERS
  })]
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: SHOWCASE_CONSOLE_FIXTURE_PROVIDERS
  })]
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    error: "The showcase host did not respond within the expected time.",
    showRetry: true,
    onRetry: showcaseConsoleFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The showcase host did not respond within the expected time.",
    showRetry: true,
    onRetry: showcaseConsoleFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: SHOWCASE_CONSOLE_FAILING_CONTENT_PROVIDERS
  })]
}`,...Q.parameters?.docs?.source}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: SHOWCASE_CONSOLE_FAILING_ACTION_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playShowcaseConsoleOpenApp(canvasElement);
  }
}`,...$.parameters?.docs?.source}}}})))()}init_showcase_console_stories();export{$ as ActionError,H as Collapsed,V as CompactFrame,Q as ContentError,Z as ErrorWindow,X as ErrorWorkspace,J as LoadingContent,q as LoadingPreview,K as LoadingWindow,G as LoadingWorkspace,U as Manageable,W as MobileViewport,Y as MockData,z as ResizableWidgetFrame,B as WindowFrame,$e as __namedExportsOrder,Qe as default};