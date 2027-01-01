import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./checkbox-C2AvwvYF.js";var r,i,a,o,s,c,l;function init_checkbox_stories(){return(init_checkbox_stories=e((()=>{t(),r={title:`Forms/Checkbox`,parameters:{docs:{description:{component:"`ds-checkbox` from `@design-system/forms` is a checkbox with checked, indeterminate, readonly, invalid, and Angular forms support.\n\n### When to use\n\n- Use for binary or multi-select form choices, including parent controls that show an indeterminate state.\n\n### When not to use\n\n- Use `ds-toggle` for immediate on/off settings where a switch reads more clearly, and `ds-checkbox-tree` for hierarchical multi-select.\n- Use `ds-radio-group` for exclusive choices.\n\n### How to use\n\n- Set `label`, `description`, `hint`, `error`, two-way `checked` and `indeterminate`, plus form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-controls.md"}}},component:n,args:{label:`Email notifications`,description:`Send weekly summary updates.`,checked:!0,indeterminate:!1,disabled:!1,readonly:!1,required:!1,invalid:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},checked:{control:`boolean`},indeterminate:{control:`boolean`}}},i={},a={args:{checked:!1,indeterminate:!0}},o={args:{checked:!1,error:`You must accept the terms to continue.`,description:void 0}},s={args:{checked:!1,hint:`You can change this later in settings.`,description:void 0}},c={args:{disabled:!0}},l=[`Default`,`Indeterminate`,`WithError`,`WithHint`,`Disabled`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    checked: false,
    indeterminate: true
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    checked: false,
    error: "You must accept the terms to continue.",
    description: undefined
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    checked: false,
    hint: "You can change this later in settings.",
    description: undefined
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...c.parameters?.docs?.source}}}})))()}init_checkbox_stories();export{i as Default,c as Disabled,a as Indeterminate,o as WithError,s as WithHint,l as __namedExportsOrder,r as default};