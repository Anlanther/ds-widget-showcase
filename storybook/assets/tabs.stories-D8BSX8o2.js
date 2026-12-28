import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./tabs-Dq73cLSz.js";var r,i,a,o,s,c,l,u;function init_tabs_stories(){return(init_tabs_stories=e((()=>{t(),r={title:`Components/Tabs`,component:n,args:{tabs:[{id:`overview`,label:`Overview`,icon:`home`},{id:`activity`,label:`Activity`,icon:`activity`},{id:`settings`,label:`Settings`,icon:`settings`}],activeId:`overview`,variant:`line`,size:`md`,ariaLabel:`Workspace sections`,stretch:!1},argTypes:{variant:{control:`select`,options:[`line`,`pill`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},tabs:{control:`object`},activeId:{control:`select`,options:[`overview`,`activity`,`settings`]}}},i={},a={args:{variant:`pill`}},o={args:{tabs:[{id:`overview`,label:`Overview`,icon:`home`},{id:`activity`,label:`Activity`,icon:`activity`,badge:3,badgeVariant:`info`},{id:`alerts`,label:`Alerts`,icon:`alert-triangle`,badge:2,badgeVariant:`danger`},{id:`archived`,label:`Archived`,disabled:!0}]}},s={args:{stretch:!0,variant:`pill`}},c={args:{tabs:[{id:`apps`,label:`Apps`,icon:`grid`},{id:`overview`,label:`Overview`,icon:`home`,closable:!0},{id:`projects`,label:`Projects`,icon:`folder`,closable:!0},{id:`team`,label:`Team`,icon:`users`,closable:!0}]}},l={args:{activeId:`apps`,tabs:[{id:`apps`,label:`Apps`,icon:`grid`,group:`apps`},{id:`favorites`,label:`Favorites`,icon:`user`,group:`personal`},{id:`overview`,label:`Overview`,icon:`home`,closable:!0,group:`workspaces`},{id:`projects`,label:`Projects`,icon:`folder`,closable:!0,group:`workspaces`},{id:`team`,label:`Team`,icon:`users`,closable:!0,group:`workspaces`}]}},u=[`Default`,`Pill`,`WithBadges`,`Stretch`,`Closable`,`Grouped`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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