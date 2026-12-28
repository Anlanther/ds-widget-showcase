import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./autocomplete-DlXUfi2M.js";var r,i,a,o,s,c;function init_autocomplete_stories(){return(init_autocomplete_stories=e((()=>{t(),r={title:`Forms/Autocomplete`,component:n,args:{label:`Assign reviewer`,placeholder:`Start typing a name`,value:``,prefixIcon:`search`,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,loading:!1,minLength:1,size:`md`,options:[{value:`ada`,label:`Ada Lovelace`,description:`Engineering`},{value:`grace`,label:`Grace Hopper`,description:`Architecture`},{value:`linus`,label:`Linus Torvalds`,description:`Platform`},{value:`margaret`,label:`Margaret Hamilton`,description:`Systems`}]},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`}}},i={},a={args:{value:`ada`}},o={args:{value:`unknown`,required:!0,error:`Choose an existing reviewer.`}},s={args:{loading:!0,value:`a`}},c=[`Default`,`WithValue`,`WithError`,`Loading`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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