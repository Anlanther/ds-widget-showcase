import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-lU-jj0SM.js";import{n as r,t as i}from"./badge-CG0G2UW7.js";import{n as a,r as o,t as s}from"./header-BmX2hWGN.js";import{l as c,p as l}from"./iframe-Kq0ejUHf.js";var u,d,f,p,m,h,g,_;function init_header_stories(){return(init_header_stories=e((()=>{c(),r(),t(),o(),u={title:`Components/Header`,parameters:{docs:{description:{component:"`ds-header` from `@design-system/ui` renders a compact heading block with an optional leading icon tile, heading, subtitle, and trailing `dsHeaderAction` slot.\n\n### When to use\n\n- Use for card, dialog, bottom-sheet, and panel headers where the title block sits beside an icon and actions.\n\n### When not to use\n\n- Use `ds-page-header` for top-level page or section headings with a description and end-aligned content.\n- Use plain heading elements for simple typography.\n\n### How to use\n\n- Set `heading`, `subtitle`, `level`, `headingSize`, `subtitleSize`, `icon`, `iconTone`, `iconScale`, `iconPosition`, `gap`, `align`, and `truncate`; project trailing content with `dsHeaderAction`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-containers.md\n- libs/design-system/ui/docs/design-system-components-display.md"}}},decorators:[l({imports:[s,a,i,n]})],args:{heading:`Collaborators`,subtitle:`People with access to this workspace`,level:2,headingSize:`lg`,subtitleSize:`sm`,icon:`users`,iconTone:`primary`,iconScale:`md`,iconPosition:`start`,gap:3,align:`start`,truncate:!1,showBadge:!0,showButton:!1},argTypes:{level:{control:`select`,options:[1,2,3,4,5,6]},headingSize:{control:`select`,options:[`sm`,`md`,`lg`,`xl`,`2xl`]},subtitleSize:{control:`select`,options:[`xs`,`sm`,`md`,`lg`]},iconTone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},iconScale:{control:`select`,options:[`sm`,`md`,`lg`]},iconPosition:{control:`select`,options:[`start`,`end`]},gap:{control:`select`,options:[1,2,3,4,5,6,7,8]},align:{control:`select`,options:[`start`,`center`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:({showBadge:e,showButton:t,heading:n,headingId:r,subtitle:i,subtitleId:a,level:o,headingSize:s,subtitleSize:c,icon:l,iconTone:u,iconScale:d,iconPosition:f,gap:p,align:m,truncate:h,size:g})=>({props:{heading:n,headingId:r,subtitle:i,subtitleId:a,level:o,headingSize:s,subtitleSize:c,icon:l,iconTone:u,iconScale:d,iconPosition:f,gap:p,align:m,truncate:h,size:g,showBadge:e,showButton:t},template:`
            <ds-header
                [heading]="heading"
                [headingId]="headingId"
                [subtitle]="subtitle"
                [subtitleId]="subtitleId"
                [level]="level"
                [headingSize]="headingSize"
                [subtitleSize]="subtitleSize"
                [icon]="icon"
                [iconTone]="iconTone"
                [iconScale]="iconScale"
                [iconPosition]="iconPosition"
                [gap]="gap"
                [align]="align"
                [truncate]="truncate"
                [size]="size"
            >
                @if (showBadge) {
                    <ds-badge dsHeaderAction variant="info">4</ds-badge>
                }
                @if (showButton) {
                    <ds-button dsHeaderAction variant="outline" size="sm">
                        Edit
                    </ds-button>
                }
            </ds-header>
        `})},d={},f={args:{heading:`Navigation lock`,subtitle:`Stops tabs, apps, workspaces, and URL changes while enabled.`,headingSize:`xl`,subtitleSize:`md`,icon:`lock`,iconTone:`warning`,showBadge:!1,showButton:!0}},p={args:{heading:`Send Message`,subtitle:`Broadcast a message to the current app channel`,icon:`mail`,align:`center`,showBadge:!1}},m={args:{heading:`Interoperability workspace with a long heading that truncates`,subtitle:`This subtitle also truncates when the header is constrained by its container`,truncate:!0,showBadge:!1},render:e=>({props:{...e},template:`
            <div style="width: 280px; border: 1px solid var(--ds-color-border); padding: var(--ds-space-3);">
                <ds-header
                    [heading]="heading"
                    [headingId]="headingId"
                    [subtitle]="subtitle"
                    [subtitleId]="subtitleId"
                    [level]="level"
                    [headingSize]="headingSize"
                    [subtitleSize]="subtitleSize"
                    [icon]="icon"
                    [iconTone]="iconTone"
                    [iconScale]="iconScale"
                    [iconPosition]="iconPosition"
                    [gap]="gap"
                    [align]="align"
                    [truncate]="truncate"
                    [size]="size"
                >
                    @if (showBadge) {
                        <ds-badge dsHeaderAction variant="info">4</ds-badge>
                    }
                </ds-header>
            </div>
        `})},h={args:{size:`sm`,showBadge:!1}},g={args:{size:`lg`,showBadge:!1}},_=[`Default`,`HeadingStyles`,`Centered`,`Truncated`,`DensitySmall`,`DensityLarge`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Navigation lock",
    subtitle: "Stops tabs, apps, workspaces, and URL changes while enabled.",
    headingSize: "xl",
    subtitleSize: "md",
    icon: "lock",
    iconTone: "warning",
    showBadge: false,
    showButton: true
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Send Message",
    subtitle: "Broadcast a message to the current app channel",
    icon: "mail",
    align: "center",
    showBadge: false
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Interoperability workspace with a long heading that truncates",
    subtitle: "This subtitle also truncates when the header is constrained by its container",
    truncate: true,
    showBadge: false
  },
  render: args => ({
    props: {
      ...args
    },
    template: \`
            <div style="width: 280px; border: 1px solid var(--ds-color-border); padding: var(--ds-space-3);">
                <ds-header
                    [heading]="heading"
                    [headingId]="headingId"
                    [subtitle]="subtitle"
                    [subtitleId]="subtitleId"
                    [level]="level"
                    [headingSize]="headingSize"
                    [subtitleSize]="subtitleSize"
                    [icon]="icon"
                    [iconTone]="iconTone"
                    [iconScale]="iconScale"
                    [iconPosition]="iconPosition"
                    [gap]="gap"
                    [align]="align"
                    [truncate]="truncate"
                    [size]="size"
                >
                    @if (showBadge) {
                        <ds-badge dsHeaderAction variant="info">4</ds-badge>
                    }
                </ds-header>
            </div>
        \`
  })
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm",
    showBadge: false
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg",
    showBadge: false
  }
}`,...g.parameters?.docs?.source}}}})))()}init_header_stories();export{p as Centered,d as Default,g as DensityLarge,h as DensitySmall,f as HeadingStyles,m as Truncated,_ as __namedExportsOrder,u as default};