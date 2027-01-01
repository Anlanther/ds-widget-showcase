import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-toggle-CraQZhNJ.js";var r,i,a,o,s,c,l;function init_button_toggle_stories(){return(init_button_toggle_stories=e((()=>{t(),r={title:`Forms/Button Toggle`,parameters:{docs:{description:{component:"`ds-button-toggle-group` from `@design-system/forms` is a group of selectable buttons for single or multiple selection, with Angular forms support.\n\n### When to use\n\n- Use for a mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and state is component-local, such as editable and server-paged grid modes.\n\n### When not to use\n\n- Use `ds-tabs` for navigable peer content destinations or page-level sections, and `ds-button` for command actions.\n- Use `ds-chip-list`, `ds-select`, or `ds-input` to filter a collection, and do not use it as segmented navigation.\n\n### How to use\n\n- Set `options`, two-way `value`, `selectionMode`, `allowDeselect`, `label`, `hint`, `error`, `orientation`, `fullWidth`, and form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-choices.md\n- docs/design-system.md"}}},component:n,args:{label:`Text alignment`,value:`left`,selectionMode:`single`,orientation:`horizontal`,disabled:!1,required:!1,invalid:!1,options:[{value:`left`,label:`Left`,icon:`chevron-left`,testId:`alignment-left`},{value:`center`,label:`Center`,testId:`alignment-center`},{value:`right`,label:`Right`,icon:`chevron-right`,testId:`alignment-right`}]},argTypes:{selectionMode:{control:`inline-radio`,options:[`single`,`multiple`]},orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},options:{control:`object`},value:{control:`object`}}},i={},a={args:{orientation:`vertical`}},o={args:{allowDeselect:!1}},s={args:{label:`Formatting`,selectionMode:`multiple`,value:[`bold`],options:[{value:`bold`,label:`Bold`},{value:`italic`,label:`Italic`},{value:`underline`,label:`Underline`}]}},c={args:{value:null,error:`Pick an alignment.`}},l=[`Default`,`Vertical`,`RequiredSelection`,`Multiple`,`WithError`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    orientation: "vertical"
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    allowDeselect: false
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Formatting",
    selectionMode: "multiple",
    value: ["bold"],
    options: [{
      value: "bold",
      label: "Bold"
    }, {
      value: "italic",
      label: "Italic"
    }, {
      value: "underline",
      label: "Underline"
    }]
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    value: null,
    error: "Pick an alignment."
  }
}`,...c.parameters?.docs?.source}}}})))()}init_button_toggle_stories();export{i as Default,s as Multiple,o as RequiredSelection,a as Vertical,c as WithError,l as __namedExportsOrder,r as default};