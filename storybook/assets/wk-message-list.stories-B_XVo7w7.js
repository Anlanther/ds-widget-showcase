import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./wk-message-list-CAib51qQ.js";var r,i,a,o,s;function init_wk_message_list_stories(){return(init_wk_message_list_stories=e((()=>{t(),r={title:`Widget Kit/Chat/Message List`,component:n,args:{assistantName:`Assistant`,userName:`You`,logLabel:`Conversation`,showActions:!0,showDateDividers:!0,messages:[{id:`msg-1`,role:`user`,content:`Can you summarize the workspace?`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:"Here is a **mock summary** with a code block:\n\n```ts\nconst ready = true;\n```",createdAt:`2026-12-22T10:15:02.000Z`,status:`complete`,reasoning:`Checking the workspace records before summarizing.`,sources:[{id:`source-1`,title:`Workspace notes`,url:`https://example.com/workspace-notes`,kind:`web`,snippet:`Workspace notes excerpt for the citation preview.`,section:`Overview`}]}]},render:e=>({props:e,moduleMetadata:{imports:[n]},template:`
            <div style="height: 420px; border: 1px solid var(--ds-color-border);">
                <wk-message-list
                    [messages]="messages"
                    [assistantName]="assistantName"
                    [userName]="userName"
                    [logLabel]="logLabel"
                    [showActions]="showActions"
                    [showDateDividers]="showDateDividers"
                />
            </div>
        `})},i={},a={args:{messages:[{id:`msg-1`,role:`user`,content:`Stream a reply.`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:`Streaming a partial reply`,createdAt:`2026-12-22T10:15:02.000Z`,status:`streaming`}]}},o={args:{messages:[{id:`msg-1`,role:`user`,content:`Trigger an error.`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:`I started working on a reply`,createdAt:`2026-12-22T10:15:02.000Z`,status:`error`,error:`The mock assistant stream failed.`}]}},s=[`Default`,`Streaming`,`ErrorState`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    messages: [{
      id: "msg-1",
      role: "user",
      content: "Stream a reply.",
      createdAt: "2026-12-22T10:15:00.000Z",
      status: "complete"
    }, {
      id: "msg-2",
      role: "assistant",
      content: "Streaming a partial reply",
      createdAt: "2026-12-22T10:15:02.000Z",
      status: "streaming"
    }]
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    messages: [{
      id: "msg-1",
      role: "user",
      content: "Trigger an error.",
      createdAt: "2026-12-22T10:15:00.000Z",
      status: "complete"
    }, {
      id: "msg-2",
      role: "assistant",
      content: "I started working on a reply",
      createdAt: "2026-12-22T10:15:02.000Z",
      status: "error",
      error: "The mock assistant stream failed."
    }]
  }
}`,...o.parameters?.docs?.source}}}})))()}init_wk_message_list_stories();export{i as Default,o as ErrorState,a as Streaming,s as __namedExportsOrder,r as default};