import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,In as o,L as s,M as c,Mt as l,N as u,Nn as d,Q as f,Rt as p,X as m,jn as h,jt as ee,ot as g,q as _,wt as te,z as v}from"./angular-platform-DAXuvqrY.js";import{n as y,t as b}from"./button-lU-jj0SM.js";import{n as ne,t as re}from"./icon-button-DVknEHWm.js";import{i as ie,n as ae}from"./forms-DipA68P9.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL3JpY2gtdGV4dC1lZGl0b3IuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL3JpY2gtdGV4dC1lZGl0b3IuaHRtbA=e((()=>{x=`<div class="ds-rich-text-editor">
    @if (label()) {
    <span class="ds-rich-text-editor__label" [id]="labelId">
        {{ label() }} @if (required()) {
        <span class="ds-rich-text-editor__required" aria-hidden="true">*</span>
        }
    </span>
    }

    <div
        class="ds-rich-text-editor__frame"
        [class.ds-rich-text-editor__frame--invalid]="isInvalid()"
        [class.ds-rich-text-editor__frame--disabled]="isDisabled()"
    >
        <ds-rich-text-editor-surface
            [value]="value()"
            (valueChange)="onValueChange($event)"
            [format]="format()"
            [commands]="commands()"
            [placeholder]="placeholder()"
            [disabled]="isDisabled()"
            [readonly]="readonly()"
            [required]="required()"
            [invalid]="isInvalid()"
            [size]="size()"
            [editorId]="editorId()"
            [linkInputId]="linkInputId"
            [ariaLabel]="ariaLabel()"
            [ariaLabelledBy]="label() ? labelId : null"
            [showToolbar]="showToolbar()"
            [showSource]="showSource()"
            [showCounts]="showCounts()"
            (changed)="onChanged($event)"
            (focused)="onFocused($event)"
            (blurred)="onBlurred($event)"
        />
    </div>

    @if (error()) {
    <p
        class="ds-rich-text-editor__message ds-rich-text-editor__message--error"
        [id]="errorId"
    >
        {{ error() }}
    </p>
    } @else if (hint()) {
    <p class="ds-rich-text-editor__message" [id]="hintId">{{ hint() }}</p>
    }
</div>
`})))()}var S;function init_rich_text_editor(){return(init_rich_text_editor=e((()=>{S=`:host{font-family:var(--ds-font-family);display:block}.ds-rich-text-editor{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-rich-text-editor__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-rich-text-editor__required{color:var(--ds-color-danger)}.ds-rich-text-editor__frame{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);min-width:0;color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex-direction:column;display:flex;position:relative;overflow:hidden}.ds-rich-text-editor__frame:focus-within{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-rich-text-editor__frame--invalid{border-color:var(--ds-color-danger)}.ds-rich-text-editor__frame--disabled{background:var(--ds-color-surface-sunken);opacity:.65}.ds-rich-text-editor__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-rich-text-editor__message--error{color:var(--ds-color-danger)}@media (prefers-reduced-motion:reduce){.ds-rich-text-editor__frame{transition:none}}`})))()}var C;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWVkaXRvci1zdXJmYWNlL3JpY2gtdGV4dC1lZGl0b3Itc3VyZmFjZS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWVkaXRvci1zdXJmYWNlL3JpY2gtdGV4dC1lZGl0b3Itc3VyZmFjZS5odG1s=e((()=>{C=`@if (showToolbar()) {
<ds-rich-text-toolbar
    [commands]="commands()"
    [activeCommands]="activeCommands()"
    [blockTag]="blockTag()"
    [size]="size()"
    [disabled]="!isEditable()"
    [linkPopoverOpen]="linkPopoverOpen()"
    [editorId]="editorId()"
    (command)="runCommand($event)"
    (blockChange)="onBlockChange($event)"
/>
}

<div
    #editorEl
    class="ds-rich-text-editor__content"
    role="textbox"
    aria-multiline="true"
    [attr.contenteditable]="isEditable() ? 'true' : 'false'"
    [attr.aria-labelledby]="ariaLabelledBy()"
    [attr.aria-label]="
        ariaLabelledBy() ? null : (ariaLabel() ?? 'Rich text editor')
    "
    [attr.aria-invalid]="invalid() ? 'true' : null"
    [attr.aria-required]="required() ? 'true' : null"
    [attr.aria-readonly]="readonly() ? 'true' : null"
    [attr.data-placeholder]="placeholder()"
    spellcheck="true"
    (input)="onInput()"
    (focus)="onEditorFocus($event)"
    (blur)="onEditorBlur($event)"
    (keydown)="onEditorKeydown($event)"
    (paste)="onPaste($event)"
></div>

@if (linkPopoverOpen()) {
<ds-rich-text-link-popover
    [value]="linkValue()"
    (valueChange)="linkValue.set($event)"
    [size]="size()"
    [inputId]="linkInputId()"
    (apply)="applyLink()"
    (cancel)="closeLinkPopover(true)"
/>
}

<ds-rich-text-footer
    [wordCount]="wordCount()"
    [charCount]="charCount()"
    [showCounts]="showCounts()"
    [showSource]="showSource()"
    [sourceVisible]="sourceVisible()"
    [currentHtml]="currentHtml()"
    [size]="size()"
    (toggleSource)="toggleSource()"
/>
`})))()}var w;function init_rich_text_editor_surface(){return(init_rich_text_editor_surface=e((()=>{w=`:host{display:contents}.ds-rich-text-editor__content{min-height:calc(var(--ds-size-base) * 12);padding:var(--ds-space-5);color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);overflow-wrap:break-word;outline:none}.ds-rich-text-editor__content:focus{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-rich-text-editor__content:empty:before{content:attr(data-placeholder);color:var(--ds-color-text-subtle);pointer-events:none}.ds-rich-text-editor__content>:first-child{margin-top:0}.ds-rich-text-editor__content>:last-child{margin-bottom:0}.ds-rich-text-editor__content h2{margin:var(--ds-space-5) 0 var(--ds-space-2);color:var(--ds-color-text);font-size:var(--ds-font-size-xl);font-weight:var(--ds-font-weight-bold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight)}.ds-rich-text-editor__content h3{margin:var(--ds-space-4) 0 var(--ds-space-2);color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);line-height:var(--ds-line-height-tight)}.ds-rich-text-editor__content p{margin:0 0 var(--ds-space-3)}.ds-rich-text-editor__content ul,.ds-rich-text-editor__content ol{margin:0 0 var(--ds-space-3);padding-left:var(--ds-space-6)}.ds-rich-text-editor__content li{margin-bottom:var(--ds-space-1)}.ds-rich-text-editor__content blockquote{margin:0 0 var(--ds-space-3);padding:var(--ds-space-2) var(--ds-space-4);border-left:var(--ds-accent-width) solid var(--ds-color-accent);border-radius:0 var(--ds-radius-sm) var(--ds-radius-sm) 0;background:var(--ds-color-surface-muted);color:var(--ds-color-text-muted);font-style:italic}.ds-rich-text-editor__content pre{margin:0 0 var(--ds-space-3);padding:var(--ds-space-3);border-radius:var(--ds-radius-md);background:var(--ds-color-surface-sunken);font-family:var(--ds-font-family-mono);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-x:auto}.ds-rich-text-editor__content code{padding:1px var(--ds-space-1);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface-sunken);font-family:var(--ds-font-family-mono);font-size:.92em}.ds-rich-text-editor__content a{color:var(--ds-color-primary);text-decoration:underline}@media (pointer:coarse){.ds-rich-text-editor__content{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-rich-text-editor__content{padding:var(--ds-space-4);font-size:var(--ds-form-font-size-min)}}`})))()}var T,E;function init_rich_text_editor_html_constants(){return(init_rich_text_editor_html_constants=e((()=>{T=new Set([`P`,`DIV`,`BR`,`H2`,`H3`,`STRONG`,`B`,`EM`,`I`,`U`,`S`,`STRIKE`,`DEL`,`UL`,`OL`,`LI`,`BLOCKQUOTE`,`PRE`,`CODE`,`A`]),E=new Set([`SCRIPT`,`STYLE`,`IFRAME`,`OBJECT`,`EMBED`,`LINK`,`META`,`TEMPLATE`,`SVG`,`MATH`])})))()}function escapeHtml(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function isSafeRichTextHref(e){return/^(https?:|mailto:|tel:|\/|#)/i.test(e.trim())}function sanitizeRichTextHtml(e){if(typeof document>`u`)return e;let t=document.implementation.createHTMLDocument(`ds-rich-text-source`),n=t.createElement(`div`);n.innerHTML=e;let r=t.createElement(`div`),cleanNode=e=>{if(e.nodeType===Node.TEXT_NODE)return[t.createTextNode(e.textContent??``)];if(e.nodeType!==Node.ELEMENT_NODE)return[];let n=e,r=n.tagName;if(E.has(r))return[];let i=Array.from(n.childNodes).flatMap(e=>cleanNode(e));if(!T.has(r))return i;let a=t.createElement(r.toLowerCase());if(r===`A`){let e=n.getAttribute(`href`)?.trim()??``;e&&isSafeRichTextHref(e)&&a.setAttribute(`href`,e)}return i.forEach(e=>a.appendChild(e)),[a]};return Array.from(n.childNodes).forEach(e=>{cleanNode(e).forEach(e=>r.appendChild(e))}),r.innerHTML}function init_sanitize_utils(){return(init_sanitize_utils=e((()=>{init_rich_text_editor_html_constants()})))()}function findCurrentRichTextLink(){let e=window.getSelection();if(!e||e.rangeCount===0)return null;let t=e.anchorNode;return t?(t.nodeType===Node.TEXT_NODE&&(t=t.parentElement),t instanceof Element?t.closest(`a`):null):null}function normalizeRichTextLinkUrl(e){let t=e.trim();return t?isSafeRichTextHref(t)?t:`https://`+t.replace(/^\/+/,``):null}function applyRichTextLink(e){let t=window.getSelection(),n=t&&t.rangeCount>0?t.getRangeAt(0):null;!n||n.collapsed?document.execCommand(`insertHTML`,!1,`<a href="${escapeHtml(e)}">${escapeHtml(e)}</a>`):document.execCommand(`createLink`,!1,e)}function init_link_utils(){return(init_link_utils=e((()=>{init_sanitize_utils()})))()}function selectionInEditor(e){let t=window.getSelection();return!e||!t||t.rangeCount===0?!1:e.contains(t.getRangeAt(0).commonAncestorContainer)}function saveEditorSelection(e){let t=window.getSelection();if(!e||!t||t.rangeCount===0)return null;let n=t.getRangeAt(0);return e.contains(n.commonAncestorContainer)?n.cloneRange():null}function restoreEditorSelection(e,t){if(!e)return;e.focus();let n=window.getSelection();if(!n)return;if(n.removeAllRanges(),t){n.addRange(t);return}let r=document.createRange();r.selectNodeContents(e),r.collapse(!1),n.addRange(r)}function init_selection_utils(){return(init_selection_utils=e((()=>{})))()}var RichTextEditorSelection;function init_rich_text_editor_selection(){return(init_rich_text_editor_selection=e((()=>{init_link_utils(),init_selection_utils(),RichTextEditorSelection=class{editor;savedRange=null;linkRange=null;constructor(e){this.editor=e}save(){let e=saveEditorSelection(this.editor());e&&(this.savedRange=e)}restore(){restoreEditorSelection(this.editor(),this.savedRange)}openLink(){return selectionInEditor(this.editor())&&this.save(),this.linkRange=this.savedRange?.cloneRange()??null,findCurrentRichTextLink()?.getAttribute(`href`)??`https://`}applyLink(e){this.savedRange=this.linkRange?.cloneRange()??null,this.restore(),applyRichTextLink(e)}}})))()}var D,O,k;function init_rich_text_editor_constants(){return(init_rich_text_editor_constants=e((()=>{D=[`undo`,`redo`,`bold`,`italic`,`underline`,`strikethrough`,`bulletList`,`orderedList`,`link`,`removeFormat`],O={undo:`undo`,redo:`redo`,bold:`bold`,italic:`italic`,underline:`underline`,strikethrough:`strikeThrough`,bulletList:`insertUnorderedList`,orderedList:`insertOrderedList`},k={bold:`bold`,italic:`italic`,underline:`underline`,strikethrough:`strikeThrough`,bulletList:`insertUnorderedList`,orderedList:`insertOrderedList`}})))()}function executeRichTextCommand(e){if(e===`removeFormat`){document.execCommand(`removeFormat`),document.execCommand(`formatBlock`,!1,`<p>`);return}let t=O[e];t&&document.execCommand(t)}function currentBlockTag(e){let t=window.getSelection();if(!e||!t||t.rangeCount===0)return`p`;let n=t.anchorNode;if(!n||!e.contains(n)||(n.nodeType===Node.TEXT_NODE&&(n=n.parentElement),!(n instanceof Element)))return`p`;let r=n.closest(`h2, h3, blockquote, pre, p, li`);if(!r||!e.contains(r))return`p`;let i=r.tagName.toLowerCase();return[`h2`,`h3`,`blockquote`,`pre`].includes(i)?i:`p`}function queryCommandState(e){try{return document.queryCommandState(e)}catch{return!1}}function readRichTextToolbarState(e){let t=new Set;for(let[e,n]of Object.entries(k))queryCommandState(n)&&t.add(e);return{activeCommands:t,blockTag:currentBlockTag(e)}}function init_commands_utils(){return(init_commands_utils=e((()=>{init_rich_text_editor_constants()})))()}function escapeMarkdownText(e){return e.replace(/\\/g,`\\\\`).replace(/`/g,"\\`").replace(/([*_~[\]]])/g,`\\$1`)}function inlineMarkdown(e){if(e.nodeType===Node.TEXT_NODE)return escapeMarkdownText(e.textContent??``);if(e.nodeType!==Node.ELEMENT_NODE)return``;let t=e,n=t.tagName,r=Array.from(t.childNodes).map(e=>inlineMarkdown(e)).join(``);switch(n){case`BR`:return`
`;case`STRONG`:case`B`:return`**${r}**`;case`EM`:case`I`:return`*${r}*`;case`U`:return`<u>${r}</u>`;case`S`:case`STRIKE`:case`DEL`:return`~~${r}~~`;case`CODE`:return"`"+(t.textContent??``).replace(/`/g,"\\`")+"`";case`A`:{let e=t.getAttribute(`href`)?.trim()??``;return!e||!isSafeRichTextHref(e)?r:`[${r}](${e})`}default:return r}}function blockMarkdown(e){if(e.nodeType===Node.TEXT_NODE)return escapeMarkdownText(e.textContent??``);if(e.nodeType!==Node.ELEMENT_NODE)return``;let t=e,n=t.tagName,inlineChildren=()=>Array.from(t.childNodes).map(e=>inlineMarkdown(e)).join(``).trim();switch(n){case`H2`:return`## ${inlineChildren()}\n\n`;case`H3`:return`### ${inlineChildren()}\n\n`;case`P`:case`DIV`:return`${inlineChildren()}\n\n`;case`BLOCKQUOTE`:return`${inlineChildren().split(`
`).map(e=>`> ${e}`).join(`
`)}\n\n`;case`PRE`:return"```\n"+(t.textContent??``).replace(/```/g,"\\```").trimEnd()+`
\`\`\`

`;case`UL`:return Array.from(t.children).map(e=>`- ${Array.from(e.childNodes).map(e=>inlineMarkdown(e)).join(``).trim()}`).join(`
`)+`

`;case`OL`:return Array.from(t.children).map((e,t)=>`${t+1}. ${Array.from(e.childNodes).map(e=>inlineMarkdown(e)).join(``).trim()}`).join(`
`)+`

`;case`BR`:return`
`;default:return Array.from(t.childNodes).map(e=>blockMarkdown(e)).join(``)}}function htmlToMarkdown(e){if(typeof document>`u`)return e;let t=document.implementation.createHTMLDocument(`ds-rich-text-markdown`).createElement(`div`);return t.innerHTML=sanitizeRichTextHtml(e),Array.from(t.childNodes).map(e=>blockMarkdown(e)).join(``).replace(/\n{3,}/g,`

`).trim()}function inlineMarkdownToHtml(e){let t=[],n=escapeHtml(e).replace(/`([^`]+)`/g,(e,n)=>{let r=t.length;return t.push(`<code>${n}</code>`),`\uE000${r}\uE001`});return n=n.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(e,t,n)=>isSafeRichTextHref(n)?`<a href="${n}">${t}</a>`:t),n=n.replace(/\*\*([^*]+)\*\*/g,`<strong>$1</strong>`).replace(/__([^_]+)__/g,`<strong>$1</strong>`).replace(/(^|[^*])\*([^*]+)\*/g,`$1<em>$2</em>`).replace(/~~([^~]+)~~/g,`<s>$1</s>`).replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g,`<u>$1</u>`),n.replace(/\uE000(\d+)\uE001/g,(e,n)=>t[Number(n)]??``)}function markdownToHtml(e){let t=e.replace(/\r\n?/g,`
`).split(`
`),n=[],r=[],i=null,a=[],o=[],s=[],c=!1,flushParagraph=()=>{r.length>0&&(n.push(`<p>${inlineMarkdownToHtml(r.join(` `))}</p>`),r=[])},flushList=()=>{i&&a.length>0&&n.push(`<${i}>${a.map(e=>`<li>${inlineMarkdownToHtml(e)}</li>`).join(``)}</${i}>`),i=null,a=[]},flushQuote=()=>{o.length>0&&(n.push(`<blockquote>${o.map(e=>`<p>${inlineMarkdownToHtml(e)}</p>`).join(``)}</blockquote>`),o=[])},flushAll=()=>{flushParagraph(),flushList(),flushQuote()};for(let e of t){if(/^```/.test(e.trim())){c?(n.push(`<pre><code>${escapeHtml(s.join(`
`))}</code></pre>`),s=[],c=!1):(flushAll(),c=!0);continue}if(c){s.push(e);continue}if(e.trim()===``){flushAll();continue}let t=/^(##|###)\s+(.*)$/.exec(e);if(t){flushAll();let e=t[1]===`##`?`h2`:`h3`;n.push(`<${e}>${inlineMarkdownToHtml(t[2].trim())}</${e}>`);continue}let l=/^>\s?(.*)$/.exec(e);if(l){flushParagraph(),flushList(),o.push(l[1]);continue}let u=/^[-*]\s+(.*)$/.exec(e);if(u){flushParagraph(),flushQuote(),i&&i!==`ul`&&flushList(),i=`ul`,a.push(u[1]);continue}let d=/^\d+\.\s+(.*)$/.exec(e);d?(flushParagraph(),flushQuote(),i&&i!==`ol`&&flushList(),i=`ol`,a.push(d[1])):(flushList(),flushQuote(),r.push(e.trim()))}return c&&n.push(`<pre><code>${escapeHtml(s.join(`
`))}</code></pre>`),flushAll(),sanitizeRichTextHtml(n.join(``))}function init_markdown_utils(){return(init_markdown_utils=e((()=>{init_sanitize_utils()})))()}function normalizeRichTextValue(e,t){return typeof e==`string`?t===`markdown`?e:sanitizeRichTextHtml(e):``}function richTextSnapshot(e,t){let n=sanitizeRichTextHtml(e),r=htmlToMarkdown(n),i=(typeof document>`u`?null:document.implementation.createHTMLDocument(`ds-rich-text-text`))?.createElement(`div`);i&&(i.innerHTML=n);let a=(i?.textContent??``).replace(/\s+/g,` `).trim(),o=a?a.split(/\s+/).length:0;return{value:t===`markdown`?r:n,html:n,markdown:r,text:a,wordCount:o,characterCount:a.length}}function valueToEditorHtml(e,t){return t===`markdown`?markdownToHtml(e):sanitizeRichTextHtml(e)}function init_content_utils(){return(init_content_utils=e((()=>{init_markdown_utils(),init_sanitize_utils()})))()}function richTextKeyboardShortcut(e,t){return(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()===`k`?`link`:e.key===`Escape`&&t?`closeLink`:null}function richTextPasteContent(e){let t=e.clipboardData;if(!t)return``;let n=t.getData(`text/html`),r=t.getData(`text/plain`);return n?sanitizeRichTextHtml(n):r?escapeHtml(r).replace(/\n/g,`<br>`):``}function init_input_utils(){return(init_input_utils=e((()=>{init_sanitize_utils()})))()}var A;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWZvb3Rlci9yaWNoLXRleHQtZm9vdGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWZvb3Rlci9yaWNoLXRleHQtZm9vdGVyLmh0bWw=e((()=>{A=`@if (showCounts() || showSource()) {
<div class="ds-rich-text-footer">
    @if (showCounts()) {
    <div class="ds-rich-text-footer__counts">
        <span>{{ wordCount() }} words</span>
        <span aria-hidden="true">·</span>
        <span>{{ charCount() }} characters</span>
    </div>
    } @if (showSource()) {
    <ds-button
        variant="ghost"
        [size]="size()"
        [pressed]="sourceVisible()"
        (clicked)="toggleSource.emit()"
    >
        {{ sourceVisible() ? "Hide HTML" : "View HTML" }}
    </ds-button>
    }
</div>
} @if (showSource() && sourceVisible()) {
<pre class="ds-rich-text-footer__source" aria-label="HTML source">{{ currentHtml() }}</pre>
}
`})))()}var j;function init_rich_text_footer(){return(init_rich_text_footer=e((()=>{j=`:host{min-width:0;display:block}.ds-rich-text-footer{justify-content:space-between;align-items:center;gap:var(--ds-space-3);padding:var(--ds-space-2) var(--ds-space-4);border-top:1px solid var(--ds-color-border);background:var(--ds-color-surface-muted);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);flex-wrap:wrap;display:flex}.ds-rich-text-footer__counts{align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;display:inline-flex}.ds-rich-text-footer__source{max-height:280px;padding:var(--ds-space-4);border-top:1px solid var(--ds-color-border);background:var(--ds-color-surface-sunken);color:var(--ds-color-text);font-family:var(--ds-font-family-mono);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);white-space:pre-wrap;word-break:break-word;margin:0;overflow:auto}`})))()}var M;function init_rich_text_footer$1(){return(init_rich_text_footer$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWZvb3Rlci9yaWNoLXRleHQtZm9vdGVyLmh0bWw(),init_rich_text_footer(),c(),y(),M=class DsRichTextFooter{wordCount=u.required();charCount=u.required();showCounts=u(!0);showSource=u(!1);sourceVisible=u(!1);currentHtml=u.required();size=u(void 0);toggleSource=a();static propDecorators={wordCount:[{type:m,args:[{isSignal:!0,alias:`wordCount`,required:!0}]}],charCount:[{type:m,args:[{isSignal:!0,alias:`charCount`,required:!0}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],showSource:[{type:m,args:[{isSignal:!0,alias:`showSource`,required:!1}]}],sourceVisible:[{type:m,args:[{isSignal:!0,alias:`sourceVisible`,required:!1}]}],currentHtml:[{type:m,args:[{isSignal:!0,alias:`currentHtml`,required:!0}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],toggleSource:[{type:f,args:[`toggleSource`]}]}},M=h([i({selector:`ds-rich-text-footer`,imports:[b],template:A,styles:[j]})],M)})))()}var N;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWxpbmstcG9wb3Zlci9yaWNoLXRleHQtbGluay1wb3BvdmVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWxpbmstcG9wb3Zlci9yaWNoLXRleHQtbGluay1wb3BvdmVyLmh0bWw=e((()=>{N=`<div
    class="ds-rich-text-link-popover"
    role="dialog"
    aria-label="Insert link"
>
    <label [for]="inputId()">Link URL</label>
    <input
        #inputEl
        class="ds-rich-text-link-popover__input"
        type="url"
        [id]="inputId()"
        [value]="value()"
        (input)="onValueChange($event)"
        (keydown)="onKeydown($event)"
        autocomplete="off"
    />
    <div class="ds-rich-text-link-popover__actions">
        <ds-button
            variant="ghost"
            [size]="size()"
            (clicked)="cancel.emit()"
        >
            Cancel
        </ds-button>
        <ds-button
            variant="primary"
            [size]="size()"
            (clicked)="apply.emit()"
        >
            Apply link
        </ds-button>
    </div>
</div>
`})))()}var P;function init_rich_text_link_popover(){return(init_rich_text_link_popover=e((()=>{P=`:host{display:contents}.ds-rich-text-link-popover{top:calc(var(--ds-control-height) + var(--ds-space-6));left:var(--ds-space-5);z-index:var(--ds-z-dropdown);gap:var(--ds-space-2);width:min(320px, 100% - var(--ds-space-7) * 2);padding:var(--ds-space-3);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-md);background:var(--ds-color-surface-raised);box-shadow:var(--ds-shadow-md);flex-direction:column;display:flex;position:absolute}.ds-rich-text-link-popover label{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium)}@media (pointer:coarse){.ds-rich-text-link-popover__input{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-rich-text-link-popover__input{font-size:var(--ds-form-font-size-min)}}.ds-rich-text-link-popover__input{width:100%;min-height:var(--ds-control-height);padding:var(--ds-control-padding-y) var(--ds-control-padding-x);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md)}.ds-rich-text-link-popover__input:focus-visible{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus);outline:none}.ds-rich-text-link-popover__actions{justify-content:flex-end;gap:var(--ds-space-2);flex-wrap:wrap;display:flex}`})))()}var F;function init_rich_text_link_popover$1(){return(init_rich_text_link_popover$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWxpbmstcG9wb3Zlci9yaWNoLXRleHQtbGluay1wb3BvdmVyLmh0bWw(),init_rich_text_link_popover(),c(),y(),F=class DsRichTextLinkPopover{inputRef=s(`inputEl`);value=n(``);size=u(void 0);inputId=u.required();apply=a();cancel=a();constructor(){g(()=>{let e=this.inputRef()?.nativeElement;e?.focus(),e?.select()})}onValueChange(e){this.value.set(e.target.value)}onKeydown(e){e.key===`Enter`?(e.preventDefault(),this.apply.emit()):e.key===`Escape`&&(e.preventDefault(),this.cancel.emit())}static ctorParameters=()=>[];static propDecorators={inputRef:[{type:t,args:[`inputEl`,{isSignal:!0}]}],value:[{type:m,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:f,args:[`valueChange`]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],inputId:[{type:m,args:[{isSignal:!0,alias:`inputId`,required:!0}]}],apply:[{type:f,args:[`apply`]}],cancel:[{type:f,args:[`cancel`]}]}},F=h([i({selector:`ds-rich-text-link-popover`,imports:[b],template:N,styles:[P]}),d(`design:paramtypes`,[])],F)})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LXRvb2xiYXIvcmljaC10ZXh0LXRvb2xiYXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LXRvb2xiYXIvcmljaC10ZXh0LXRvb2xiYXIuaHRtbA=e((()=>{I=`<div
    class="ds-rich-text-toolbar"
    role="toolbar"
    aria-label="Formatting"
>
    @if (hasCommand("undo")) {
    <ds-icon-button
        icon="undo"
        label="Undo"
        [size]="size()"
        [disabled]="disabled()"
        (clicked)="runCommand('undo')"
    />
    } @if (hasCommand("redo")) {
    <ds-icon-button
        icon="redo"
        label="Redo"
        [size]="size()"
        [disabled]="disabled()"
        (clicked)="runCommand('redo')"
    />
    } @if (hasCommand("undo") || hasCommand("redo")) {
    <span class="ds-rich-text-toolbar__divider" aria-hidden="true"></span>
    }
    <label
        class="ds-rich-text-toolbar__sr-only"
        [for]="editorId() + '-block'"
        >Text style</label
    >
    <select
        class="ds-rich-text-toolbar__block-select"
        [id]="editorId() + '-block'"
        [value]="blockTag()"
        [disabled]="disabled()"
        (change)="onBlockChange($event)"
    >
        <option value="p">Paragraph</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="blockquote">Quote</option>
        <option value="pre">Code block</option>
    </select>
    <span class="ds-rich-text-toolbar__divider" aria-hidden="true"></span>
    @if (hasCommand("bold")) {
    <ds-icon-button
        icon="bold"
        label="Bold"
        [size]="size()"
        [pressed]="isPressed('bold')"
        [disabled]="disabled()"
        (clicked)="runCommand('bold')"
    />
    } @if (hasCommand("italic")) {
    <ds-icon-button
        icon="italic"
        label="Italic"
        [size]="size()"
        [pressed]="isPressed('italic')"
        [disabled]="disabled()"
        (clicked)="runCommand('italic')"
    />
    } @if (hasCommand("underline")) {
    <ds-icon-button
        icon="underline"
        label="Underline"
        [size]="size()"
        [pressed]="isPressed('underline')"
        [disabled]="disabled()"
        (clicked)="runCommand('underline')"
    />
    } @if (hasCommand("strikethrough")) {
    <ds-icon-button
        icon="strikethrough"
        label="Strikethrough"
        [size]="size()"
        [pressed]="isPressed('strikethrough')"
        [disabled]="disabled()"
        (clicked)="runCommand('strikethrough')"
    />
    } @if ( hasCommand("bold") || hasCommand("italic") ||
    hasCommand("underline") || hasCommand("strikethrough") ) {
    <span class="ds-rich-text-toolbar__divider" aria-hidden="true"></span>
    } @if (hasCommand("bulletList")) {
    <ds-icon-button
        icon="list-bulleted"
        label="Bulleted list"
        [size]="size()"
        [pressed]="isPressed('bulletList')"
        [disabled]="disabled()"
        (clicked)="runCommand('bulletList')"
    />
    } @if (hasCommand("orderedList")) {
    <ds-icon-button
        icon="list-ordered"
        label="Numbered list"
        [size]="size()"
        [pressed]="isPressed('orderedList')"
        [disabled]="disabled()"
        (clicked)="runCommand('orderedList')"
    />
    } @if (hasCommand("bulletList") || hasCommand("orderedList")) {
    <span class="ds-rich-text-toolbar__divider" aria-hidden="true"></span>
    } @if (hasCommand("link")) {
    <ds-icon-button
        icon="link"
        label="Insert link"
        [size]="size()"
        hasPopup="dialog"
        [expanded]="linkPopoverOpen()"
        [disabled]="disabled()"
        (clicked)="runCommand('link')"
    />
    } @if (hasCommand("removeFormat")) {
    <ds-icon-button
        icon="remove-format"
        label="Clear formatting"
        [size]="size()"
        [disabled]="disabled()"
        (clicked)="runCommand('removeFormat')"
    />
    }
</div>
`})))()}var L;function init_rich_text_toolbar(){return(init_rich_text_toolbar=e((()=>{L=`:host{min-width:0;display:block}.ds-rich-text-toolbar{align-items:center;gap:var(--ds-space-1);padding:var(--ds-space-2) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface-muted);flex-wrap:wrap;display:flex}.ds-rich-text-toolbar__divider{width:1px;height:var(--ds-icon-size-md);margin:0 var(--ds-space-1);background:var(--ds-color-border);flex:none}.ds-rich-text-toolbar__sr-only{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.ds-rich-text-toolbar__block-select{min-height:calc(var(--ds-control-height) + var(--ds-space-2));padding:0 var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-sm);cursor:pointer;line-height:1.2}@media (pointer:coarse){.ds-rich-text-toolbar__block-select{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-rich-text-toolbar__block-select{font-size:var(--ds-form-font-size-min)}}.ds-rich-text-toolbar__block-select:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-rich-text-toolbar__block-select:disabled{opacity:.55;cursor:not-allowed}@media (pointer:coarse){.ds-rich-text-toolbar__block-select{min-height:var(--ds-touch-target-min);font-size:var(--ds-form-font-size-min)}}`})))()}var R;function init_rich_text_toolbar$1(){return(init_rich_text_toolbar$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LXRvb2xiYXIvcmljaC10ZXh0LXRvb2xiYXIuaHRtbA(),init_rich_text_toolbar(),c(),ne(),R=class DsRichTextToolbar{commands=u.required();activeCommands=u.required();blockTag=u.required();size=u(void 0);disabled=u(!1);linkPopoverOpen=u(!1);editorId=u.required();command=a();blockChange=a();commandSet=v(()=>new Set(this.commands()));hasCommand(e){return this.commandSet().has(e)}isPressed(e){return this.activeCommands().has(e)}runCommand(e){this.command.emit(e)}onBlockChange(e){this.blockChange.emit(e.target.value)}static propDecorators={commands:[{type:m,args:[{isSignal:!0,alias:`commands`,required:!0}]}],activeCommands:[{type:m,args:[{isSignal:!0,alias:`activeCommands`,required:!0}]}],blockTag:[{type:m,args:[{isSignal:!0,alias:`blockTag`,required:!0}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:m,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],linkPopoverOpen:[{type:m,args:[{isSignal:!0,alias:`linkPopoverOpen`,required:!1}]}],editorId:[{type:m,args:[{isSignal:!0,alias:`editorId`,required:!0}]}],command:[{type:f,args:[`command`]}],blockChange:[{type:f,args:[`blockChange`]}]}},R=h([i({selector:`ds-rich-text-toolbar`,imports:[re],template:I,styles:[L]})],R)})))()}var z;function init_rich_text_editor_surface$1(){return(init_rich_text_editor_surface$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL2NvbXBvbmVudHMvcmljaC10ZXh0LWVkaXRvci1zdXJmYWNlL3JpY2gtdGV4dC1lZGl0b3Itc3VyZmFjZS5odG1s(),init_rich_text_editor_surface(),c(),init_rich_text_editor_selection(),init_rich_text_editor_constants(),init_commands_utils(),init_content_utils(),init_input_utils(),init_link_utils(),init_selection_utils(),init_rich_text_footer$1(),init_rich_text_link_popover$1(),init_rich_text_toolbar$1(),z=class DsRichTextEditorSurface{host=r(_);destroyRef=r(te);editorRef=s(`editorEl`);selection=new RichTextEditorSelection(()=>this.editorElement());lastSyncedValue=null;lastSyncedFormat=null;value=n(``);format=u(`html`);commands=u(D);placeholder=u(`Start writing...`);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);size=u(void 0);editorId=u.required();linkInputId=u.required();ariaLabel=u(void 0);ariaLabelledBy=u(null);showToolbar=u(!0);showSource=u(!1);showCounts=u(!0);changed=a();focused=a();blurred=a();isEditable=v(()=>!this.disabled()&&!this.readonly());activeCommands=p(new Set);blockTag=p(`p`);wordCount=p(0);charCount=p(0);currentHtml=p(``);linkPopoverOpen=p(!1);linkValue=p(``);sourceVisible=p(!1);constructor(){try{document.execCommand(`defaultParagraphSeparator`,!1,`p`)}catch{}ee(()=>{let e=this.editorElement();if(!e)return;let t=this.value(),n=this.format();if(t===this.lastSyncedValue&&n===this.lastSyncedFormat)return;let r=valueToEditorHtml(t,n);e.innerHTML!==r&&(e.innerHTML=r),this.lastSyncedValue=t,this.lastSyncedFormat=n,this.refreshSnapshot()});let e=this.host.nativeElement.ownerDocument,onSelectionChange=()=>{selectionInEditor(this.editorElement())&&(this.selection.save(),this.updateToolbarState())};e.addEventListener(`selectionchange`,onSelectionChange),this.destroyRef.onDestroy(()=>{e.removeEventListener(`selectionchange`,onSelectionChange)})}onInput(){this.isEditable()&&this.commitFromEditor()}onEditorFocus(e){this.focused.emit(e)}onEditorBlur(e){this.blurred.emit(e)}onEditorKeydown(e){let t=richTextKeyboardShortcut(e,this.linkPopoverOpen());t&&(e.preventDefault(),t===`link`&&this.isEditable()?this.openLinkPopover():t===`closeLink`&&this.closeLinkPopover(!0))}onPaste(e){if(!this.isEditable())return;e.preventDefault();let t=richTextPasteContent(e);t&&(this.selection.restore(),document.execCommand(`insertHTML`,!1,t),this.commitFromEditor())}runCommand(e){this.isEditable()&&(e===`link`?this.openLinkPopover():(this.selection.restore(),executeRichTextCommand(e),this.commitFromEditor()))}onBlockChange(e){this.isEditable()&&(this.selection.restore(),document.execCommand(`formatBlock`,!1,`<${e}>`),this.blockTag.set(e),this.commitFromEditor())}openLinkPopover(){this.isEditable()&&(this.linkValue.set(this.selection.openLink()),this.linkPopoverOpen.set(!0))}closeLinkPopover(e){this.linkPopoverOpen.set(!1),this.linkValue.set(``),e&&this.selection.restore()}applyLink(){let e=normalizeRichTextLinkUrl(this.linkValue());e?(this.linkPopoverOpen.set(!1),this.linkValue.set(``),this.selection.applyLink(e),this.commitFromEditor(),this.editorElement()?.focus()):this.closeLinkPopover(!0)}toggleSource(){let e=!this.sourceVisible();this.sourceVisible.set(e),e&&this.currentHtml.set(this.editorElement()?.innerHTML??``)}editorElement(){return this.editorRef()?.nativeElement??null}refreshSnapshot(){let e=this.editorElement();if(!e)return;let t=richTextSnapshot(e.innerHTML,this.format());this.setSnapshot(t),this.updateToolbarState()}commitFromEditor(){let e=this.editorElement();if(!e)return;let t=richTextSnapshot(e.innerHTML,this.format());this.lastSyncedValue=t.value,this.lastSyncedFormat=this.format(),this.setSnapshot(t),this.value.set(t.value),this.changed.emit(t),this.updateToolbarState()}setSnapshot(e){this.currentHtml.set(e.html),this.wordCount.set(e.wordCount),this.charCount.set(e.characterCount)}updateToolbarState(){let e=this.editorElement();if(!selectionInEditor(e))return;let t=readRichTextToolbarState(e);this.activeCommands.set(t.activeCommands),this.blockTag.set(t.blockTag)}static ctorParameters=()=>[];static propDecorators={editorRef:[{type:t,args:[`editorEl`,{isSignal:!0}]}],value:[{type:m,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:f,args:[`valueChange`]}],format:[{type:m,args:[{isSignal:!0,alias:`format`,required:!1}]}],commands:[{type:m,args:[{isSignal:!0,alias:`commands`,required:!1}]}],placeholder:[{type:m,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],disabled:[{type:m,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:m,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:m,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:m,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],editorId:[{type:m,args:[{isSignal:!0,alias:`editorId`,required:!0}]}],linkInputId:[{type:m,args:[{isSignal:!0,alias:`linkInputId`,required:!0}]}],ariaLabel:[{type:m,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],ariaLabelledBy:[{type:m,args:[{isSignal:!0,alias:`ariaLabelledBy`,required:!1}]}],showToolbar:[{type:m,args:[{isSignal:!0,alias:`showToolbar`,required:!1}]}],showSource:[{type:m,args:[{isSignal:!0,alias:`showSource`,required:!1}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],changed:[{type:f,args:[`changed`]}],focused:[{type:f,args:[`focused`]}],blurred:[{type:f,args:[`blurred`]}]}},z=h([i({selector:`ds-rich-text-editor-surface`,imports:[R,F,M],template:C,styles:[w]}),d(`design:paramtypes`,[])],z)})))()}var B,V;function init_rich_text_editor$1(){return(init_rich_text_editor$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yaWNoLXRleHQtZWRpdG9yL3JpY2gtdGV4dC1lZGl0b3IuaHRtbA(),init_rich_text_editor(),c(),ie(),init_rich_text_editor_surface$1(),init_rich_text_editor_constants(),init_content_utils(),B=0,V=class DsRichTextEditor{fallbackId=`ds-rich-text-editor-${++B}`;formDisabled=p(!1);onChange=()=>void 0;onTouched=()=>void 0;value=n(``);format=u(`html`);commands=u(D);label=u(void 0);hint=u(void 0);error=u(void 0);placeholder=u(`Start writing...`);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);size=u(void 0);id=u(void 0);ariaLabel=u(void 0);showToolbar=u(!0);showSource=u(!1);showCounts=u(!0);changed=a();focused=a();blurred=a();editorId=v(()=>this.id()??`${this.fallbackId}-editor`);labelId=`${this.fallbackId}-label`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;linkInputId=`${this.fallbackId}-link`;isDisabled=v(()=>this.disabled()||this.formDisabled());isInvalid=v(()=>!!this.error()||this.invalid());writeValue(e){this.value.set(normalizeRichTextValue(e,this.format()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onValueChange(e){this.value.set(e)}onChanged(e){this.onChange(e.value),this.onTouched(),this.changed.emit(e)}onFocused(e){this.focused.emit(e)}onBlurred(e){this.onTouched(),this.blurred.emit(e)}static propDecorators={value:[{type:m,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:f,args:[`valueChange`]}],format:[{type:m,args:[{isSignal:!0,alias:`format`,required:!1}]}],commands:[{type:m,args:[{isSignal:!0,alias:`commands`,required:!1}]}],label:[{type:m,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:m,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:m,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:m,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],disabled:[{type:m,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:m,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:m,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:m,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],id:[{type:m,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:m,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],showToolbar:[{type:m,args:[{isSignal:!0,alias:`showToolbar`,required:!1}]}],showSource:[{type:m,args:[{isSignal:!0,alias:`showSource`,required:!1}]}],showCounts:[{type:m,args:[{isSignal:!0,alias:`showCounts`,required:!1}]}],changed:[{type:f,args:[`changed`]}],focused:[{type:f,args:[`focused`]}],blurred:[{type:f,args:[`blurred`]}]}},V=h([i({selector:`ds-rich-text-editor`,imports:[z],providers:[{provide:ae,useExisting:l(()=>V),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[S]})],V)})))()}var H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_rich_text_editor_stories(){return(init_rich_text_editor_stories=e((()=>{init_rich_text_editor$1(),H=`<h2>Q1 release notes</h2><p>Our first quarterly release brings a faster <strong>checkout flow</strong>, a refreshed <a href="#">design system</a>, and new reporting controls.</p><h3>Highlights</h3><ul><li>Reduced checkout latency by <strong>38%</strong> across all regions.</li><li>Added <em>bulk actions</em> to the orders table.</li></ul><blockquote>Teams can now ship widget updates without touching the host shell.</blockquote>`,U=`## Q1 release notes

Our first quarterly release brings a faster **checkout flow**, a refreshed [design system](#), and new reporting controls.

### Highlights

- Reduced checkout latency by **38%** across all regions.
- Added *bulk actions* to the orders table.

> Teams can now ship widget updates without touching the host shell.`,W={title:`Forms/Rich text editor`,parameters:{docs:{description:{component:"`ds-rich-text-editor` from `@design-system/forms` is a contenteditable rich text control with HTML and Markdown formats, a formatting toolbar, link popover, optional source view, and Angular forms support.\n\n### When to use\n\n- Use for long-form formatted content such as descriptions, notes, comments, or messages that need headings, lists, links, and inline formatting.\n\n### When not to use\n\n- Use `ds-input` for single-line text and `ds-composer` for short chat drafts.\n- Do not render untrusted HTML from it without sanitizing in the consuming trust boundary.\n\n### How to use\n\n- Set two-way `value`, `format`, `commands`, `label`, `hint`, `error`, `placeholder`, `showToolbar`, `showSource`, `showCounts`, and form state inputs; listen to `changed`, `focused`, and `blurred`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-rich-text-editor.md"}}},args:{value:H,format:`html`,label:`Release notes`,placeholder:`Start writing...`,showToolbar:!0,showSource:!1,showCounts:!0,disabled:!1,readonly:!1,invalid:!1},argTypes:{format:{control:`inline-radio`,options:[`html`,`markdown`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},value:{control:`text`}},render:e=>({props:{...e},moduleMetadata:{imports:[V]},template:`
            <ds-rich-text-editor
                [(value)]="value"
                [format]="format"
                [label]="label"
                [placeholder]="placeholder"
                [showToolbar]="showToolbar"
                [showSource]="showSource"
                [showCounts]="showCounts"
                [disabled]="disabled"
                [readonly]="readonly"
                [invalid]="invalid"
                [error]="error"
                [size]="size"
            />
        `})},G={},K={args:{format:`markdown`,value:U}},q={args:{showSource:!0}},J={args:{value:``}},Y={args:{disabled:!0}},X={args:{readonly:!0}},Z={args:{invalid:!0,error:`Release notes are required`}},Q={args:{size:`sm`}},$=[`Html`,`Markdown`,`WithSource`,`Empty`,`Disabled`,`Readonly`,`Invalid`,`Compact`],G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    format: "markdown",
    value: MARKDOWN_VALUE
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    showSource: true
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    value: ""
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    invalid: true,
    error: "Release notes are required"
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_rich_text_editor_stories();export{Q as Compact,Y as Disabled,J as Empty,G as Html,Z as Invalid,K as Markdown,X as Readonly,q as WithSource,$ as __namedExportsOrder,W as default};