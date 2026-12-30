import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-toggle-D9Etq1Zg.js";var r,i,a,o,s,c,l;function init_button_toggle_stories(){return(init_button_toggle_stories=e((()=>{t(),r={title:`Forms/Button Toggle`,component:n,args:{label:`Text alignment`,value:`left`,selectionMode:`single`,orientation:`horizontal`,size:`md`,disabled:!1,required:!1,invalid:!1,options:[{value:`left`,label:`Left`,icon:`chevron-left`,testId:`alignment-left`},{value:`center`,label:`Center`,testId:`alignment-center`},{value:`right`,label:`Right`,icon:`chevron-right`,testId:`alignment-right`}]},argTypes:{selectionMode:{control:`inline-radio`,options:[`single`,`multiple`]},orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`},value:{control:`object`}}},i={},a={args:{orientation:`vertical`}},o={args:{allowDeselect:!1}},s={args:{label:`Formatting`,selectionMode:`multiple`,value:[`bold`],options:[{value:`bold`,label:`Bold`},{value:`italic`,label:`Italic`},{value:`underline`,label:`Underline`}]}},c={args:{value:null,error:`Pick an alignment.`}},l=[`Default`,`Vertical`,`RequiredSelection`,`Multiple`,`WithError`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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