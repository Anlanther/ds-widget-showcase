import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./chip-sNNjxXxN.js";import{n as r,t as i}from"./chip-list-DT-67vVc.js";var a,o,s,c,l,u;function init_chips_stories(){return(init_chips_stories=e((()=>{t(),r(),a={title:`Forms/Chips`,component:i,args:{label:`Filters`,selectionMode:`multiple`,value:[`design`],removable:!0,size:`md`,disabled:!1,required:!1,invalid:!1,options:[{value:`design`,label:`Design`},{value:`engineering`,label:`Engineering`},{value:`marketing`,label:`Marketing`},{value:`archived`,label:`Archived`,disabled:!0}]},argTypes:{selectionMode:{control:`inline-radio`,options:[`single`,`multiple`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`},value:{control:`object`}}},o={},s={args:{selectionMode:`single`,value:`engineering`,removable:!1,options:[{value:`design`,label:`Design`},{value:`engineering`,label:`Engineering`},{value:`marketing`,label:`Marketing`}]}},c={args:{value:[],error:`Select at least one tag.`}},l={render:()=>({props:{selected:!1},moduleMetadata:{imports:[n]},template:`
            <div style="display: flex; gap: var(--ds-space-3); flex-wrap: wrap;">
                <ds-chip label="Default" />
                <ds-chip label="Selected" [selected]="true" />
                <ds-chip label="With icon" icon="tag" />
                <ds-chip label="Removable" [removable]="true" />
                <ds-chip label="Disabled" [disabled]="true" />
                <ds-chip label="Primary" variant="primary" />
            </div>
        `})},u=[`Default`,`SingleSelection`,`WithError`,`StandaloneChip`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    selectionMode: "single",
    value: "engineering",
    removable: false,
    options: [{
      value: "design",
      label: "Design"
    }, {
      value: "engineering",
      label: "Engineering"
    }, {
      value: "marketing",
      label: "Marketing"
    }]
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    value: [],
    error: "Select at least one tag."
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {
      selected: false
    },
    moduleMetadata: {
      imports: [DsChip]
    },
    template: \`
            <div style="display: flex; gap: var(--ds-space-3); flex-wrap: wrap;">
                <ds-chip label="Default" />
                <ds-chip label="Selected" [selected]="true" />
                <ds-chip label="With icon" icon="tag" />
                <ds-chip label="Removable" [removable]="true" />
                <ds-chip label="Disabled" [disabled]="true" />
                <ds-chip label="Primary" variant="primary" />
            </div>
        \`
  })
}`,...l.parameters?.docs?.source}}}})))()}init_chips_stories();export{o as Default,s as SingleSelection,l as StandaloneChip,c as WithError,u as __namedExportsOrder,a as default};