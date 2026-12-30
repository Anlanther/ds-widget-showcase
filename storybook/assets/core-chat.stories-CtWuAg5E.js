import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$t as t,C as n,Dt as r,Ft as i,G as a,Ht as o,Jt as s,Kt as ee,L as te,M as c,N as ne,Pn as l,Qt as re,Rt as u,Ut as ie,X as ae,Xt as d,Y as oe,Yt as se,Zt as f,bn as ce,c as le,dn as ue,en as p,fn as de,gn as fe,hn as pe,jn as m,kn as h,l as me,ln as he,mn as ge,nn as _e,nt as ve,pn as ye,qt as be,un as xe,wt as g,yn as Se,z as _}from"./angular-platform-BXBICozA.js";import{n as v,t as Ce}from"./timer-tyWVbckF.js";import{n as we,t as Te}from"./dialog-ePVLPbG1.js";import{n as y,t as b}from"./empty-state-BPJFUGCs.js";import{f as x,l as S}from"./iframe-rAEJxsgy.js";import{a as C,i as w,n as T,r as E,t as D}from"./widget-story-host-eacrCU5u.js";import{r as O,t as Ee}from"./widget-content-CrDEItwc.js";import{n as De,t as Oe}from"./chip-H3xVmYh0.js";import{n as ke,t as k}from"./composer-BctsKY9I.js";import{i as Ae,n as je,r as Me,t as Ne}from"./host-command.service-D3S6Y-b7.js";import{n as Pe,t as A}from"./date-service-NmoxZHVv.js";import{i as Fe,n as Ie,r as Le,t as Re}from"./wk-attachment-list-Ds2mvEtP.js";import{n as ze,t as Be}from"./wk-conversation-list-BGoxpnCf.js";import{n as Ve,t as He}from"./wk-message-list-i2G4w5Ly.js";function mergeAll(e){return e===void 0&&(e=1/0),be(pe,e)}function init_mergeAll(){return(init_mergeAll=e((()=>{ee(),fe()})))()}function concatAll(){return mergeAll(1)}function init_concatAll(){return(init_concatAll=e((()=>{init_mergeAll()})))()}function concat(){var e=[...arguments];return concatAll()(d(e,_e(e)))}function init_concat(){return(init_concat=e((()=>{init_concatAll(),p(),f()})))()}function defer(e){return new ye(function(n){t(e()).subscribe(n)})}function init_defer(){return(init_defer=e((()=>{ge(),re()})))()}function ignoreElements(){return de(function(e,t){e.subscribe(he(t,ce))})}function init_ignoreElements(){return(init_ignoreElements=e((()=>{ue(),xe(),Se()})))()}var j;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s=e((()=>{j=`<app-widget-content>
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
                        (regenerateRequested)="onRegenerate($event)"
                        (retryRequested)="onRetry($event)"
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
`})))()}var M;function init_core_chat(){return(init_core_chat=e((()=>{M=`:host{height:100%;min-height:0;display:block}.core-chat{min-width:0;height:100%;min-height:0;container:core-chat/inline-size}.core-chat__layout{gap:var(--ds-space-3);grid-template-columns:minmax(180px,220px) minmax(0,1fr);min-width:0;height:100%;min-height:0;display:grid}.core-chat__history{min-width:0;min-height:0;padding-right:var(--ds-space-3);border-right:1px solid var(--ds-color-border);flex-direction:column;display:flex;overflow:hidden}.core-chat__thread{gap:var(--ds-space-2);flex-direction:column;min-width:0;min-height:0;display:flex}.core-chat__messages{flex:1;min-width:0;min-height:0;overflow:hidden}.core-chat__welcome{flex:1;justify-content:center;align-items:center;min-width:0;min-height:0;display:flex;overflow-y:auto}.core-chat__starters{justify-content:center;gap:var(--ds-space-2);flex-wrap:wrap;display:flex}.core-chat__composer{gap:var(--ds-space-2);flex-direction:column;flex:none;min-width:0;display:flex}.core-chat__file-input{display:none}.core-chat__preview-image{border-radius:var(--ds-radius-md);object-fit:contain;max-width:100%;max-height:60dvh;margin:0 auto;display:block}.core-chat__preview-note{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);margin:0}@container core-chat (width<=560px){.core-chat__layout{grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}.core-chat__history{max-height:180px;padding-right:0;padding-bottom:var(--ds-space-2);border-right:none;border-bottom:1px solid var(--ds-color-border)}}`})))()}function provideWkChatTransport(e){return{provide:N,useExisting:e}}var N;function init_chat_transport(){return(init_chat_transport=e((()=>{c(),N=new r(`WK_CHAT_TRANSPORT`)})))()}var P,F,I;function init_core_chat_constants(){return(init_core_chat_constants=e((()=>{P=[`Summarize the workspace`,`Show a code example`,`Run a tool lookup`,`Trigger a stream error`],F=`New chat`,I=`core-doc-viewer`})))()}function randomInt(e,t){return Math.floor(Math.random()*(t-e+1)+e)}function textDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=2)n.push(t.slice(e,e+2).join(``));return n.map(e=>({type:`text-delta`,delta:e}))}function reasoningDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=3)n.push(t.slice(e,e+3).join(``));return n.map(e=>({type:`reasoning-delta`,delta:e}))}function defaultReply(e,t){let n=e.trim().slice(0,120);return`${t>0?`I received ${t} attachment${t===1?``:`s`} with this prompt.\n\n`:``}Here is a mock streaming reply for **${n}**:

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

Use the tool disclosure above to inspect the call details.`),{type:`done`}]:n.includes(`code`)?[...textDeltas(codeReply()),{type:`done`}]:n.includes(`source`)?[{type:`source`,id:`source-1`,title:`Mock source document`,url:`https://example.com/mock-source-document.pdf`,kind:`pdf`,snippet:`A short excerpt from the mock PDF document that summarizes the key findings.`,page:2,section:`Summary`,publishedAt:`2026-10-04T14:30:00.000Z`},{type:`source`,id:`source-2`,title:`Workspace reference page`,url:`https://example.com/workspace-reference`,kind:`web`,snippet:`Reference documentation for workspace lookup behavior and citation links.`,section:`Citations`,publishedAt:`2026-11-02T08:15:00.000Z`},...textDeltas(`I found two sources for this prompt. They are listed below the reply for reference.`),{type:`done`}]:[...textDeltas(defaultReply(t,r)),{type:`done`}]}function buildChatStreamPlan(e){let t=buildEvents(e),n=randomInt(400,800),r=randomInt(L,R),i=Math.max(120,r-n);return{thinkDelayMs:n,chunkDelayMs:Math.min(90,Math.max(20,Math.round(i/Math.max(1,t.length)))),events:t}}var L,R;function init_mock_chat(){return(init_mock_chat=e((()=>{L=1e3,R=3e3})))()}var z;function init_chat_service(){return(init_chat_service=e((()=>{l(),me(),c(),init_concat(),ie(),init_defer(),f(),init_ignoreElements(),s(),Ce(),init_mock_chat(),z=class ChatService{http=i(le,{optional:!0});requestsState=u(0);requests=this.requestsState.asReadonly();streamReply(e){return defer(()=>{this.requestsState.update(e=>e+1);let t=buildChatStreamPlan(e),n=d(t.events).pipe(o(e=>v(t.chunkDelayMs).pipe(se(()=>e))));return concat(v(t.thinkDelayMs).pipe(ignoreElements()),n)})}resetChat(){this.requestsState.set(0)}},z=h([ve()],z)})))()}var B;function init_core_chat_store(){return(init_core_chat_store=e((()=>{l(),c(),Pe(),init_chat_service(),init_core_chat_constants(),B=class CoreChatStore{chat=i(z);destroyRef=i(g);conversationsState=u([]);activeIdState=u(null);streamingState=u(!1);subscription=null;streamTarget=null;sequence=0;conversationSequence=0;activeId=this.activeIdState.asReadonly();streaming=this.streamingState.asReadonly();conversations=this.conversationsState.asReadonly();activeConversation=_(()=>this.conversationsState().find(e=>e.id===this.activeIdState())??null);activeMessages=_(()=>this.activeConversation()?.messages??[]);summaries=_(()=>this.conversationsState().map(e=>this.toSummary(e)));constructor(){this.destroyRef.onDestroy(()=>{this.subscription?.unsubscribe(),this.subscription=null})}streamReply(e){return this.chat.streamReply(e)}newConversation(){let e=this.activeConversation();e&&e.messages.length===0||this.createConversation(F)}selectConversation(e){e&&e!==this.activeIdState()&&(this.stop(),this.activeIdState.set(e))}send(e,t=[]){let n=e.trim();if(!n||this.streamingState())return;let r=this.activeConversation();r||=this.createConversation(this.titleFrom(n));let i=r.id,a=A.nowISO(),o={id:this.nextMessageId(),role:`user`,content:n,createdAt:a,status:`complete`,...t.length>0?{attachments:t}:{}},s={id:this.nextMessageId(),role:`assistant`,content:``,createdAt:a,status:`streaming`};this.conversationsState.update(e=>e.map(e=>e.id===i?{...e,title:e.title===`New chat`?this.titleFrom(n):e.title,updatedAt:a,messages:[...e.messages,o,s]}:e)),this.beginStream(i,s.id,{prompt:n,conversationId:i,...t.length>0?{attachments:t}:{}})}stop(){let e=this.streamTarget,t=this.subscription;this.subscription=null,this.streamTarget=null,this.streamingState.set(!1),t?.unsubscribe(),e&&this.patchMessage(e.conversationId,e.messageId,e=>e.status===`streaming`?{...e,status:`interrupted`}:e)}regenerate(e){this.rerunAssistantMessage(e)}retry(e){this.rerunAssistantMessage(e)}feedback(e,t){let n=this.activeConversation();n&&this.patchMessage(n.id,e,e=>({...e,feedback:e.feedback===t?void 0:t}))}rerunAssistantMessage(e){let t=this.activeConversation();if(!t||this.streamingState())return;let n=t.messages.findIndex(t=>t.id===e&&t.role===`assistant`);if(n<0)return;let r=[...t.messages.slice(0,n)].reverse().find(e=>e.role===`user`);if(!r)return;let i=A.nowISO(),a=t.messages.slice(0,n+1);this.conversationsState.update(n=>n.map(n=>n.id===t.id?{...n,updatedAt:i,messages:a.map(t=>t.id===e?{id:t.id,role:`assistant`,content:``,createdAt:t.createdAt,status:`streaming`}:t)}:n)),this.beginStream(t.id,e,{prompt:r.content,conversationId:t.id,...r.attachments&&r.attachments.length>0?{attachments:r.attachments}:{}})}createConversation(e){let t=A.nowISO(),n={id:`conv-${++this.conversationSequence}`,title:e,createdAt:t,updatedAt:t,messages:[]};return this.conversationsState.update(e=>[n,...e]),this.activeIdState.set(n.id),n}beginStream(e,t,n){this.streamingState.set(!0),this.streamTarget={conversationId:e,messageId:t},this.subscription=this.streamReply(n).subscribe({next:n=>this.applyEvent(e,t,n),error:()=>this.finishWithStatus(e,t,`error`,`The mock assistant stream failed.`),complete:()=>this.completeStream(e,t)})}applyEvent(e,t,n){switch(n.type){case`text-delta`:this.patchMessage(e,t,e=>({...e,content:e.content+n.delta}));break;case`reasoning-delta`:this.patchMessage(e,t,e=>({...e,reasoning:(e.reasoning??``)+n.delta}));break;case`tool-start`:this.patchMessage(e,t,e=>({...e,toolCalls:[...e.toolCalls??[],{id:n.id,name:n.name,status:`running`}]}));break;case`tool-result`:this.patchMessage(e,t,e=>{let t=e.toolCalls??[],r=t.some(e=>e.id===n.id),i=n.status??`complete`;return{...e,toolCalls:r?t.map(e=>e.id===n.id?{...e,status:i,result:n.result}:e):[...t,{id:n.id,name:n.name,status:i,result:n.result}]}});break;case`source`:this.patchMessage(e,t,e=>{let t=e.sources??[];return t.some(e=>e.id===n.id)?e:{...e,sources:[...t,{id:n.id,title:n.title,...n.url?{url:n.url}:{},...n.kind?{kind:n.kind}:{},...n.snippet?{snippet:n.snippet}:{},...n.page===void 0?{}:{page:n.page},...n.section?{section:n.section}:{},...n.publishedAt?{publishedAt:n.publishedAt}:{}}]}});break;case`done`:this.finishWithStatus(e,t,`complete`);break;case`error`:this.finishWithStatus(e,t,`error`,n.message)}}completeStream(e,t){this.findMessage(e,t)?.status===`streaming`&&this.finishWithStatus(e,t,`complete`)}finishWithStatus(e,t,n,r){let i=this.subscription;this.subscription=null,this.streamTarget=null,this.streamingState.set(!1),i?.unsubscribe(),this.patchMessage(e,t,e=>({...e,status:n,...r===void 0?{}:{error:r}}));let a=A.nowISO();this.conversationsState.update(t=>t.map(t=>t.id===e?{...t,updatedAt:a}:t))}patchMessage(e,t,n){this.conversationsState.update(r=>r.map(r=>r.id===e?{...r,messages:r.messages.map(e=>e.id===t?n(e):e)}:r))}findMessage(e,t){return this.conversationsState().find(t=>t.id===e)?.messages.find(e=>e.id===t)}toSummary(e){let t=e.messages[e.messages.length-1]?.content.replace(/\s+/g,` `).trim().slice(0,80);return{id:e.id,title:e.title,...t?{preview:t}:{},updatedAt:e.updatedAt,testId:`core-chat-conversation-${e.id}`}}nextMessageId(){return`msg-${++this.sequence}`}titleFrom(e){let t=e.replace(/\s+/g,` `).trim();return t.length<=48?t:`${t.slice(0,45)}...`}static ctorParameters=()=>[]},B=h([oe(),m(`design:paramtypes`,[])],B)})))()}var V;function init_core_chat$1(){return(init_core_chat$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(),init_core_chat(),c(),ke(),De(),we(),y(),je(),Ae(),O(),Ie(),ze(),Ve(),Fe(),init_chat_transport(),init_core_chat_constants(),init_core_chat_store(),V=class CoreChat{fileInput=te(`fileInput`);hostCommands=i(Ne);objectUrls=new Set;attachmentSequence=0;host=ne.required();store=i(B);starters=P;formatBytes=Le;messages=this.store.activeMessages;summaries=this.store.summaries;hasMessages=_(()=>this.messages().length>0);draft=u(``);draftAttachments=u([]);previewed=u(null);previewOpen=u(!1);constructor(){i(g).onDestroy(()=>{for(let e of this.objectUrls)URL.revokeObjectURL(e);this.objectUrls.clear()})}onSelectConversation(e){this.store.selectConversation(e)}newConversation(){this.store.newConversation(),this.draftAttachments.set([])}send(e){e.trim()&&(this.store.send(e,this.draftAttachments()),this.draftAttachments.set([]))}sendStarter(e){this.store.send(e)}stop(){this.store.stop()}requestAttach(){this.fileInput()?.nativeElement.click()}onFiles(e){let t=e.target,n=Array.from(t.files??[]);if(n.length===0)return;let r=n.map(e=>{let t;return e.type.startsWith(`image/`)&&typeof URL.createObjectURL==`function`&&(t=URL.createObjectURL(e),this.objectUrls.add(t)),{id:`att-${++this.attachmentSequence}`,name:e.name,size:e.size,...e.type?{kind:e.type}:{},...t?{url:t}:{}}});this.draftAttachments.update(e=>[...e,...r]),t.value=``}removeAttachment(e){let t=this.draftAttachments().find(t=>t.id===e);t?.url&&(URL.revokeObjectURL(t.url),this.objectUrls.delete(t.url)),this.draftAttachments.update(t=>t.filter(t=>t.id!==e))}openPreview(e){this.previewed.set(e),this.previewOpen.set(!0)}onFeedback(e){this.store.feedback(e.messageId,e.feedback)}onRegenerate(e){this.store.regenerate(e)}onRetry(e){this.store.retry(e)}onSourceActivated(e){let t=e.url?.trim();if(!t){this.notify(`This source has no link to open.`);return}if(!this.isSafeSourceUrl(t)){this.notify(`This source link cannot be opened in the viewer.`);return}if(t.length>2048){this.notify(`This source link is too long for the viewer.`);return}let n=this.sourceTitle(e),r=this.hostCommands.execute({type:Me.WidgetDialogOpen,widgetType:I,title:n,context:{url:t,title:n,...e.kind?{kind:e.kind}:{}},size:{width:960,height:720},movable:!0,confirmClose:!1});r.ok||this.notify(r.reason)}notify(e){this.host().onAction({type:`notify`,message:e})}sourceTitle(e){let t=e.title.trim();return t.length<=120?t||`Source`:`${t.slice(0,117)}...`}isSafeSourceUrl(e){try{let t=new URL(e);return t.protocol===`http:`||t.protocol===`https:`}catch{return!1}}static ctorParameters=()=>[];static propDecorators={fileInput:[{type:n,args:[`fileInput`,{isSignal:!0}]}],host:[{type:ae,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=h([a({selector:`app-core-chat`,imports:[Ee,Oe,k,Te,b,Re,Be,He],providers:[B,provideWkChatTransport(B)],template:j,host:{"data-test":`core-chat-root`},styles:[M]}),m(`design:paramtypes`,[])],V)})))()}var H;function init_core_chat_metadata(){return(init_core_chat_metadata=e((()=>{H={type:`core-chat`,name:`Core Chat`,description:`Streams a conversation with a local mock assistant.`,category:`Assistant`,tags:[`core-chat`,`ai`,`chat`,`streaming`],icon:`sparkles`,iconTone:`primary`,defaultCols:8,defaultRows:10,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createCoreChatStoryArgs(e={}){return T(H,e)}var U,W,G;function init_core_chat_mocks(){return(init_core_chat_mocks=e((()=>{w(),init_core_chat_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:760,frameHeight:640},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:560}},G=U().mockName(`core-chat.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_core_chat_stories(){return(init_core_chat_stories=e((()=>{S(),w(),init_core_chat$1(),init_core_chat_metadata(),init_core_chat_mocks(),K={title:`Widgets/Core/Collaboration/Core Chat`,component:V,tags:[`autodocs`],decorators:[x({imports:[D]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createCoreChatStoryArgs(),argTypes:C,render:e=>({props:{component:V,host:E(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createCoreChatStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createCoreChatStoryArgs(W.compact)},X={args:createCoreChatStoryArgs({collapsed:!0})},Z={args:createCoreChatStoryArgs({manageable:!0})},Q={args:createCoreChatStoryArgs(W.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_core_chat_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,K as default};