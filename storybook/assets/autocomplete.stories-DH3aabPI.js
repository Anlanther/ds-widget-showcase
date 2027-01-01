import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./autocomplete-B7aEqTEi.js";var r,i,a,o,s,c;function init_autocomplete_stories(){return(init_autocomplete_stories=e((()=>{t(),r={title:`Forms/Autocomplete`,parameters:{docs:{description:{component:"`ds-autocomplete` from `@design-system/forms` is a text input with a filtered suggestion panel, keyboard navigation, loading and no-results states, and Angular forms support.\n\n### When to use\n\n- Use when users type to filter a potentially long list of suggestions and may enter or pick a value.\n\n### When not to use\n\n- Use `ds-select` for a fixed option list without typing, and `ds-tree-select` for hierarchical choices.\n- Use `ds-input` for plain text entry.\n\n### How to use\n\n- Set `options`, two-way `value` and `open`, `label`, `hint`, `error`, `placeholder`, `minLength`, `loading`, `noResultsText`, `autoActiveFirstOption`, `clearable`, and `placement`; listen to `changed`, `search`, `optionSelected`, and `cleared`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-autocomplete.md"}}},component:n,args:{label:`Assign reviewer`,placeholder:`Start typing a name`,value:``,prefixIcon:`search`,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,loading:!1,minLength:1,options:[{value:`ada`,label:`Ada Lovelace`,description:`Engineering`},{value:`grace`,label:`Grace Hopper`,description:`Architecture`},{value:`linus`,label:`Linus Torvalds`,description:`Platform`},{value:`margaret`,label:`Margaret Hamilton`,description:`Systems`}]},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},options:{control:`object`}}},i={},a={args:{value:`ada`}},o={args:{value:`unknown`,required:!0,error:`Choose an existing reviewer.`}},s={args:{loading:!0,value:`a`}},c=[`Default`,`WithValue`,`WithError`,`Loading`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    value: "ada"
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    value: "unknown",
    required: true,
    error: "Choose an existing reviewer."
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    value: "a"
  }
}`,...s.parameters?.docs?.source}}}})))()}init_autocomplete_stories();export{i as Default,s as Loading,o as WithError,a as WithValue,c as __namedExportsOrder,r as default};