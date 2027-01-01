import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-lU-jj0SM.js";import{n as r,t as i}from"./badge-CG0G2UW7.js";import{i as a,n as o,r as s,t as c}from"./card-rYgx1ukL.js";import{c as l,d as u,l as d,p as f,s as p}from"./iframe-Kq0ejUHf.js";var m,h,g,_,v,y,b,x,S,C,w,T;function init_card_stories(){return(init_card_stories=e((()=>{d(),r(),t(),a(),l(),m=Object.keys(p.accents),h={title:`Components/Card`,parameters:{docs:{description:{component:"`ds-card` from `@design-system/ui` is a surface container for grouped content with an optional header, header action and footer slots, variants, accent line, and interactive selection.\n\n### When to use\n\n- Use to group related content, summaries, or actions as a self-contained surface in pages, grids, and widgets.\n\n### When not to use\n\n- Use `ds-stack`, `ds-inline`, or `ds-grid-list` for layout without a surface, and `ds-list-item` for compact row lists.\n- Use `ds-dialog` for blocking content.\n\n### How to use\n\n- Set `heading`, `subheading`, `icon`, `variant`, `padding`, `sizing`, `interactive`, `selected`, and `accentTone`; project body content by default, `[dsCardHeaderAction]` into the header, and `[dsCardFooter]` into the footer.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-containers.md\n- libs/design-system/layout/docs/design-system-components-layout.md"}}},component:c,decorators:[f({imports:[i,n,o,s]})],args:{heading:`Collaborators`,subheading:`People with access to this workspace`,icon:`users`,iconPosition:`start`,variant:`default`,padding:`md`,sizing:`content`,interactive:!1,selected:!1,disabled:!1,body:`Invite teammates and manage their permissions.`},argTypes:{variant:{control:`select`,options:[`default`,`outlined`,`elevated`,`filled`]},padding:{control:`select`,options:[`none`,`sm`,`md`,`lg`]},sizing:{control:`select`,options:[`content`,`fill`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},icon:{control:`text`},iconPosition:{control:`select`,options:[`start`,`end`]},iconTone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},accentTone:{control:`select`,options:m},body:{control:`text`},headerActionBadge:{control:`text`},footerButton:{control:`text`}},render:({body:e,headerActionBadge:t,footerButton:n,...r})=>({props:{...r,body:e,headerActionBadge:t,footerButton:n},template:`
      <ds-card ${u(r)}>
        @if (headerActionBadge) {
          <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
        }
        <p>{{ body }}</p>
        @if (footerButton) {
          <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
        }
      </ds-card>
    `})},g={args:{headerActionBadge:`4`,footerButton:`Invite`}},_={args:{variant:`elevated`}},v={args:{variant:`outlined`}},y={args:{variant:`filled`,padding:`lg`}},b={args:{interactive:!0,ariaLabel:`Collaborators card`,footerButton:`Open`}},x={args:{interactive:!0,selected:!0,footerButton:`Open`}},S={args:{sizing:`fill`,heading:`Fill sizing`,subheading:`Stretches to the height of its container`,footerButton:`Open`},render:({body:e,headerActionBadge:t,footerButton:n,...r})=>({props:{...r,body:e,headerActionBadge:t,footerButton:n},template:`
      <div style="height: 14rem; display: flex;">
        <ds-card ${u(r)}>
          @if (headerActionBadge) {
            <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
          }
          <p>{{ body }}</p>
          @if (footerButton) {
            <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
          }
        </ds-card>
      </div>
    `})},C={render:()=>({props:{tones:m.filter(e=>e!==`neutral`),body:`The accent line uses the matching palette token.`},template:`
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: var(--ds-space-4);">
        @for (tone of tones; track tone) {
          <ds-card variant="outlined" [heading]="tone" [accentTone]="tone">
            <p>{{ body }}</p>
          </ds-card>
        }
      </div>
    `})},w={args:{variant:`outlined`,accentTone:`unknown-accent`}},T=[`Default`,`Elevated`,`Outlined`,`Filled`,`Interactive`,`Selected`,`FillSizing`,`AccentTones`,`NeutralAccentFallback`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    headerActionBadge: "4",
    footerButton: "Invite"
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "elevated"
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "outlined"
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "filled",
    padding: "lg"
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    interactive: true,
    ariaLabel: "Collaborators card",
    footerButton: "Open"
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    interactive: true,
    selected: true,
    footerButton: "Open"
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    sizing: "fill",
    heading: "Fill sizing",
    subheading: "Stretches to the height of its container",
    footerButton: "Open"
  },
  render: ({
    body,
    headerActionBadge,
    footerButton,
    ...args
  }) => ({
    props: {
      ...args,
      body,
      headerActionBadge,
      footerButton
    },
    template: \`
      <div style="height: 14rem; display: flex;">
        <ds-card \${argsToTemplate(args)}>
          @if (headerActionBadge) {
            <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
          }
          <p>{{ body }}</p>
          @if (footerButton) {
            <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
          }
        </ds-card>
      </div>
    \`
  })
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {
      tones: accentToneOptions.filter(tone => tone !== "neutral"),
      body: "The accent line uses the matching palette token."
    },
    template: \`
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: var(--ds-space-4);">
        @for (tone of tones; track tone) {
          <ds-card variant="outlined" [heading]="tone" [accentTone]="tone">
            <p>{{ body }}</p>
          </ds-card>
        }
      </div>
    \`
  })
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "outlined",
    accentTone: "unknown-accent"
  }
}`,...w.parameters?.docs?.source}}}})))()}init_card_stories();export{C as AccentTones,g as Default,_ as Elevated,S as FillSizing,y as Filled,b as Interactive,w as NeutralAccentFallback,v as Outlined,x as Selected,T as __namedExportsOrder,h as default};