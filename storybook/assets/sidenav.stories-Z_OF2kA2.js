import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,In as r,M as i,N as a,Q as o,X as s,jn as c,z as l}from"./angular-platform-DAXuvqrY.js";import{n as u,t as d}from"./button-lU-jj0SM.js";var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2Lmh0bWw=e((()=>{f=`<ng-content />
`})))()}var p;function init_sidenav(){return(init_sidenav=e((()=>{p=`:host{box-sizing:border-box;height:100%;min-height:0;font-family:var(--ds-font-family);display:block;overflow:auto}`})))()}var m;function init_sidenav$1(){return(init_sidenav$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2Lmh0bWw(),init_sidenav(),i(),m=class DsSidenav{},m=c([n({selector:`ds-sidenav`,template:f,styles:[p]})],m)})))()}var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2LWNvbnRhaW5lci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2LWNvbnRhaW5lci5odG1s=e((()=>{h=`<div
    class="ds-sidenav-container"
    [attr.data-mode]="mode()"
    [attr.data-position]="position()"
    [attr.data-opened]="opened() ? 'true' : null"
>
    @if (showBackdrop()) {
    <button
        type="button"
        class="ds-sidenav__backdrop"
        [attr.aria-label]="closeLabel()"
        (click)="close()"
    ></button>
    }

    <aside
        class="ds-sidenav"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-hidden]="!opened() ? 'true' : null"
        [attr.inert]="!opened() ? '' : null"
        [style.--ds-sidenav-width]="width() ?? null"
    >
        <ng-content select="ds-sidenav" />
    </aside>

    <div class="ds-sidenav__content">
        <ng-content />
    </div>
</div>
`})))()}var g;function init_sidenav_container(){return(init_sidenav_container=e((()=>{g=`:host{height:100%;min-height:0;font-family:var(--ds-font-family);display:block}.ds-sidenav-container{box-sizing:border-box;background:var(--ds-color-background);height:100%;min-height:0;color:var(--ds-color-text);display:flex;position:relative;overflow:hidden}.ds-sidenav{box-sizing:border-box;width:var(--ds-sidenav-width,calc(var(--ds-size-base) * 12));background:var(--ds-color-surface);max-width:85%;color:var(--ds-color-text);transition:width var(--ds-motion-duration-normal) var(--ds-motion-easing-standard), transform var(--ds-motion-duration-normal) var(--ds-motion-easing-standard), visibility var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);flex:none}.ds-sidenav-container[data-position=start] .ds-sidenav{border-inline-end:1px solid var(--ds-color-border);order:0}.ds-sidenav-container[data-position=end] .ds-sidenav{border-inline-start:1px solid var(--ds-color-border);order:1}.ds-sidenav__content{flex:1;min-width:0;min-height:0;overflow:auto}.ds-sidenav-container[data-position=start] .ds-sidenav__content{order:1}.ds-sidenav-container[data-position=end] .ds-sidenav__content{order:0}.ds-sidenav-container[data-mode=side] .ds-sidenav,.ds-sidenav-container[data-mode=push] .ds-sidenav{width:var(--ds-sidenav-width,calc(var(--ds-size-base) * 12));overflow:hidden}.ds-sidenav-container[data-mode=side]:not([data-opened=true]) .ds-sidenav,.ds-sidenav-container[data-mode=push]:not([data-opened=true]) .ds-sidenav{visibility:hidden;border-width:0;width:0}.ds-sidenav-container[data-mode=over] .ds-sidenav{z-index:var(--ds-z-overlay);box-shadow:var(--ds-shadow-md);position:absolute;top:0;bottom:0}.ds-sidenav-container[data-mode=over][data-position=start] .ds-sidenav{inset-inline-start:0;transform:translate(-100%)}.ds-sidenav-container[data-mode=over][data-position=end] .ds-sidenav{inset-inline-end:0;transform:translate(100%)}.ds-sidenav-container[data-mode=over][data-opened=true] .ds-sidenav{transform:translate(0)}.ds-sidenav-container[data-mode=over]:not([data-opened=true]) .ds-sidenav{visibility:hidden;pointer-events:none}.ds-sidenav__backdrop{z-index:var(--ds-z-dropdown);background:var(--ds-color-overlay);cursor:pointer;animation:ds-sidenav-backdrop-in var(--ds-motion-duration-normal) var(--ds-motion-easing-standard);border:none;padding:0;position:absolute;inset:0}@keyframes ds-sidenav-backdrop-in{0%{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.ds-sidenav,.ds-sidenav__backdrop{transition:none;animation:none}}`})))()}var _;function init_sidenav_container$1(){return(init_sidenav_container$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvc2lkZW5hdi9zaWRlbmF2LWNvbnRhaW5lci5odG1s(),init_sidenav_container(),i(),_=class DsSidenavContainer{opened=t(!1);mode=a(`over`);position=a(`start`);size=a(void 0);ariaLabel=a(`Navigation`);closeLabel=a(`Close navigation`);width=a(void 0);backdrop=a(!0);showBackdrop=l(()=>this.opened()&&this.mode()===`over`&&this.backdrop());open(){this.opened.set(!0)}close(){this.opened.set(!1)}toggle(){this.opened.set(!this.opened())}onEscape(){this.opened()&&this.mode()===`over`&&this.close()}static propDecorators={opened:[{type:s,args:[{isSignal:!0,alias:`opened`,required:!1}]},{type:o,args:[`openedChange`]}],mode:[{type:s,args:[{isSignal:!0,alias:`mode`,required:!1}]}],position:[{type:s,args:[{isSignal:!0,alias:`position`,required:!1}]}],size:[{type:s,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],closeLabel:[{type:s,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],width:[{type:s,args:[{isSignal:!0,alias:`width`,required:!1}]}],backdrop:[{type:s,args:[{isSignal:!0,alias:`backdrop`,required:!1}]}]}},_=c([n({selector:`ds-sidenav-container`,template:h,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-mode]":`mode()`,"[attr.data-position]":`position()`,"[attr.data-opened]":`opened() ? 'true' : null`,"(document:keydown.escape)":`onEscape()`},styles:[g]})],_)})))()}var v,y,b,x;function init_sidenav_stories(){return(init_sidenav_stories=e((()=>{u(),init_sidenav$1(),init_sidenav_container$1(),v={title:`Layout/Sidenav`,parameters:{docs:{description:{component:"`ds-sidenav-container` from `@design-system/layout` pairs a `ds-sidenav` aside with main content in `over`, `push`, or `side` modes; `ds-sidenav` projects the aside content.\n\n### When to use\n\n- Use for app or workspace navigation that can collapse into an overlay drawer on compact layouts.\n\n### When not to use\n\n- Use `ds-tab-bar` or `ds-tabs` for horizontal top navigation, `ds-dialog` for modal tasks, and `ds-menu` for compact command menus.\n\n### How to use\n\n- On `ds-sidenav-container`, set two-way `opened`, `mode`, `position`, `ariaLabel`, `closeLabel`, `width`, and `backdrop`; project a `ds-sidenav` element for the aside and default content for the main area. Call `open()`, `close()`, or `toggle()` programmatically.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md"}}},args:{opened:!0,mode:`over`,position:`start`},argTypes:{mode:{control:`inline-radio`,options:[`over`,`push`,`side`]},position:{control:`inline-radio`,options:[`start`,`end`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e},moduleMetadata:{imports:[_,m,d]},template:`
            <div style="height: 360px; border: 1px solid var(--ds-color-border); border-radius: var(--ds-radius-lg); overflow: hidden;">
                <ds-sidenav-container
                    [(opened)]="opened"
                    [mode]="mode"
                    [position]="position"
                    [size]="size"
                    ariaLabel="Workspace navigation"
                >
                    <ds-sidenav>
                        <nav style="display: flex; flex-direction: column; gap: var(--ds-space-1); padding: var(--ds-space-4);">
                            <strong style="padding: var(--ds-space-2);">Workspace</strong>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: var(--ds-color-primary-subtle); color: var(--ds-color-primary);">Overview</button>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: transparent;">Projects</button>
                            <button type="button" style="text-align: left; padding: var(--ds-space-2); border: none; border-radius: var(--ds-radius-md); background: transparent;">Settings</button>
                        </nav>
                    </ds-sidenav>

                    <div style="display: flex; flex-direction: column; gap: var(--ds-space-4); padding: var(--ds-space-5);">
                        <ds-button variant="secondary" (clicked)="opened = !opened">
                            Toggle navigation
                        </ds-button>
                        <p style="margin: 0; color: var(--ds-color-text-muted);">
                            Main content area. Toggle the navigation to see the sidenav behavior.
                        </p>
                    </div>
                </ds-sidenav-container>
            </div>
        `})},y={},b={args:{mode:`side`}},x=[`Over`,`Docked`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    mode: "side"
  }
}`,...b.parameters?.docs?.source}}}})))()}init_sidenav_stories();export{b as Docked,y as Over,x as __namedExportsOrder,v as default};