import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./select-DmXqemQ_.js";var r,i,a,o,s,c;function init_select_stories(){return(init_select_stories=e((()=>{t(),r={title:`Forms/Select`,parameters:{docs:{description:{component:"`ds-select` from `@design-system/forms` is a combobox trigger with a portaled listbox panel, single or multiple selection, optional clear, and Angular forms support.\n\n### When to use\n\n- Use for selecting one or more options from a fixed list, especially when the list is long or the field is part of a form.\n\n### When not to use\n\n- Use `ds-radio-group` for a short visible set of exclusive choices, and `ds-autocomplete` when users should type to filter.\n- Use `ds-tree-select` for hierarchical options and `ds-menu` for command menus.\n\n### How to use\n\n- Set `options`, two-way `value` and `open`, `multiple`, `closeOnSelect`, `placeholder`, `emptyText`, `label`, `hint`, `error`, `clearable`, `placement`, and form state inputs; listen to `changed`, `opened`, `closed`, and `cleared`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-selection.md"}}},component:n,args:{label:`Environment`,placeholder:`Select an environment`,value:`staging`,multiple:!1,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,options:[{value:`production`,label:`Production`,description:`Live traffic`},{value:`staging`,label:`Staging`,description:`Pre-release checks`},{value:`development`,label:`Development`,description:`Local testing`},{value:`legacy`,label:`Legacy`,disabled:!0}]},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},options:{control:`object`},value:{control:`object`},multiple:{control:`boolean`}}},i={},a={args:{label:`Regions`,multiple:!0,value:[`us-east`,`eu-west`],options:[{value:`us-east`,label:`US East`},{value:`eu-west`,label:`EU West`},{value:`ap-south`,label:`AP South`}]}},o={args:{value:null,required:!0,error:`Select an environment to continue.`}},s={args:{disabled:!0}},c=[`Default`,`Multiple`,`WithError`,`Disabled`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Regions",
    multiple: true,
    value: ["us-east", "eu-west"],
    options: [{
      value: "us-east",
      label: "US East"
    }, {
      value: "eu-west",
      label: "EU West"
    }, {
      value: "ap-south",
      label: "AP South"
    }]
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    value: null,
    required: true,
    error: "Select an environment to continue."
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...s.parameters?.docs?.source}}}})))()}init_select_stories();export{i as Default,s as Disabled,a as Multiple,o as WithError,c as __namedExportsOrder,r as default};