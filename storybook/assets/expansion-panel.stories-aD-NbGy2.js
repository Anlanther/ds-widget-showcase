import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./accordion-76fQIf09.js";import{r,t as i}from"./expansion-panel-Do-4bl6A.js";var a,o,s,c,l,u;function init_expansion_panel_stories(){return(init_expansion_panel_stories=e((()=>{t(),r(),a={title:`Disclosure/Expansion Panel`,component:i,args:{title:`Delivery options`,subtitle:`Choose when and how your order arrives.`,icon:`inbox`,expanded:!0,disabled:!1,hideToggle:!1,variant:`default`,size:`md`},argTypes:{variant:{control:`select`,options:[`default`,`flat`,`outlined`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},expanded:{control:`boolean`}},render:e=>({props:{...e},moduleMetadata:{imports:[i]},template:`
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