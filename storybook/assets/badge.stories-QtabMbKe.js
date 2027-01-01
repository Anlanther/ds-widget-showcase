import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./badge-CG0G2UW7.js";var r,i,a,o,s,c,l,u,d,f,p;function init_badge_stories(){return(init_badge_stories=e((()=>{t(),r={title:`Components/Badge`,parameters:{docs:{description:{component:"`ds-badge` from `@design-system/ui` is a compact status, count, or metadata label with tone variants, an optional icon or dot, and optional removal.\n\n### When to use\n\n- Use for short status labels, counts, tags, and metadata inside cards, lists, headers, and table cells.\n\n### When not to use\n\n- Use `ds-chip` or `ds-chip-list` for interactive selection or filtering.\n- Use `ds-banner` for full-width callouts, and `ds-button` for commands.\n\n### How to use\n\n- Set `label` or project content, choose `variant`, and add `icon`, `dot`, `pill`, `removable`, or `removeLabel` as needed; `removed` emits when the remove button is activated.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md"}}},component:n,args:{label:`Beta`,variant:`primary`,pill:!0,dot:!1,removable:!1},argTypes:{variant:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},label:{control:`text`},icon:{control:`text`}}},i={},a={args:{label:`Draft`,variant:`neutral`}},o={args:{label:`Active`,variant:`success`,icon:`check`}},s={args:{label:`Pending`,variant:`warning`,dot:!0}},c={args:{label:`Failed`,variant:`danger`,dot:!0}},l={args:{label:`New`,variant:`info`,icon:`sparkles`}},u={args:{label:`Archived`,variant:`outline`}},d={args:{label:`Filter: active`,variant:`primary`,removable:!0}},f={args:{label:`v2`,variant:`neutral`,pill:!1}},p=[`Primary`,`Neutral`,`Success`,`Warning`,`Danger`,`Info`,`Outline`,`Removable`,`Square`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Draft',
    variant: 'neutral'
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Active',
    variant: 'success',
    icon: 'check'
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Pending',
    variant: 'warning',
    dot: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Failed',
    variant: 'danger',
    dot: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'New',
    variant: 'info',
    icon: 'sparkles'
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Archived',
    variant: 'outline'
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Filter: active',
    variant: 'primary',
    removable: true
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'v2',
    variant: 'neutral',
    pill: false
  }
}`,...f.parameters?.docs?.source}}}})))()}init_badge_stories();export{c as Danger,l as Info,a as Neutral,u as Outline,i as Primary,d as Removable,f as Square,o as Success,s as Warning,p as __namedExportsOrder,r as default};