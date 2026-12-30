import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./wk-markdown-sodE7X5Q.js";var r,i,a,o;function init_wk_markdown_stories(){return(init_wk_markdown_stories=e((()=>{t(),r={title:`Widget Kit/Chat/Markdown`,component:n,args:{streaming:!1,content:`# Heading

A paragraph with **bold**, *italic*, and a [link](https://example.com).

> A blockquote with a list:

- First item
- Second item

\`\`\`ts
export function greet(name: string): string {
    return \`Hello, \${name}\`;
}
\`\`\`
`},argTypes:{content:{control:`text`},streaming:{control:`boolean`}}},i={},a={args:{streaming:!0,content:`Streaming a code block:

\`\`\`ts
const answer = 42;`}},o=[`Default`,`StreamingUnclosedFence`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    streaming: true,
    content: "Streaming a code block:\\n\\n\`\`\`ts\\nconst answer = 42;"
  }
}`,...a.parameters?.docs?.source}}}})))()}init_wk_markdown_stories();export{i as Default,a as StreamingUnclosedFence,o as __namedExportsOrder,r as default};