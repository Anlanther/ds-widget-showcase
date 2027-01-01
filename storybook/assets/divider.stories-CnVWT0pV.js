import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{d as t,l as n}from"./iframe-Kq0ejUHf.js";import{n as r,t as i}from"./divider-Cw2HO1iv.js";var a,o,s,c,l,u;function init_divider_stories(){return(init_divider_stories=e((()=>{n(),r(),a={title:`Layout/Divider`,parameters:{docs:{description:{component:'`ds-divider` from `@design-system/layout` renders a visual separator rule, horizontal or vertical, with an optional label on horizontal dividers.\n\n### When to use\n\n- Use to separate groups of content or toolbar sections where a visual boundary improves scanability.\n\n### When not to use\n\n- Use `ds-stack` or `ds-inline` gap tokens for pure spacing, and `ds-header` for section titles.\n- Do not use dividers as decorative emphasis.\n\n### How to use\n\n- Set `orientation`, `inset`, and `label`; the host exposes `role="separator"` and orientation attributes.\n- It has no projection slots and no density `size` input; rules and inset spacing follow the surrounding density tokens.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md'}}},component:i,args:{orientation:`horizontal`,inset:`none`},argTypes:{orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},inset:{control:`select`,options:[`none`,`sm`,`md`]},label:{control:`text`}}},o={},s={args:{label:`or`}},c={args:{inset:`md`}},l={args:{orientation:`vertical`},render:e=>({props:e,template:`
      <div style="display: flex; align-items: center; gap: 12px; height: 96px;">
        <span>Left</span>
        <ds-divider ${t(e)} />
        <span>Right</span>
      </div>
    `})},u=[`Default`,`WithLabel`,`Inset`,`Vertical`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'or'
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    inset: 'md'
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    orientation: 'vertical'
  },
  render: args => ({
    props: args,
    template: \`
      <div style="display: flex; align-items: center; gap: 12px; height: 96px;">
        <span>Left</span>
        <ds-divider \${argsToTemplate(args)} />
        <span>Right</span>
      </div>
    \`
  })
}`,...l.parameters?.docs?.source}}}})))()}init_divider_stories();export{o as Default,c as Inset,l as Vertical,s as WithLabel,u as __namedExportsOrder,a as default};