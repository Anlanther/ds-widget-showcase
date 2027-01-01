import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-lU-jj0SM.js";import{n as r,t as i}from"./empty-state-M1y48O36.js";var a,o,s,c,l;function init_empty_state_stories(){return(init_empty_state_stories=e((()=>{t(),r(),a={title:`Components/Empty State`,parameters:{docs:{description:{component:"`ds-empty-state` from `@design-system/ui` displays an empty, loading, or error state with an optional icon tile, heading, description, and projected actions.\n\n### When to use\n\n- Use when a collection, widget, or page section has no data, is loading, or cannot show content.\n\n### When not to use\n\n- Use `ds-spinner` or `ds-progress` for compact inline loading, and `ds-banner` for inline validation or status messages.\n- Use `ds-snackbar` for transient notifications.\n\n### How to use\n\n- Set `loading`, `icon`, `tone`, `heading`, `description`, `framed`, and `fill`; projected content renders as the action area and is hidden when empty.\n- Set both `fill` and `framed` for full-body widget states.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-display.md\n- docs/loading-states.md"}}},component:i,args:{loading:!1,icon:`grid`,tone:`neutral`,heading:`Nothing here yet`,description:`Items you add will appear in this area.`,framed:!0,fill:!1},argTypes:{loading:{control:`boolean`},icon:{control:`text`},tone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},heading:{control:`text`},description:{control:`text`},framed:{control:`boolean`},fill:{control:`boolean`},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[i,n]},template:`
            <ds-empty-state
                [loading]="loading"
                [loadingLabel]="'Loading'"
                [icon]="icon"
                [tone]="tone"
                [heading]="heading"
                [description]="description"
                [framed]="framed"
                [fill]="fill"
                [size]="size"
            >
                <ds-button variant="outline" iconStart="plus">
                    Add item
                </ds-button>
            </ds-empty-state>
        `})},o={},s={args:{loading:!0,heading:void 0,description:`Loading items`}},c={args:{icon:`alert-triangle`,tone:`danger`,heading:`Something went wrong`,description:`The items could not be loaded.`}},l=[`Default`,`Loading`,`ErrorState`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    heading: undefined,
    description: "Loading items"
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    icon: "alert-triangle",
    tone: "danger",
    heading: "Something went wrong",
    description: "The items could not be loaded."
  }
}`,...c.parameters?.docs?.source}}}})))()}init_empty_state_stories();export{o as Default,c as ErrorState,s as Loading,l as __namedExportsOrder,a as default};