import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./toggle-hMZnhjLI.js";var r,i,a,o,s,c;function init_toggle_stories(){return(init_toggle_stories=e((()=>{t(),r={title:`Forms/Toggle`,parameters:{docs:{description:{component:"`ds-toggle` from `@design-system/forms` is a switch control that renders a button with the shared `ds-switch-indicator` and implements `ControlValueAccessor`.\n\n### When to use\n\n- Use for binary settings that take effect immediately, such as enabling a preference or feature.\n\n### When not to use\n\n- Use `ds-checkbox` for binary choices within a form submission or multi-select lists.\n- Use `ds-radio-group` or `ds-button-toggle-group` for mutually exclusive choices.\n\n### How to use\n\n- Set `label`, `description`, two-way `checked`, `disabled`, `ariaLabel`, and form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-controls.md"}}},component:n,args:{label:`Email notifications`,description:`Receive a digest when someone mentions you.`,checked:!1,disabled:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}}},i={},a={args:{checked:!0}},o={args:{checked:!0,disabled:!0}},s={args:{label:`Compact mode`,description:void 0}},c=[`Default`,`Checked`,`Disabled`,`LabelOnly`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    checked: true
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    checked: true,
    disabled: true
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Compact mode',
    description: undefined
  }
}`,...s.parameters?.docs?.source}}}})))()}init_toggle_stories();export{a as Checked,i as Default,o as Disabled,s as LabelOnly,c as __namedExportsOrder,r as default};