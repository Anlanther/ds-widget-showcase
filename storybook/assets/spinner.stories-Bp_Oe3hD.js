import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./spinner-bshFFF4Y.js";var r,i,a,o,s;function init_spinner_stories(){return(init_spinner_stories=e((()=>{t(),r={title:`Components/Spinner`,parameters:{docs:{description:{component:'`ds-spinner` from `@design-system/ui` renders an accessible rotation spinner with a configurable icon size and label.\n\n### When to use\n\n- Use for compact inline loading indicators inside buttons, tables, panels, and overlays.\n\n### When not to use\n\n- Use `ds-progress` for determinate progress, `ds-empty-state` for full-body empty or loading states, and `ds-typing-indicator` for chat streaming states.\n\n### How to use\n\n- Set `size` (an icon size token, pixel value, or CSS length) and `label` (default `Loading`, exposed as `aria-label` with `role="status"`); it has no projection slots.\n- The spinner respects reduced motion, and its `size` controls the icon dimension rather than density; surrounding spacing inherits density.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md'}}},component:n,args:{label:`Loading`},argTypes:{size:{control:`select`,options:[`inherit`,`xs`,`sm`,`md`,`lg`,`xl`],mapping:{inherit:void 0}}}},i={},a={args:{size:`sm`,label:`Loading small`}},o={args:{size:`xl`,label:`Loading large`}},s=[`Default`,`Small`,`Large`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    label: 'Loading small'
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'xl',
    label: 'Loading large'
  }
}`,...o.parameters?.docs?.source}}}})))()}init_spinner_stories();export{i as Default,o as Large,a as Small,s as __namedExportsOrder,r as default};