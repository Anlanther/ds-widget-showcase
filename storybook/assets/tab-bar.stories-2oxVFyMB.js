import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,jn as o}from"./angular-platform-DAXuvqrY.js";import{n as s,t as c}from"./icon-button-DVknEHWm.js";import{d as l,l as u,p as d}from"./iframe-Kq0ejUHf.js";import{n as f,t as p}from"./tabs-_Wb1SfPp.js";var m;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYi1iYXIvdGFiLWJhci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYi1iYXIvdGFiLWJhci5odG1s=e((()=>{m=`<header class="ds-tab-bar" [attr.aria-label]="ariaLabel() ?? null">
  <div class="ds-tab-bar__start">
    <ng-content select="[dsTabBarStart]" />
  </div>
  <div class="ds-tab-bar__end">
    <ng-content select="[dsTabBarEnd]" />
  </div>
</header>
`})))()}var h;function init_tab_bar(){return(init_tab_bar=e((()=>{h=`:host{width:100%;font-family:var(--ds-font-family);display:block}:host([data-position=sticky]){z-index:var(--ds-z-dropdown);position:sticky;top:0}.ds-tab-bar{box-sizing:border-box;justify-content:space-between;align-items:center;gap:var(--ds-space-4);width:100%;min-height:var(--ds-tab-bar-height);padding:var(--ds-space-2) var(--ds-space-5);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface);color:var(--ds-color-text);display:flex}:host([data-elevated=true]) .ds-tab-bar{box-shadow:var(--ds-shadow-sm)}.ds-tab-bar__start{align-items:center;gap:var(--ds-space-4);flex:1;min-width:0;display:flex}.ds-tab-bar__end{align-items:center;gap:var(--ds-space-2);flex:none;display:flex}@media (width<=520px){.ds-tab-bar{gap:var(--ds-space-3);padding-inline:var(--ds-space-4)}}`})))()}var g;function init_tab_bar$1(){return(init_tab_bar$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYi1iYXIvdGFiLWJhci5odG1s(),init_tab_bar(),r(),g=class DsTabBar{size=i(void 0);position=i(`static`);elevated=i(!1);ariaLabel=i(void 0);static propDecorators={size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],position:[{type:a,args:[{isSignal:!0,alias:`position`,required:!1}]}],elevated:[{type:a,args:[{isSignal:!0,alias:`elevated`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},g=o([t({selector:`ds-tab-bar`,template:m,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-position]":`position() === "static" ? null : position()`,"[attr.data-elevated]":`elevated() ? "true" : null`},styles:[h]})],g)})))()}var _,v,y,b,x;function init_tab_bar_stories(){return(init_tab_bar_stories=e((()=>{u(),s(),f(),init_tab_bar$1(),_=[{id:`overview`,label:`Overview`},{id:`activity`,label:`Activity`,badge:3},{id:`settings`,label:`Settings`}],v={title:`Components/TabBar`,parameters:{docs:{description:{component:"`ds-tab-bar` from `@design-system/navigation` renders an application header bar with `[dsTabBarStart]` and `[dsTabBarEnd]` projection areas, optional stickiness, and elevation.\n\n### When to use\n\n- Use at the top of app shells or panes to host shell navigation and end-aligned actions.\n\n### When not to use\n\n- Use `ds-tabs` for in-page peer content switching, `ds-button-toggle-group` for local mode switches, and `ds-sidenav-container` for vertical navigation.\n\n### How to use\n\n- Set `position`, `elevated`, and `ariaLabel`; project start content with `[dsTabBarStart]` and end content with `[dsTabBarEnd]`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/navigation/docs/design-system-components-navigation.md"}}},component:g,decorators:[d({imports:[p,c]})],args:{position:`static`,elevated:!1,ariaLabel:`Primary navigation`},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},position:{control:`select`,options:[`static`,`sticky`]}},render:e=>({props:{...e,tabs:_},template:`
      <ds-tab-bar ${l(e)}>
        <span dsTabBarStart><strong>Acme</strong></span>
        <ds-tabs
          dsTabBarEnd
          [tabs]="tabs"
          [activeId]="'overview'"
          [variant]="'pill'"
          [size]="'sm'"
        />
        <ds-icon-button
          dsTabBarEnd
          icon="bell"
          label="Notifications"
          size="sm"
        />
        <ds-icon-button
          dsTabBarEnd
          icon="user"
          label="Account"
          size="sm"
        />
      </ds-tab-bar>
    `})},y={},b={args:{elevated:!0}},x=[`Default`,`Elevated`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    elevated: true
  }
}`,...b.parameters?.docs?.source}}}})))()}init_tab_bar_stories();export{y as Default,b as Elevated,x as __namedExportsOrder,v as default};