import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{i as t,t as n}from"./message-bubble-CmORvxnz.js";var r,i,a,o,s,c,l,u;function init_message_bubble_stories(){return(init_message_bubble_stories=e((()=>{t(),r={title:`Components/Message Bubble`,component:n,args:{role:`assistant`,alignment:`auto`,status:`complete`,label:`Assistant`,meta:`Just now`,size:`md`},argTypes:{role:{control:`select`,options:[`user`,`assistant`,`system`,`tool`]},alignment:{control:`inline-radio`,options:[`auto`,`start`,`end`]},status:{control:`select`,options:[`complete`,`streaming`,`interrupted`,`error`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[n]},template:`
            <ds-message-bubble [role]="role" [alignment]="alignment" [status]="status" [label]="label" [meta]="meta" [size]="size">
                A short assistant response with a <a href="#">link</a> and inline <code>code</code>.
            </ds-message-bubble>
        `})},i={},a={args:{role:`user`,label:`You`,meta:null}},o={args:{role:`system`,label:`System`,meta:null}},s={args:{status:`streaming`}},c={args:{status:`interrupted`,meta:`Stopped`}},l={args:{status:`error`,meta:`Failed`}},u=[`Assistant`,`User`,`System`,`Streaming`,`Interrupted`,`Error`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    role: "user",
    label: "You",
    meta: null
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    role: "system",
    label: "System",
    meta: null
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    status: "streaming"
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    status: "interrupted",
    meta: "Stopped"
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    status: "error",
    meta: "Failed"
  }
}`,...l.parameters?.docs?.source}}}})))()}init_message_bubble_stories();export{i as Assistant,l as Error,c as Interrupted,s as Streaming,o as System,a as User,u as __namedExportsOrder,r as default};