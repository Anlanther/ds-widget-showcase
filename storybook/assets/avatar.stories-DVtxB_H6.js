import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./avatar-Clj0IYnr.js";var r,i,a,o,s,c,l;function init_avatar_stories(){return(init_avatar_stories=e((()=>{t(),r={title:`Components/Avatar`,parameters:{docs:{description:{component:"`ds-avatar` from `@design-system/ui` shows a person or entity identity as initials or an icon, with an optional status indicator.\n\n### When to use\n\n- Use for people, teams, or entities in headers, lists, message bubbles, and menus when a compact identity marker is needed.\n\n### When not to use\n\n- Use `ds-icon-tile` for non-person entities that need a tile-style icon.\n- Use `ds-badge` for status labels without identity, or `ds-icon` for purely decorative icons.\n\n### How to use\n\n- Set `name` for initials and the default accessible label, and optionally `tone`, `icon`, `status`, and `ariaLabel`.\n- It has no content projection slots.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md"}}},component:n,args:{name:`Ada Lovelace`,tone:`primary`},argTypes:{tone:{control:`select`,options:[`primary`,`accent`,`success`,`warning`,`danger`,`info`,`neutral`]},status:{control:`select`,options:[`online`,`away`,`busy`,`offline`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},icon:{control:`select`,options:[`user`,`users`,`shield`,`sparkles`]}}},i={},a={args:{name:`Grace`}},o={args:{status:`online`,tone:`success`}},s={args:{name:`Alan Turing`,status:`busy`,tone:`warning`}},c={args:{name:`Support team`,icon:`users`,tone:`accent`}},l=[`Initials`,`SingleName`,`WithStatus`,`Busy`,`Icon`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Grace'
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    status: 'online',
    tone: 'success'
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Alan Turing',
    status: 'busy',
    tone: 'warning'
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Support team',
    icon: 'users',
    tone: 'accent'
  }
}`,...c.parameters?.docs?.source}}}})))()}init_avatar_stories();export{s as Busy,c as Icon,i as Initials,a as SingleName,o as WithStatus,l as __namedExportsOrder,r as default};