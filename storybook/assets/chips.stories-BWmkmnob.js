import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./chip-CcY9oMuo.js";import{n as r,t as i}from"./chip-list-Cl5-FVJ7.js";var a,o,s,c,l,u;function init_chips_stories(){return(init_chips_stories=e((()=>{t(),r(),a={title:`Forms/Chips`,parameters:{docs:{description:{component:"`ds-chip-list` from `@design-system/forms` manages a group of selectable and optionally removable chips with single or multiple selection and Angular forms support; `ds-chip` renders one chip.\n\n### When to use\n\n- Use for selectable tags, filters, and compact multi-select options in forms and toolbars.\n\n### When not to use\n\n- Use `ds-badge` for static metadata labels, and `ds-select` or `ds-autocomplete` for long option lists.\n- Use `ds-button` for command actions and `ds-tabs` for navigation.\n\n### How to use\n\n- On `ds-chip-list`, set `options`, two-way `value`, `selectionMode`, `removable`, `removeLabel`, `label`, `hint`, `error`, and form states; listen to `changed` and `removed`.\n- For standalone `ds-chip`, set `label` or project content, and use `selected`, `selectable`, `interactive`, `removable`, `icon`, `variant`, and `activated`/`removed`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-selection.md"}}},component:i,args:{label:`Filters`,selectionMode:`multiple`,value:[`design`],removable:!0,disabled:!1,required:!1,invalid:!1,options:[{value:`design`,label:`Design`},{value:`engineering`,label:`Engineering`},{value:`marketing`,label:`Marketing`},{value:`archived`,label:`Archived`,disabled:!0}]},argTypes:{selectionMode:{control:`inline-radio`,options:[`single`,`multiple`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},options:{control:`object`},value:{control:`object`}}},o={},s={args:{selectionMode:`single`,value:`engineering`,removable:!1,options:[{value:`design`,label:`Design`},{value:`engineering`,label:`Engineering`},{value:`marketing`,label:`Marketing`}]}},c={args:{value:[],error:`Select at least one tag.`}},l={render:()=>({props:{selected:!1},moduleMetadata:{imports:[n]},template:`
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