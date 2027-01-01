import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./accordion-CIvSafHB.js";import{r,t as i}from"./expansion-panel-CZTZYCIX.js";var a,o,s,c,l,u;function init_expansion_panel_stories(){return(init_expansion_panel_stories=e((()=>{t(),r(),a={title:`Disclosure/Expansion Panel`,parameters:{docs:{description:{component:"`ds-expansion-panel` from `@design-system/disclosure` is a collapsible titled panel with an optional subtitle, leading icon, header action slot, and body content; `ds-accordion` coordinates multiple panels.\n\n### When to use\n\n- Use for collapsible sections such as settings groups, FAQs, and progressive disclosure of detail content; wrap panels in `ds-accordion` when only one panel should be open at a time.\n\n### When not to use\n\n- Use `ds-tabs` for peer content destinations that switch the main content region, and `ds-dialog` or `ds-bottom-sheet` for blocking content.\n- Use `ds-card` for content that should stay visible.\n\n### How to use\n\n- Set `title`, `subtitle`, `icon`, two-way `expanded`, `disabled`, `hideToggle`, and `variant`; project body content by default and header actions with `[dsExpansionPanelAction]`.\n- On `ds-accordion`, set `multi` to allow multiple open panels.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/disclosure/docs/design-system-components-disclosure.md"}}},component:i,args:{title:`Delivery options`,subtitle:`Choose when and how your order arrives.`,icon:`inbox`,expanded:!0,disabled:!1,hideToggle:!1,variant:`default`},argTypes:{variant:{control:`select`,options:[`default`,`flat`,`outlined`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},expanded:{control:`boolean`}},render:e=>({props:{...e},moduleMetadata:{imports:[i]},template:`
            <ds-expansion-panel
                [(expanded)]="expanded"
                [title]="title"
                [subtitle]="subtitle"
                [icon]="icon"
                [disabled]="disabled"
                [hideToggle]="hideToggle"
                [variant]="variant"
                [size]="size"
            >
                <p style="margin: 0;">
                    Standard delivery takes 3 to 5 business days. Express delivery arrives next business day.
                </p>
            </ds-expansion-panel>
        `})},o={},s={args:{expanded:!1}},c={args:{disabled:!0}},l={render:()=>({props:{accountOpen:!0,billingOpen:!1,multi:!1},moduleMetadata:{imports:[n,i]},template:`
            <ds-accordion [multi]="multi">
                <ds-expansion-panel
                    title="Account"
                    subtitle="Profile and login details"
                    [(expanded)]="accountOpen"
                >
                    <p style="margin: 0;">Manage your profile, email address, and password.</p>
                </ds-expansion-panel>
                <ds-expansion-panel
                    title="Billing"
                    subtitle="Plans and invoices"
                    [(expanded)]="billingOpen"
                >
                    <p style="margin: 0;">Update payment methods and download invoices.</p>
                </ds-expansion-panel>
                <ds-expansion-panel title="Notifications" subtitle="Email preferences">
                    <p style="margin: 0;">Choose which updates you want to receive.</p>
                </ds-expansion-panel>
            </ds-accordion>
        `})},u=[`Default`,`Collapsed`,`Disabled`,`Accordion`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    expanded: false
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {
      accountOpen: true,
      billingOpen: false,
      multi: false
    },
    moduleMetadata: {
      imports: [DsAccordion, DsExpansionPanel]
    },
    template: \`
            <ds-accordion [multi]="multi">
                <ds-expansion-panel
                    title="Account"
                    subtitle="Profile and login details"
                    [(expanded)]="accountOpen"
                >
                    <p style="margin: 0;">Manage your profile, email address, and password.</p>
                </ds-expansion-panel>
                <ds-expansion-panel
                    title="Billing"
                    subtitle="Plans and invoices"
                    [(expanded)]="billingOpen"
                >
                    <p style="margin: 0;">Update payment methods and download invoices.</p>
                </ds-expansion-panel>
                <ds-expansion-panel title="Notifications" subtitle="Email preferences">
                    <p style="margin: 0;">Choose which updates you want to receive.</p>
                </ds-expansion-panel>
            </ds-accordion>
        \`
  })
}`,...l.parameters?.docs?.source}}}})))()}init_expansion_panel_stories();export{l as Accordion,s as Collapsed,o as Default,c as Disabled,u as __namedExportsOrder,a as default};