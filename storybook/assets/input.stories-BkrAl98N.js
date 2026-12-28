import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./input-PPkxui2k.js";var r,i,a,o,s,c,l,u;function init_input_stories(){return(init_input_stories=e((()=>{t(),r={title:`Forms/Input`,component:n,args:{label:`Email address`,placeholder:`name@example.com`,hint:`We will never share your email.`,type:`email`,value:``,size:`md`,disabled:!1,readonly:!1,required:!1,clearable:!1},argTypes:{type:{control:`select`,options:[`text`,`email`,`password`,`search`,`number`,`url`,`tel`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},prefixIcon:{control:`text`},suffixIcon:{control:`text`}}},i={},a={args:{label:`Search`,type:`search`,placeholder:`Search projects`,prefixIcon:`search`,hint:void 0,value:``}},o={args:{label:`Project name`,type:`text`,value:`Design system`,clearable:!0,hint:void 0}},s={args:{label:`Email address`,type:`email`,value:`not-an-email`,error:`Enter a valid email address.`,hint:void 0,required:!0}},c={args:{value:`ada@example.com`,disabled:!0}},l={args:{value:`ada@example.com`,readonly:!0}},u=[`Default`,`WithIcon`,`Clearable`,`WithError`,`Disabled`,`ReadOnly`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Search',
    type: 'search',
    placeholder: 'Search projects',
    prefixIcon: 'search',
    hint: undefined,
    value: ''
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Project name',
    type: 'text',
    value: 'Design system',
    clearable: true,
    hint: undefined
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Email address',
    type: 'email',
    value: 'not-an-email',
    error: 'Enter a valid email address.',
    hint: undefined,
    required: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    value: 'ada@example.com',
    disabled: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    value: 'ada@example.com',
    readonly: true
  }
}`,...l.parameters?.docs?.source}}}})))()}init_input_stories();export{o as Clearable,i as Default,c as Disabled,l as ReadOnly,s as WithError,a as WithIcon,u as __namedExportsOrder,r as default};