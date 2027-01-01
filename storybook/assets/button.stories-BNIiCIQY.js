import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-lU-jj0SM.js";import{d as r,l as i}from"./iframe-Kq0ejUHf.js";var a,o,s,c,l,u,d,f,p,m,h,g;function init_button_stories(){return(init_button_stories=e((()=>{i(),t(),a={title:`Components/Button`,parameters:{docs:{description:{component:"`ds-button` from `@design-system/ui` is the standard command button with variants, optional icons, loading and pressed states, and full-width layout.\n\n### When to use\n\n- Use for commands and actions such as Edit, Cancel, Send, Save, or an independent toggle with `pressed`.\n\n### When not to use\n\n- Use `ds-tabs` for navigable peer content destinations and `ds-button-toggle-group` for mutually exclusive local modes.\n- Use `ds-icon-button` for icon-only actions, and do not use buttons as a segmented navigation control.\n\n### How to use\n\n- Project the button label by default, set `variant` and `type`, and use `iconStart`, `iconEnd`, `disabled`, `loading`, `fullWidth`, `pressed`, `ariaLabel`, and `loadingLabel` as needed; `clicked` emits for enabled, non-loading clicks.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md\n- docs/design-system.md"}}},component:n,args:{content:`Save changes`,variant:`primary`,type:`button`,disabled:!1,loading:!1,fullWidth:!1},argTypes:{variant:{control:`select`,options:[`primary`,`secondary`,`outline`,`ghost`,`danger`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},type:{control:`select`,options:[`button`,`submit`,`reset`]},content:{control:`text`},iconStart:{control:`text`},iconEnd:{control:`text`},pressed:{control:`boolean`}},render:({content:e,...t})=>({props:{...t,content:e},template:`<ds-button ${r(t)}>{{ content }}</ds-button>`})},o={},s={args:{variant:`secondary`,content:`Cancel`}},c={args:{variant:`outline`,content:`View details`}},l={args:{variant:`ghost`,content:`Dismiss`}},u={args:{variant:`danger`,content:`Delete workspace`}},d={args:{content:`Download report`,iconStart:`download`,iconEnd:`chevron-down`}},f={args:{content:`Saving`,loading:!0}},p={args:{content:`Unavailable`,disabled:!0}},m={args:{variant:`ghost`,content:`Scrolling layout`,iconStart:`arrow-down`,pressed:!0}},h={args:{content:`Continue`,fullWidth:!0}},g=[`Primary`,`Secondary`,`Outline`,`Ghost`,`Danger`,`WithIcons`,`Loading`,`Disabled`,`TogglePressed`,`FullWidth`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "secondary",
    content: "Cancel"
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "outline",
    content: "View details"
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "ghost",
    content: "Dismiss"
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "danger",
    content: "Delete workspace"
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    content: "Download report",
    iconStart: "download",
    iconEnd: "chevron-down"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    content: "Saving",
    loading: true
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    content: "Unavailable",
    disabled: true
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "ghost",
    content: "Scrolling layout",
    iconStart: "arrow-down",
    pressed: true
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    content: "Continue",
    fullWidth: true
  }
}`,...h.parameters?.docs?.source}}}})))()}init_button_stories();export{u as Danger,p as Disabled,h as FullWidth,l as Ghost,f as Loading,c as Outline,o as Primary,s as Secondary,m as TogglePressed,d as WithIcons,g as __namedExportsOrder,a as default};