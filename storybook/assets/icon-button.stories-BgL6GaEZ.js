import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./icon-button-DVknEHWm.js";var r,i,a,o,s,c,l,u;function init_icon_button_stories(){return(init_icon_button_stories=e((()=>{t(),r={title:`Components/IconButton`,parameters:{docs:{description:{component:"`ds-icon-button` from `@design-system/ui` is an accessible icon-only button with button variants, shapes, loading and pressed states, badge support, and ARIA popup state inputs.\n\n### When to use\n\n- Use for compact icon-only actions such as close, menu triggers, navigation controls, and toolbar buttons with an accessible `label`.\n\n### When not to use\n\n- Use `ds-button` when the action has a visible text label.\n- Use `ds-tabs`, `ds-nav-list`, or `ds-list-item` for navigation destinations.\n\n### How to use\n\n- Set required `icon` and `label`, plus `variant`, `shape`, `type`, `disabled`, `loading`, `pressed`, `badge`, `loadingLabel`, `hasPopup`, `expanded`, and `controls` as needed; `clicked` emits for enabled, non-loading clicks, and `focus()` returns focus programmatically.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md"}}},component:n,args:{icon:`bell`,label:`Notifications`,variant:`ghost`,shape:`circle`,type:`button`,disabled:!1,loading:!1},argTypes:{icon:{control:`select`,options:[`bell`,`user`,`search`,`settings`,`more-horizontal`]},variant:{control:`select`,options:[`primary`,`secondary`,`outline`,`ghost`,`danger`]},shape:{control:`select`,options:[`circle`,`square`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},type:{control:`select`,options:[`button`,`submit`,`reset`]}}},i={},a={args:{icon:`inbox`,label:`Inbox, 3 unread`,badge:3}},o={args:{icon:`settings`,label:`Settings`,shape:`square`,variant:`outline`}},s={args:{loading:!0}},c={args:{disabled:!0}},l={args:{icon:`star`,label:`Favorite`,pressed:!0}},u=[`Default`,`WithBadge`,`Square`,`Loading`,`Disabled`,`TogglePressed`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'inbox',
    label: 'Inbox, 3 unread',
    badge: 3
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'settings',
    label: 'Settings',
    shape: 'square',
    variant: 'outline'
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'star',
    label: 'Favorite',
    pressed: true
  }
}`,...l.parameters?.docs?.source}}}})))()}init_icon_button_stories();export{i as Default,c as Disabled,s as Loading,o as Square,l as TogglePressed,a as WithBadge,u as __namedExportsOrder,r as default};