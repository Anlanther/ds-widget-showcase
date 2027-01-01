import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./icon-button-DVknEHWm.js";import{n as r,r as i,t as a}from"./banner-CdZOdg6Z.js";var o,s,c,l,u,d;function init_banner_stories(){return(init_banner_stories=e((()=>{t(),i(),o={title:`Components/Banner`,parameters:{docs:{description:{component:"`ds-banner` from `@design-system/ui` renders an inline status or alert callout with a tone, optional icon, and an action slot.\n\n### When to use\n\n- Use for persistent inline feedback, validation summaries, or contextual notices that sit within page or widget content.\n\n### When not to use\n\n- Use `ds-snackbar` or `DsSnackbarService` for transient notifications.\n- Use `ds-dialog` for blocking confirmations, and form field `error` and `hint` inputs for field-level messages.\n\n### How to use\n\n- Set `tone`, optional `icon`, and `role`; project body content by default and mark projected actions with `dsBannerAction`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-display.md\n- libs/design-system/overlays/docs/design-system-components-overlays-snackbar.md"}}},component:a,args:{tone:`info`,icon:`alert-triangle`,role:`status`},argTypes:{tone:{control:`select`,options:[`info`,`success`,`warning`,`danger`]},icon:{control:`text`},role:{control:`select`,options:[`status`,`alert`,`note`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[a,r,n]},template:`
            <ds-banner [tone]="tone" [icon]="icon" [role]="role" [size]="size">
                This is a {{ tone }} banner message.
                <ds-icon-button
                    dsBannerAction
                    icon="x"
                    label="Dismiss"
                    size="sm"
                />
            </ds-banner>
        `})},s={},c={args:{tone:`success`,icon:`check`}},l={args:{tone:`warning`}},u={args:{tone:`danger`,role:`alert`}},d=[`Info`,`Success`,`Warning`,`Danger`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "success",
    icon: "check"
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "warning"
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    tone: "danger",
    role: "alert"
  }
}`,...u.parameters?.docs?.source}}}})))()}init_banner_stories();export{u as Danger,s as Info,c as Success,l as Warning,d as __namedExportsOrder,o as default};