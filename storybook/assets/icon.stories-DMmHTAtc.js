import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./icon-Ee1NsuwR.js";import{a as r,i,o as a}from"./iframe-Kq0ejUHf.js";var o,s,c,l,u,d,f,p;function init_icon_stories(){return(init_icon_stories=e((()=>{a(),t(),o=Object.keys(i).sort(),s=Object.entries(r).map(([e,t])=>({category:e,names:Object.keys(t).sort()})),c={title:`Components/Icon`,parameters:{docs:{description:{component:"`ds-icon` from `@design-system/ui` renders a registry-driven SVG icon from `@design-system/icons`, with optional label, color, and stroke width.\n\n### When to use\n\n- Use for decorative or labeled icons inside components and custom layouts when a dedicated icon component is needed.\n\n### When not to use\n\n- Use `ds-icon-button` for clickable icon actions, and `ds-spinner` for loading indicators.\n- Use `ds-badge` or `ds-banner` when an icon accompanies status text.\n\n### How to use\n\n- Set required `name` from the icon registry, plus `label` for an accessible name instead of `aria-hidden`, `color`, and `strokeWidth`.\n- The `size` input controls icon dimensions (icon size token, pixels, or CSS length) rather than density; surrounding spacing inherits density.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components.md\n- libs/design-system/icons/docs/design-system-icons.md"}}},component:n,args:{name:`bell`,strokeWidth:1.75},argTypes:{name:{control:`select`,options:o},size:{control:`select`,options:[`inherit`,`xs`,`sm`,`md`,`lg`,`xl`],mapping:{inherit:void 0}},color:{control:`color`},strokeWidth:{control:{type:`range`,min:.5,max:3,step:.25}}}},l={},u={args:{name:`sparkles`,size:`lg`}},d={args:{name:`info`,size:`lg`,label:`Information`}},f={render:()=>({props:{categories:s},template:`
            <div style="display: grid; gap: var(--ds-space-6);">
                @for (category of categories; track category.category) {
                    <section>
                        <h3>{{ category.category }}</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: var(--ds-space-3);">
                            @for (name of category.names; track name) {
                                <div style="display: flex; align-items: center; gap: var(--ds-space-2);">
                                    <ds-icon [name]="name" size="md" />
                                    <code>{{ name }}</code>
                                </div>
                            }
                        </div>
                    </section>
                }
            </div>
        `})},p=[`Default`,`Large`,`WithLabel`,`AllByCategory`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    name: "sparkles",
    size: "lg"
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    name: "info",
    size: "lg",
    label: "Information"
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {
      categories: iconCategories
    },
    template: \`
            <div style="display: grid; gap: var(--ds-space-6);">
                @for (category of categories; track category.category) {
                    <section>
                        <h3>{{ category.category }}</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: var(--ds-space-3);">
                            @for (name of category.names; track name) {
                                <div style="display: flex; align-items: center; gap: var(--ds-space-2);">
                                    <ds-icon [name]="name" size="md" />
                                    <code>{{ name }}</code>
                                </div>
                            }
                        </div>
                    </section>
                }
            </div>
        \`
  })
}`,...f.parameters?.docs?.source}}}})))()}init_icon_stories();export{f as AllByCategory,l as Default,u as Large,d as WithLabel,p as __namedExportsOrder,c as default};