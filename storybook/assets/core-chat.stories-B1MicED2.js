import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$t as t,C as n,Dt as r,Ft as i,G as a,Ht as o,In as s,Jt as ee,Kt as te,L as ne,M as c,N as re,Nn as l,Qt as u,Rt as d,Sn as ie,Ut as ae,X as oe,Xt as se,Y as ce,Yt as le,Zt as ue,_n as de,c as fe,dn as pe,en as me,fn as he,gn as ge,hn as _e,in as ve,jn as f,l as ye,mn as be,nn as xe,nt as Se,pn as Ce,qt as we,tn as Te,vn as Ee,wt as p,xn as De,z as m}from"./angular-platform-DAXuvqrY.js";import{n as h,t as Oe}from"./timer-Bt340lMx.js";import{i as ke,n as Ae,r as je,t as g}from"./never-kv8prp_7.js";import{n as Me,t as Ne}from"./dialog-Cbg1wnC5.js";import{n as Pe,t as Fe}from"./empty-state-M1y48O36.js";import{l as Ie,p as Le,u as _}from"./iframe-Kq0ejUHf.js";import{a as Re,i as v,n as ze,o as Be,r as Ve,s as He,t as Ue}from"./widget-story-host-DLmSyAcn.js";import{r as We,t as Ge}from"./widget-content-lSYKgUfH.js";import{i as Ke,n as qe}from"./widget-story-interactions-DaKHhkuF.js";import{n as Je,t as Ye}from"./chip-CcY9oMuo.js";import{n as Xe,t as Ze}from"./composer-D4AAtuIR.js";import{i as Qe,n as $e,r as et,t as tt}from"./host-command.service-sNTnOWba.js";import{n as nt,t as y}from"./date-service-NmoxZHVv.js";import{i as rt,n as it,r as at,t as ot}from"./wk-attachment-list-qfaIPfTo.js";import{n as st,t as ct}from"./wk-conversation-list-Cx0mzsz-.js";import{n as lt,t as ut}from"./wk-message-list-CAib51qQ.js";function mergeAll(e){return e===void 0&&(e=1/0),we(de,e)}function init_mergeAll(){return(init_mergeAll=e((()=>{te(),Ee()})))()}function concatAll(){return mergeAll(1)}function init_concatAll(){return(init_concatAll=e((()=>{init_mergeAll()})))()}function concat(){var e=[...arguments];return concatAll()(u(e,ve(e)))}function init_concat(){return(init_concat=e((()=>{init_concatAll(),xe(),t()})))()}function defer(e){return new _e(function(t){Te(e()).subscribe(t)})}function init_defer(){return(init_defer=e((()=>{ge(),me()})))()}function ignoreElements(){return be(function(e,t){e.subscribe(pe(t,ie))})}function init_ignoreElements(){return(init_ignoreElements=e((()=>{Ce(),he(),De()})))()}var b;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s=e((()=>{b=`<app-widget-content>
    <div class="core-chat" data-test="core-chat">
        <div class="core-chat__layout">
            <aside class="core-chat__history" data-test="core-chat-history">
                <wk-conversation-list
                    testId="core-chat-conversations"
                    newLabel="New chat"
                    heading="Conversations"
                    [conversations]="summaries()"
                    [activeId]="store.activeId()"
                    (activeIdChange)="onSelectConversation($event)"
                    (created)="newConversation()"
                />
            </aside>

            <section class="core-chat__thread">
                @if (hasMessages()) {
                <div class="core-chat__messages">
                    <wk-message-list
                        testId="core-chat-messages"
                        assistantName="Assistant"
                        userName="You"
                        logLabel="Chat with the assistant"
                        (feedbackSelected)="onFeedback($event)"
                        (regenerateRequested)="onRerun($event)"
                        (retryRequested)="onRerun($event)"
                        (attachmentPreviewed)="openPreview($event)"
                        (sourceActivated)="onSourceActivated($event)"
                        [messages]="messages()"
                    />
                </div>
                } @else {
                <div class="core-chat__welcome" data-test="core-chat-welcome">
                    <ds-empty-state
                        icon="sparkles"
                        tone="primary"
                        heading="How can I help?"
                        description="Ask anything. Replies stream from the local mock endpoint."
                        [fill]="true"
                    >
                        <div class="core-chat__starters">
                            @for (starter of starters; track starter) {
                            <ds-chip
                                size="sm"
                                [label]="starter"
                                [selectable]="false"
                                (activated)="sendStarter(starter)"
                            />
                            }
                        </div>
                    </ds-empty-state>
                </div>
                }

                <div class="core-chat__composer" data-test="core-chat-composer">
                    @if (draftAttachments().length > 0) {
                    <wk-attachment-list
                        testId="core-chat-draft-attachments"
                        [attachments]="draftAttachments()"
                        [removable]="true"
                        (removed)="removeAttachment($event)"
                        (previewed)="openPreview($event)"
                    />
                    }
                    <ds-composer
                        data-test="core-chat-composer-input"
                        placeholder="Message the assistant"
                        ariaLabel="Message the assistant"
                        sendLabel="Send message"
                        stopLabel="Stop generating"
                        attachLabel="Attach files"
                        [value]="draft()"
                        [streaming]="store.streaming()"
                        (valueChange)="draft.set($event)"
                        (submitted)="send($event)"
                        (stopped)="stop()"
                        (attachRequested)="requestAttach()"
                    />
                    <input
                        #fileInput
                        data-test="core-chat-file-input"
                        class="core-chat__file-input"
                        type="file"
                        multiple
                        hidden
                        (change)="onFiles($event)"
                    />
                </div>
            </section>
        </div>
    </div>

    <ds-dialog
        [open]="previewOpen()"
        (openChange)="previewOpen.set($event)"
        [heading]="previewed()?.name ?? 'Attachment'"
        size="md"
    >
        @if (previewed(); as attachment) { @if (attachment.url) {
        <img
            class="core-chat__preview-image"
            [src]="attachment.url"
            [alt]="attachment.name"
        />
        } @else {
        <p class="core-chat__preview-note">
            {{ attachment.name }} ({{ formatBytes(attachment.size) }}) has no
            inline preview.
        </p>
        } }
    </ds-dialog>
</app-widget-content>
`})))()}var x;function init_core_chat(){return(init_core_chat=e((()=>{x=`:host{height:100%;min-height:0;display:block}.core-chat{min-width:0;height:100%;min-height:0;container:core-chat/inline-size}.core-chat__layout{gap:var(--ds-space-3);grid-template-columns:minmax(180px,220px) minmax(0,1fr);min-width:0;height:100%;min-height:0;display:grid}.core-chat__history{min-width:0;min-height:0;padding-right:var(--ds-space-3);border-right:1px solid var(--ds-color-border);flex-direction:column;display:flex;overflow:hidden}.core-chat__thread{gap:var(--ds-space-2);flex-direction:column;min-width:0;min-height:0;display:flex}.core-chat__messages{flex:1;min-width:0;min-height:0;overflow:hidden}.core-chat__welcome{flex:1;justify-content:center;align-items:center;min-width:0;min-height:0;display:flex;overflow-y:auto}.core-chat__starters{justify-content:center;gap:var(--ds-space-2);flex-wrap:wrap;display:flex}.core-chat__composer{gap:var(--ds-space-2);flex-direction:column;flex:none;min-width:0;display:flex}.core-chat__file-input{display:none}.core-chat__preview-image{border-radius:var(--ds-radius-md);object-fit:contain;max-width:100%;max-height:60dvh;margin:0 auto;display:block}.core-chat__preview-note{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);margin:0}@container core-chat (width<=560px){.core-chat__layout{grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}.core-chat__history{max-height:180px;padding-right:0;padding-bottom:var(--ds-space-2);border-right:none;border-bottom:1px solid var(--ds-color-border)}}`})))()}function provideWkChatTransport(e){return{provide:S,useExisting:e}}var S;function init_chat_transport(){return(init_chat_transport=e((()=>{c(),S=new r(`WK_CHAT_TRANSPORT`)})))()}var C,w,T,E;function init_core_chat_constants(){return(init_core_chat_constants=e((()=>{C=[`Summarize the workspace`,`Show a code example`,`Run a tool lookup`,`Trigger a stream error`],w=`New chat`,T=`The mock assistant stream failed.`,E=`core-doc-viewer`})))()}function randomInt(e,t){return Math.floor(Math.random()*(t-e+1)+e)}function textDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=2)n.push(t.slice(e,e+2).join(``));return n.map(e=>({type:`text-delta`,delta:e}))}function reasoningDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=3)n.push(t.slice(e,e+3).join(``));return n.map(e=>({type:`reasoning-delta`,delta:e}))}function defaultReply(e,t){let n=e.trim().slice(0,120);return`${t>0?`I received ${t} attachment${t===1?``:`s`} with this prompt.\n\n`:``}Here is a mock streaming reply for **${n}**:

- Responses stream token by token through \`ChatService.streamReply\`.
- Try a prompt containing \`code\`, \`tools\`, \`source\`, or \`error\` to exercise the other states.
- Stop a reply at any time to keep the partial message with an interrupted marker.

Ask a follow-up when you are ready.`}function codeReply(){return`Here is a small TypeScript helper:

\`\`\`ts
export function add(a: number, b: number): number {
    return a + b;
}
\`\`\`

This reply streams an unclosed fence while it is in flight; the renderer closes it for display and uses the exact text once complete.`}function buildEvents(e){let t=e.prompt,n=t.toLowerCase(),r=e.attachments?.length??0;return n.includes(`error`)?[...textDeltas(`I started working on a reply, but the mock stream `),{type:`error`,message:`The mock assistant stream failed while generating a reply.`}]:n.includes(`tools`)?[...reasoningDeltas(`I will inspect the workspace data first, then summarize the result.`),{type:`tool-start`,id:`tool-1`,name:`workspace.lookup`},{type:`tool-result`,id:`tool-1`,name:`workspace.lookup`,result:`3 matching records found`,status:`complete`},{type:`source`,id:`source-1`,title:`Workspace lookup notes`,url:`https://example.com/workspace-lookup-notes`,kind:`pdf`,snippet:`The workspace lookup returned three matching records across the active client and instrument filters.`,page:4,section:`Lookup results`,publishedAt:`2026-11-18T09:00:00.000Z`},...textDeltas(`The lookup completed and returned **3 matching records**.

Use the tool disclosure above to inspect the call details.`),{type:`done`}]:n.includes(`code`)?[...textDeltas(codeReply()),{type:`done`}]:n.includes(`source`)?[{type:`source`,id:`source-1`,title:`Mock source document`,url:`https://example.com/mock-source-document.pdf`,kind:`pdf`,snippet:`A short excerpt from the mock PDF document that summarizes the key findings.`,page:2,section:`Summary`,publishedAt:`2026-10-04T14:30:00.000Z`},{type:`source`,id:`source-2`,title:`Workspace reference page`,url:`https://example.com/workspace-reference`,kind:`web`,snippet:`Reference documentation for workspace lookup behavior and citation links.`,section:`Citations`,publishedAt:`2026-11-02T08:15:00.000Z`},...textDeltas(`I found two sources for this prompt. They are listed below the reply for reference.`),{type:`done`}]:[...textDeltas(defaultReply(t,r)),{type:`done`}]}function buildChatStreamPlan(e){let t=buildEvents(e),n=randomInt(400,800),r=randomInt(D,O),i=Math.max(120,r-n);return{thinkDelayMs:n,chunkDelayMs:Math.min(90,Math.max(20,Math.round(i/Math.max(1,t.length)))),events:t}}var D,O;function init_mock_chat(){return(init_mock_chat=e((()=>{D=1e3,O=3e3})))()}var k;function init_chat_service(){return(init_chat_service=e((()=>{s(),ye(),c(),init_concat(),ae(),init_defer(),t(),init_ignoreElements(),ee(),Oe(),init_mock_chat(),k=class ChatService{http=i(fe,{optional:!0});requestsState=d(0);requests=this.requestsState.asReadonly();streamReply(e){return defer(()=>{this.requestsState.update(e=>e+1);let t=buildChatStreamPlan(e),n=u(t.events).pipe(o(e=>h(t.chunkDelayMs).pipe(le(()=>e))));return concat(h(t.thinkDelayMs).pipe(ignoreElements()),n)})}resetChat(){this.requestsState.set(0)}},k=f([Se()],k)})))()}function conversationTitleFromPrompt(e){let t=e.replace(/\s+/g,` `).trim();return t.length<=48?t:`${t.slice(0,45)}...`}function summarizeConversation(e){let t=e.messages[e.messages.length-1]?.content.replace(/\s+/g,` `).trim().slice(0,80);return{id:e.id,title:e.title,...t?{preview:t}:{},updatedAt:e.updatedAt,testId:`core-chat-conversation-${e.id}`}}function init_core_chat_conversation_utils(){return(init_core_chat_conversation_utils=e((()=>{init_core_chat_constants()})))()}function createUserMessage(e,t,n,r){return{id:e,role:`user`,content:t,createdAt:n,status:`complete`,...r.length>0?{attachments:r}:{}}}function createStreamingAssistantMessage(e,t){return{id:e,role:`assistant`,content:``,createdAt:t,status:`streaming`}}function restartAssistantMessage(e){return{id:e.id,role:`assistant`,content:``,createdAt:e.createdAt,status:`streaming`}}function applyChatStreamEvent(e,t){switch(t.type){case`text-delta`:return{...e,content:e.content+t.delta};case`reasoning-delta`:return{...e,reasoning:(e.reasoning??``)+t.delta};case`tool-start`:return{...e,toolCalls:[...e.toolCalls??[],{id:t.id,name:t.name,status:`running`}]};case`tool-result`:return applyToolResult(e,t);case`source`:return applySource(e,t);case`done`:case`error`:return e}}function applyToolResult(e,t){let n=e.toolCalls??[],r=t.status??`complete`;return n.some(e=>e.id===t.id)?{...e,toolCalls:n.map(e=>e.id===t.id?{...e,status:r,result:t.result}:e)}:{...e,toolCalls:[...n,{id:t.id,name:t.name,status:r,result:t.result}]}}function applySource(e,t){let n=e.sources??[];return n.some(e=>e.id===t.id)?e:{...e,sources:[...n,toSource(t)]}}function toSource(e){return{id:e.id,title:e.title,...e.url?{url:e.url}:{},...e.kind?{kind:e.kind}:{},...e.snippet?{snippet:e.snippet}:{},...e.page===void 0?{}:{page:e.page},...e.section?{section:e.section}:{},...e.publishedAt?{publishedAt:e.publishedAt}:{}}}function init_core_chat_message_utils(){return(init_core_chat_message_utils=e((()=>{})))()}var A;function init_core_chat_store(){return(init_core_chat_store=e((()=>{s(),c(),nt(),init_chat_service(),init_core_chat_constants(),init_core_chat_conversation_utils(),init_core_chat_message_utils(),A=class CoreChatStore{chat=i(k);destroyRef=i(p);conversationsState=d([],{debugName:`coreChatStore.conversations`});activeIdState=d(null,{debugName:`coreChatStore.activeId`});streamingState=d(!1,{debugName:`coreChatStore.streaming`});subscription=null;streamTarget=null;messageSequence=0;conversationSequence=0;activeId=this.activeIdState.asReadonly();streaming=this.streamingState.asReadonly();activeConversation=m(()=>this.conversationsState().find(e=>e.id===this.activeIdState())??null,{debugName:`coreChatStore.activeConversation`});activeMessages=m(()=>this.activeConversation()?.messages??[],{debugName:`coreChatStore.activeMessages`});summaries=m(()=>this.conversationsState().map(e=>summarizeConversation(e)),{debugName:`coreChatStore.summaries`});constructor(){this.destroyRef.onDestroy(()=>this.stopStream())}streamReply(e){return this.chat.streamReply(e)}newConversation(){let e=this.activeConversation();e&&e.messages.length===0||this.createConversation(w)}selectConversation(e){e&&e!==this.activeIdState()&&(this.stop(),this.activeIdState.set(e))}send(e,t=[]){let n=e.trim();if(!n||this.streamingState())return;let r=this.activeConversation();r||=this.createConversation(conversationTitleFromPrompt(n));let i=r.id,a=y.nowISO(),o=createUserMessage(this.nextMessageId(),n,a,t),s=createStreamingAssistantMessage(this.nextMessageId(),a);this.updateConversation(i,e=>({...e,title:e.title===`New chat`?conversationTitleFromPrompt(n):e.title,updatedAt:a,messages:[...e.messages,o,s]})),this.beginStream(i,s.id,{prompt:n,conversationId:i,...t.length>0?{attachments:t}:{}})}stop(){let e=this.streamTarget;this.stopStream(),e&&this.patchMessage(e.conversationId,e.messageId,e=>e.status===`streaming`?{...e,status:`interrupted`}:e)}rerun(e){let t=this.activeConversation();if(!t||this.streamingState())return;let n=t.messages.findIndex(t=>t.id===e&&t.role===`assistant`);if(n<0)return;let r=[...t.messages.slice(0,n)].reverse().find(e=>e.role===`user`);if(!r)return;let i=y.nowISO(),a=t.messages.slice(0,n+1);this.updateConversation(t.id,t=>({...t,updatedAt:i,messages:a.map(t=>t.id===e?restartAssistantMessage(t):t)})),this.beginStream(t.id,e,{prompt:r.content,conversationId:t.id,...r.attachments&&r.attachments.length>0?{attachments:r.attachments}:{}})}feedback(e,t){let n=this.activeConversation();n&&this.patchMessage(n.id,e,e=>({...e,feedback:e.feedback===t?void 0:t}))}createConversation(e){let t=y.nowISO(),n={id:`conv-${++this.conversationSequence}`,title:e,updatedAt:t,messages:[]};return this.conversationsState.update(e=>[n,...e]),this.activeIdState.set(n.id),n}beginStream(e,t,n){this.streamingState.set(!0),this.streamTarget={conversationId:e,messageId:t},this.subscription=this.streamReply(n).subscribe({next:n=>this.applyEvent(e,t,n),error:()=>this.finishWithStatus(e,t,`error`,T),complete:()=>this.completeStream(e,t)})}applyEvent(e,t,n){switch(n.type){case`done`:this.finishWithStatus(e,t,`complete`);return;case`error`:this.finishWithStatus(e,t,`error`,n.message);return;default:this.patchMessage(e,t,e=>applyChatStreamEvent(e,n))}}completeStream(e,t){this.findMessage(e,t)?.status===`streaming`&&this.finishWithStatus(e,t,`complete`)}finishWithStatus(e,t,n,r){this.stopStream(),this.patchMessage(e,t,e=>({...e,status:n,...r===void 0?{}:{error:r}})),this.touchConversation(e)}stopStream(){let e=this.subscription;this.subscription=null,this.streamTarget=null,this.streamingState.set(!1),e?.unsubscribe()}touchConversation(e){let t=y.nowISO();this.updateConversation(e,e=>({...e,updatedAt:t}))}updateConversation(e,t){this.conversationsState.update(n=>n.map(n=>n.id===e?t(n):n))}patchMessage(e,t,n){this.updateConversation(e,e=>({...e,messages:e.messages.map(e=>e.id===t?n(e):e)}))}findMessage(e,t){return this.conversationsState().find(t=>t.id===e)?.messages.find(e=>e.id===t)}nextMessageId(){return`msg-${++this.messageSequence}`}static ctorParameters=()=>[]},A=f([ce(),l(`design:paramtypes`,[])],A)})))()}var j;function init_core_chat$1(){return(init_core_chat$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(),init_core_chat(),c(),Xe(),Je(),Me(),Pe(),$e(),Qe(),We(),it(),st(),lt(),rt(),init_chat_transport(),init_core_chat_constants(),init_core_chat_store(),j=class CoreChat{fileInput=ne(`fileInput`);hostCommands=i(tt);objectUrls=new Set;attachmentSequence=0;host=re.required();store=i(A);starters=C;formatBytes=at;messages=this.store.activeMessages;summaries=this.store.summaries;hasMessages=m(()=>this.messages().length>0);draft=d(``);draftAttachments=d([]);previewed=d(null);previewOpen=d(!1);constructor(){i(p).onDestroy(()=>{for(let e of this.objectUrls)URL.revokeObjectURL(e);this.objectUrls.clear()})}onSelectConversation(e){this.store.selectConversation(e)}newConversation(){this.store.newConversation(),this.draftAttachments.set([])}send(e){e.trim()&&(this.store.send(e,this.draftAttachments()),this.draftAttachments.set([]))}sendStarter(e){this.store.send(e)}stop(){this.store.stop()}requestAttach(){this.fileInput()?.nativeElement.click()}onFiles(e){let t=e.target,n=Array.from(t.files??[]);if(n.length===0)return;let r=n.map(e=>{let t;return e.type.startsWith(`image/`)&&typeof URL.createObjectURL==`function`&&(t=URL.createObjectURL(e),this.objectUrls.add(t)),{id:`att-${++this.attachmentSequence}`,name:e.name,size:e.size,...e.type?{kind:e.type}:{},...t?{url:t}:{}}});this.draftAttachments.update(e=>[...e,...r]),t.value=``}removeAttachment(e){let t=this.draftAttachments().find(t=>t.id===e);t?.url&&(URL.revokeObjectURL(t.url),this.objectUrls.delete(t.url)),this.draftAttachments.update(t=>t.filter(t=>t.id!==e))}openPreview(e){this.previewed.set(e),this.previewOpen.set(!0)}onFeedback(e){this.store.feedback(e.messageId,e.feedback)}onRerun(e){this.store.rerun(e)}onSourceActivated(e){let t=e.url?.trim();if(!t){this.notify(`This source has no link to open.`);return}if(!this.isSafeSourceUrl(t)){this.notify(`This source link cannot be opened in the viewer.`);return}if(t.length>2048){this.notify(`This source link is too long for the viewer.`);return}let n=this.sourceTitle(e),r=this.hostCommands.execute({type:et.WidgetDialogOpen,widgetType:E,title:n,context:{url:t,title:n,...e.kind?{kind:e.kind}:{}},size:{width:960,height:720},movable:!0,confirmClose:!1});r.ok||this.notify(r.reason)}notify(e){this.host().onAction({type:`notify`,message:e})}sourceTitle(e){let t=e.title.trim();return t.length<=120?t||`Source`:`${t.slice(0,117)}...`}isSafeSourceUrl(e){try{let t=new URL(e);return t.protocol===`http:`||t.protocol===`https:`}catch{return!1}}static ctorParameters=()=>[];static propDecorators={fileInput:[{type:n,args:[`fileInput`,{isSignal:!0}]}],host:[{type:oe,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},j=f([a({selector:`app-core-chat`,imports:[Ge,Ye,Ze,Ne,Fe,ot,ct,ut],providers:[A,provideWkChatTransport(A)],template:b,host:{"data-test":`core-chat-root`},styles:[x]}),l(`design:paramtypes`,[])],j)})))()}var M;function init_core_chat_metadata(){return(init_core_chat_metadata=e((()=>{M={type:`core-chat`,name:`Core Chat`,description:`Streams a conversation with a local mock assistant.`,category:`Assistant`,tags:[`core-chat`,`ai`,`chat`,`streaming`],icon:`sparkles`,iconTone:`primary`,defaultCols:8,defaultRows:10,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var N,dt;function init_core_chat_docs(){return(init_core_chat_docs=e((()=>{N=[{packageName:`@design-system/forms`,className:`DsComposer`,selector:`ds-composer`},{packageName:`@design-system/forms`,className:`DsChip`,selector:`ds-chip`},{packageName:`@design-system/overlays`,className:`DsDialog`,selector:`ds-dialog`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`}],dt=[{name:`CoreChat`,path:`apps/widgets/core/collaboration/core-chat/src/app/core-chat.ts`,purpose:`Widget shell with conversation layout, composer, attachment handling, preview dialog, and host command adaptation.`},{name:`CoreChatStore`,path:`apps/widgets/core/collaboration/core-chat/src/app/state/core-chat.store.ts`,purpose:`Component-provided ChatTransport store owning conversations, streaming subscription, rerun, and feedback.`},{name:`applyChatStreamEvent and message helpers`,path:`apps/widgets/core/collaboration/core-chat/src/app/utils/core-chat-message.utils.ts`,purpose:`Pure helpers creating messages and reducing stream events into assistant messages.`},{name:`conversationTitleFromPrompt and summarizeConversation`,path:`apps/widgets/core/collaboration/core-chat/src/app/utils/core-chat-conversation.utils.ts`,purpose:`Pure helpers trimming conversation titles and building sidebar summaries.`},{name:`WkConversationList`,path:`libs/widget-kit/chat/src/lib/conversation-list/wk-conversation-list.ts`,purpose:`Shared conversation sidebar with selection and new chat actions.`},{name:`WkMessageList`,path:`libs/widget-kit/chat/src/lib/message-list/wk-message-list.ts`,purpose:`Shared thread list composing message bubbles, actions, markdown, sources, and scroll controls.`},{name:`WkMessageActions, WkSourceList, WkMarkdown, WkDateDivider, WkScrollToBottom`,path:`libs/widget-kit/chat/src/lib`,purpose:`Internal chat components rendered inside WkMessageList for feedback, citations, markdown, date dividers, and scrolling.`},{name:`WkAttachmentList`,path:`libs/widget-kit/chat/src/lib/attachment-list/wk-attachment-list.ts`,purpose:`Shared attachment list for draft and message attachments with removal and preview events.`}]})))()}var ft;function init_features_docs(){return(init_features_docs=e((()=>{ft=[`Streaming chat with conversation history, active conversation selection, and welcome starters.`,`Assistant replies stream through ChatService with reasoning, tool calls, markdown, citations, and error states.`,`Stop keeps the partial reply and marks it interrupted; regenerate and retry reuse the preceding prompt.`,`Message feedback toggles between up, down, and unset per message.`,`Composer supports Enter to send, Shift+Enter newline, auto-grow, attachments, image previews, and stop while streaming.`,`Source activation opens core-doc-viewer through a host command with safe URL and title validation.`,`Responsive layout stacks the conversation sidebar above the thread below the 560px container query breakpoint.`]})))()}var pt;function init_host_contract_docs(){return(init_host_contract_docs=e((()=>{pt=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host actions: notify actions report source link validation failures and host command failures through onAction.`,`Host commands: source activation executes HostCommandType.WidgetDialogOpen for core-doc-viewer with url, title, and kind context.`,`Interop: the widget declares no published or subscribed message types; streaming uses ChatService through CoreChatStore.`,`Transport: CoreChatStore implements ChatTransport and provideWkChatTransport so shared chat components render widget state.`]})))()}var mt;function init_story_guide_docs(){return(init_story_guide_docs=e((()=>{mt=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Sidebar stacking, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`A deferred ChatService stream keeps the assistant reply streaming after a starter prompt.`},{name:`LoadingAction`,description:`The pending stream keeps the composer stop control active while sending.`},{name:`MockData`,description:`Fixture conversation started from a starter and rendered with tool, source, and markdown content.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`A failing ChatService stream surfaces the assistant message error state with retry.`},{name:`ActionError`,description:`A stream error event marks the reply failed and exposes retry in the message actions.`}]})))()}var ht;function init_docs(){return(init_docs=e((()=>{He(),init_core_chat_metadata(),init_core_chat_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),ht=Be({metadata:M,features:ft,designSystemComponents:N,customComponents:dt,hostContract:pt,storyGuide:mt})})))()}var gt;function init_fixtures_mocks(){return(init_fixtures_mocks=e((()=>{gt=[{type:`reasoning-delta`,delta:`I will summarize the current workspace widgets and activity.`},{type:`tool-start`,id:`tool-1`,name:`workspace.lookup`},{type:`tool-result`,id:`tool-1`,name:`workspace.lookup`,result:`Core grid, Core chart, and Core filter are placed in the workspace.`,status:`complete`},{type:`source`,id:`source-1`,title:`Workspace lookup notes`,url:`https://example.com/workspace-lookup-notes`,kind:`pdf`,snippet:`The workspace lookup returned three active widgets across the current app.`,page:4,section:`Lookup results`,publishedAt:`2026-11-18T09:00:00.000Z`},{type:`text-delta`,delta:`The workspace currently shows **Core grid**, **Core chart**, and **Core filter**.

`},{type:`text-delta`,delta:`Use the source below to inspect the lookup notes, or ask a follow-up.`},{type:`done`}]})))()}async function playCoreChatSendStarter(e,t=`Summarize the workspace`){await qe(e,t)}function init_play_mocks(){return(init_play_mocks=e((()=>{Ke()})))()}var P,_t,F,vt;function init_spies_mocks(){return(init_spies_mocks=e((()=>{({fn:P}=__STORYBOOK_MODULE_TEST__),_t=P().mockName(`core-chat.host.onAction`),F=P().mockName(`core-chat.frame.onRetry`),vt=P().mockName(`core-chat.chat.streamReply`)})))()}function createChatServiceStub(e){return{requests:()=>0,streamReply:t=>(vt(t),e(t)),resetChat:()=>void 0}}var yt,bt,xt,St,Ct;function init_providers_mocks(){return(init_providers_mocks=e((()=>{init_chat_service(),Ae(),se(),je(),init_fixtures_mocks(),init_spies_mocks(),yt=[{provide:k,useValue:createChatServiceStub(()=>g)}],bt=[{provide:k,useValue:createChatServiceStub(()=>g)}],xt=[{provide:k,useValue:createChatServiceStub(()=>ke(()=>Error(`The mock assistant stream failed.`)))}],St=[{provide:k,useValue:createChatServiceStub(()=>ue({type:`error`,message:`The mock assistant stream failed.`}))}],Ct=[{provide:k,useValue:createChatServiceStub(()=>ue(...gt))}]})))()}function createCoreChatStoryArgs(e={}){return ze(M,e)}var I;function init_story_args_mocks(){return(init_story_args_mocks=e((()=>{v(),init_core_chat_metadata(),I={desktop:{frameWidth:760,frameHeight:640},mockData:{frameWidth:920,frameHeight:680},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:560}}})))()}function init_mocks(){return(init_mocks=e((()=>{init_play_mocks(),init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var wt,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$;function init_core_chat_stories(){return(init_core_chat_stories=e((()=>{Ie(),v(),init_core_chat$1(),init_core_chat_metadata(),init_docs(),init_mocks(),wt={title:`Widgets/Core/Collaboration/Core Chat`,component:j,tags:[`autodocs`],decorators:[Le({imports:[Ue]})],parameters:{layout:`centered`,docs:{description:{component:ht}}},args:createCoreChatStoryArgs(),argTypes:Re,render:e=>({props:{component:j,host:Ve(M,e,{onAction:_t}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},L={},R={args:createCoreChatStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},z={args:createCoreChatStoryArgs(I.compact)},B={args:createCoreChatStoryArgs({collapsed:!0})},V={args:createCoreChatStoryArgs({manageable:!0})},H={args:createCoreChatStoryArgs(I.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},U={args:createCoreChatStoryArgs({loading:!0})},W={args:createCoreChatStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},G={args:createCoreChatStoryArgs({variant:`preview`,loading:!0})},K={args:createCoreChatStoryArgs(I.desktop),decorators:[_({providers:yt})],play:async({canvasElement:e})=>{await playCoreChatSendStarter(e)}},q={args:createCoreChatStoryArgs(I.desktop),decorators:[_({providers:bt})],play:async({canvasElement:e})=>{await playCoreChatSendStarter(e)}},J={args:createCoreChatStoryArgs(I.mockData),decorators:[_({providers:Ct})],play:async({canvasElement:e})=>{await playCoreChatSendStarter(e)}},Y={args:createCoreChatStoryArgs({error:`The assistant service did not respond within the expected time.`,showRetry:!0,onRetry:F})},X={args:createCoreChatStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The assistant service did not respond within the expected time.`,showRetry:!0,onRetry:F})},Z={args:createCoreChatStoryArgs(I.desktop),decorators:[_({providers:xt})],play:async({canvasElement:e})=>{await playCoreChatSendStarter(e)}},Q={args:createCoreChatStoryArgs(I.desktop),decorators:[_({providers:St})],play:async({canvasElement:e})=>{await playCoreChatSendStarter(e)}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`LoadingAction`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`,`ActionError`],L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.compact)
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    collapsed: true
  })
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    manageable: true
  })
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    loading: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: CORE_CHAT_PENDING_CONTENT_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playCoreChatSendStarter(canvasElement);
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: CORE_CHAT_PENDING_ACTION_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playCoreChatSendStarter(canvasElement);
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: CORE_CHAT_FIXTURE_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playCoreChatSendStarter(canvasElement);
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    error: "The assistant service did not respond within the expected time.",
    showRetry: true,
    onRetry: coreChatFrameRetryAction
  })
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The assistant service did not respond within the expected time.",
    showRetry: true,
    onRetry: coreChatFrameRetryAction
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: CORE_CHAT_FAILING_CONTENT_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playCoreChatSendStarter(canvasElement);
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
  decorators: [applicationConfig({
    providers: CORE_CHAT_FAILING_ACTION_PROVIDERS
  })],
  play: async ({
    canvasElement
  }) => {
    await playCoreChatSendStarter(canvasElement);
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_core_chat_stories();export{Q as ActionError,B as Collapsed,z as CompactFrame,Z as ContentError,X as ErrorWindow,Y as ErrorWorkspace,q as LoadingAction,K as LoadingContent,G as LoadingPreview,W as LoadingWindow,U as LoadingWorkspace,V as Manageable,H as MobileViewport,J as MockData,L as ResizableWidgetFrame,R as WindowFrame,$ as __namedExportsOrder,wt as default};