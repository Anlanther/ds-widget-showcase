import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{l as t,u as n}from"./iframe-BGPT0t2b.js";import{n as r,t as i}from"./divider-DlgwJoPR.js";var a,o,s,c,l,u;function init_divider_stories(){return(init_divider_stories=e((()=>{t(),r(),a={title:`Layout/Divider`,component:i,args:{orientation:`horizontal`,inset:`none`},argTypes:{orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},inset:{control:`select`,options:[`none`,`sm`,`md`]},label:{control:`text`}}},o={},s={args:{label:`or`}},c={args:{inset:`md`}},l={args:{orientation:`vertical`},render:e=>({props:e,template:`
      <div style="display: flex; align-items: center; gap: 12px; height: 96px;">
        <span>Left</span>
        <ds-divider ${n(e)} />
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