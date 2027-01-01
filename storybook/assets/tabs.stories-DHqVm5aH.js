import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./tabs-_Wb1SfPp.js";var r,i,a,o,s,c,l,u;function init_tabs_stories(){return(init_tabs_stories=e((()=>{t(),r={title:`Components/Tabs`,parameters:{docs:{description:{component:"`ds-tabs` from `@design-system/navigation` renders a tab list from `DsTabItem` entries with active state, line or pill variants, icons, badges, closable tabs, and keyboard navigation.\n\n### When to use\n\n- Use for peer content destinations or page-level sections that switch the main content region, where selection is navigational and usually route-addressable or shell-tab state, such as shell tabs and the Apps page Directory and My apps views.\n\n### When not to use\n\n- Use `ds-button-toggle-group` for a mutually exclusive local mode or presentation choice inside one widget or toolbar.\n- Use `ds-button` for commands and `ds-chip-list`, `ds-select`, or `ds-input` to filter a collection; do not use tabs for local component modes or filters.\n\n### How to use\n\n- Set `tabs`, two-way `activeId`, `variant`, `ariaLabel`, `closeLabel`, and `stretch`; listen to `tabChange` and `tabClose`.\n- It has no projection slots.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/navigation/docs/design-system-components-navigation.md\n- docs/design-system.md"}}},component:n,args:{tabs:[{id:`overview`,label:`Overview`,icon:`home`},{id:`activity`,label:`Activity`,icon:`activity`},{id:`settings`,label:`Settings`,icon:`settings`}],activeId:`overview`,variant:`line`,ariaLabel:`Workspace sections`,stretch:!1},argTypes:{variant:{control:`select`,options:[`line`,`pill`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},tabs:{control:`object`},activeId:{control:`select`,options:[`overview`,`activity`,`settings`]}}},i={},a={args:{variant:`pill`}},o={args:{tabs:[{id:`overview`,label:`Overview`,icon:`home`},{id:`activity`,label:`Activity`,icon:`activity`,badge:3,badgeVariant:`info`},{id:`alerts`,label:`Alerts`,icon:`alert-triangle`,badge:2,badgeVariant:`danger`},{id:`archived`,label:`Archived`,disabled:!0}]}},s={args:{stretch:!0,variant:`pill`}},c={args:{tabs:[{id:`apps`,label:`Apps`,icon:`grid`},{id:`overview`,label:`Overview`,icon:`home`,closable:!0},{id:`projects`,label:`Projects`,icon:`folder`,closable:!0},{id:`team`,label:`Team`,icon:`users`,closable:!0}]}},l={args:{activeId:`apps`,tabs:[{id:`apps`,label:`Apps`,icon:`grid`,group:`apps`},{id:`favorites`,label:`Favorites`,icon:`user`,group:`personal`},{id:`overview`,label:`Overview`,icon:`home`,closable:!0,group:`workspaces`},{id:`projects`,label:`Projects`,icon:`folder`,closable:!0,group:`workspaces`},{id:`team`,label:`Team`,icon:`users`,closable:!0,group:`workspaces`}]}},u=[`Default`,`Pill`,`WithBadges`,`Stretch`,`Closable`,`Grouped`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "pill"
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    tabs: [{
      id: "overview",
      label: "Overview",
      icon: "home"
    }, {
      id: "activity",
      label: "Activity",
      icon: "activity",
      badge: 3,
      badgeVariant: "info"
    }, {
      id: "alerts",
      label: "Alerts",
      icon: "alert-triangle",
      badge: 2,
      badgeVariant: "danger"
    }, {
      id: "archived",
      label: "Archived",
      disabled: true
    }]
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    stretch: true,
    variant: "pill"
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    tabs: [{
      id: "apps",
      label: "Apps",
      icon: "grid"
    }, {
      id: "overview",
      label: "Overview",
      icon: "home",
      closable: true
    }, {
      id: "projects",
      label: "Projects",
      icon: "folder",
      closable: true
    }, {
      id: "team",
      label: "Team",
      icon: "users",
      closable: true
    }]
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    activeId: "apps",
    tabs: [{
      id: "apps",
      label: "Apps",
      icon: "grid",
      group: "apps"
    }, {
      id: "favorites",
      label: "Favorites",
      icon: "user",
      group: "personal"
    }, {
      id: "overview",
      label: "Overview",
      icon: "home",
      closable: true,
      group: "workspaces"
    }, {
      id: "projects",
      label: "Projects",
      icon: "folder",
      closable: true,
      group: "workspaces"
    }, {
      id: "team",
      label: "Team",
      icon: "users",
      closable: true,
      group: "workspaces"
    }]
  }
}`,...l.parameters?.docs?.source}}}})))()}init_tabs_stories();export{c as Closable,i as Default,l as Grouped,a as Pill,s as Stretch,o as WithBadges,u as __namedExportsOrder,r as default};