import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./drag-handle-DYxes4IH.js";var r,i,a,o,s,c,l,u;function init_drag_handle_stories(){return(init_drag_handle_stories=e((()=>{t(),r={title:`Components/DragHandle`,parameters:{docs:{description:{component:"`ds-drag-handle` from `@design-system/ui` renders the shared six-dot drag handle, either as a decorative indicator or as a keyboard-focusable button when `label` is set.\n\n### When to use\n\n- Use for draggable rows, cards, and lists where a visible handle communicates the drag affordance.\n\n### When not to use\n\n- Use `ds-icon-button` for ordinary icon actions, and do not use it as decoration where the whole row is already obviously draggable unless the handle provides value.\n\n### How to use\n\n- Set `label` to make it interactive and accessible, and optionally `title`, `disabled`, and `active`; omit `label` for an `aria-hidden` decorative handle.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md\n- libs/design-system/tree/docs/design-system-components-tree.md"}}},component:n,args:{label:`Move item`,title:`Drag to reorder`,active:!1,disabled:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}}},i={},a={args:{label:``,title:``}},o={args:{active:!0}},s={args:{disabled:!0}},c={args:{size:`sm`}},l={args:{size:`lg`}},u=[`Default`,`Decorative`,`Active`,`Disabled`,`Small`,`Large`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "",
    title: ""
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    active: true
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...l.parameters?.docs?.source}}}})))()}init_drag_handle_stories();export{o as Active,a as Decorative,i as Default,s as Disabled,l as Large,c as Small,u as __namedExportsOrder,r as default};