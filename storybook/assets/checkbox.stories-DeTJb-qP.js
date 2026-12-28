import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./checkbox-tMw_Lv8t.js";var r,i,a,o,s,c,l;function init_checkbox_stories(){return(init_checkbox_stories=e((()=>{t(),r={title:`Forms/Checkbox`,component:n,args:{label:`Email notifications`,description:`Send weekly summary updates.`,checked:!0,indeterminate:!1,disabled:!1,readonly:!1,required:!1,invalid:!1,size:`md`},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},checked:{control:`boolean`},indeterminate:{control:`boolean`}}},i={},a={args:{checked:!1,indeterminate:!0}},o={args:{checked:!1,error:`You must accept the terms to continue.`,description:void 0}},s={args:{checked:!1,hint:`You can change this later in settings.`,description:void 0}},c={args:{disabled:!0}},l=[`Default`,`Indeterminate`,`WithError`,`WithHint`,`Disabled`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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