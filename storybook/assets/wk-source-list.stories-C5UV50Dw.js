import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./wk-source-list-D39igIXO.js";var r,i,a,o,s,c;function init_wk_source_list_stories(){return(init_wk_source_list_stories=e((()=>{t(),{fn:r}=__STORYBOOK_MODULE_TEST__,i=r().mockName(`wk-source-list.sourceActivated`),a={title:`Widget Kit/Chat/Source List`,component:n,args:{ariaLabel:`Sources`,openLabel:`Open source`,sources:[{id:`source-1`,title:`Mock source document`,url:`https://example.com/mock-source-document.pdf`,kind:`pdf`,snippet:`A short excerpt from the mock PDF document that summarizes the key findings.`,page:2,section:`Summary`,publishedAt:`2026-10-04T14:30:00.000Z`},{id:`source-2`,title:`Workspace reference page`,url:`https://example.com/workspace-reference`,kind:`web`,snippet:`Reference documentation for workspace lookup behavior and citation links.`,section:`Citations`,publishedAt:`2026-11-02T08:15:00.000Z`}]},render:e=>({props:{...e,onSourceActivated:i},moduleMetadata:{imports:[n]},template:`
            <div style="padding: var(--ds-card-padding);">
                <wk-source-list
                    [sources]="sources"
                    [ariaLabel]="ariaLabel"
                    [openLabel]="openLabel"
                    (sourceActivated)="onSourceActivated($event)"
                />
            </div>
        `})},o={},s={args:{sources:[{id:`source-long`,title:`A very long source title that needs to truncate inside the citation chip`,url:`https://example.com/long`,kind:`web`,snippet:`Long source title preview content remains readable in the scrollable hover panel.`}]}},c=[`Default`,`LongLabels`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    sources: [{
      id: "source-long",
      title: "A very long source title that needs to truncate inside the citation chip",
      url: "https://example.com/long",
      kind: "web",
      snippet: "Long source title preview content remains readable in the scrollable hover panel."
    }]
  }
}`,...s.parameters?.docs?.source}}}})))()}init_wk_source_list_stories();export{o as Default,s as LongLabels,c as __namedExportsOrder,a as default};