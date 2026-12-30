import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-BrZs3S0a.js";import{n as r,t as i}from"./empty-state-BPJFUGCs.js";var a,o,s,c,l;function init_empty_state_stories(){return(init_empty_state_stories=e((()=>{t(),r(),a={title:`Components/Empty State`,component:i,args:{loading:!1,icon:`grid`,tone:`neutral`,heading:`Nothing here yet`,description:`Items you add will appear in this area.`,framed:!0,fill:!1,size:`md`},argTypes:{loading:{control:`boolean`},icon:{control:`text`},tone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},heading:{control:`text`},description:{control:`text`},framed:{control:`boolean`},fill:{control:`boolean`},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[i,n]},template:`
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