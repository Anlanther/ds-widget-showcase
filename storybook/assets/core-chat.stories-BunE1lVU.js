import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Bt as n,Dn as r,F as i,Gt as a,It as o,J as s,Jt as c,Kt as ee,L as l,Mn as u,Nt as d,Qt as te,St as f,Tt as ne,U as re,Vt as ie,Wt as ae,Xt as oe,Yt as p,Zt as se,_n as ce,cn as le,dn as ue,en as de,et as fe,fn as pe,j as m,kn as h,ln as me,mn as he,o as ge,pn as _e,q as ve,qt as ye,s as be,sn as xe,un as Se,vn as Ce,x as we}from"./angular-platform-B6_R1CBT.js";import{n as g,t as _}from"./timer-CdUFm75k.js";import{n as v,t as y}from"./dialog-DqyCGUL2.js";import{n as b,t as x}from"./empty-state-DL4YuOya.js";import{f as S,l as C}from"./iframe-BGPT0t2b.js";import{a as w,i as T,n as E,r as D,t as O}from"./widget-story-host-D90pyyFC.js";import{r as k,t as Te}from"./widget-content-phKe3iBJ.js";import{n as Ee,t as De}from"./chip-sNNjxXxN.js";import{n as Oe,t as ke}from"./composer-C5Z4Nsf2.js";import{i as A,n as Ae,r as je,t as Me}from"./wk-attachment-list-BCecaViX.js";import{n as Ne,t as Pe}from"./wk-conversation-list-Bb_ilUsl.js";import{n as Fe,t as j}from"./date-service-NmoxZHVv.js";import{n as Ie,t as Le}from"./wk-message-list-DtXH03AC.js";function mergeAll(e){return e===void 0&&(e=1/0),a(_e,e)}function init_mergeAll(){return(init_mergeAll=e((()=>{ae(),he()})))()}function concatAll(){return mergeAll(1)}function init_concatAll(){return(init_concatAll=e((()=>{init_mergeAll()})))()}function concat(){var e=[...arguments];return concatAll()(c(e,de(e)))}function init_concat(){return(init_concat=e((()=>{init_concatAll(),te(),p()})))()}function defer(e){return new ue(function(t){se(e()).subscribe(t)})}function init_defer(){return(init_defer=e((()=>{pe(),oe()})))()}function ignoreElements(){return Se(function(e,t){e.subscribe(xe(t,Ce))})}function init_ignoreElements(){return(init_ignoreElements=e((()=>{me(),le(),ce()})))()}var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s=e((()=>{M=`<app-widget-content>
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
`})))()}var N;function init_core_chat(){return(init_core_chat=e((()=>{N=`:host{height:100%;min-height:0;display:block}.core-chat{min-width:0;height:100%;min-height:0;container:core-chat/inline-size}.core-chat__layout{gap:var(--ds-space-3);grid-template-columns:minmax(180px,220px) minmax(0,1fr);min-width:0;height:100%;min-height:0;display:grid}.core-chat__history{min-width:0;min-height:0;padding-right:var(--ds-space-3);border-right:1px solid var(--ds-color-border);flex-direction:column;display:flex;overflow:hidden}.core-chat__thread{gap:var(--ds-space-2);flex-direction:column;min-width:0;min-height:0;display:flex}.core-chat__messages{flex:1;min-width:0;min-height:0;overflow:hidden}.core-chat__welcome{flex:1;justify-content:center;align-items:center;min-width:0;min-height:0;display:flex;overflow-y:auto}.core-chat__starters{justify-content:center;gap:var(--ds-space-2);flex-wrap:wrap;display:flex}.core-chat__composer{gap:var(--ds-space-2);flex-direction:column;flex:none;min-width:0;display:flex}.core-chat__file-input{display:none}.core-chat__preview-image{border-radius:var(--ds-radius-md);object-fit:contain;max-width:100%;max-height:60dvh;margin:0 auto;display:block}.core-chat__preview-note{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);margin:0}@container core-chat (width<=560px){.core-chat__layout{grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}.core-chat__history{max-height:180px;padding-right:0;padding-bottom:var(--ds-space-2);border-right:none;border-bottom:1px solid var(--ds-color-border)}}`})))()}function provideWkChatTransport(e){return{provide:P,useExisting:e}}var P;function init_chat_transport(){return(init_chat_transport=e((()=>{t(),P=new ne(`WK_CHAT_TRANSPORT`)})))()}var F,I;function init_core_chat_constants(){return(init_core_chat_constants=e((()=>{F=[`Summarize the workspace`,`Show a code example`,`Run a tool lookup`,`Trigger a stream error`],I=`New chat`})))()}function randomInt(e,t){return Math.floor(Math.random()*(t-e+1)+e)}function textDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=2)n.push(t.slice(e,e+2).join(``));return n.map(e=>({type:`text-delta`,delta:e}))}function reasoningDeltas(e){let t=e.match(/\S+\s*/g)??[e],n=[];for(let e=0;e<t.length;e+=3)n.push(t.slice(e,e+3).join(``));return n.map(e=>({type:`reasoning-delta`,delta:e}))}function defaultReply(e,t){let n=e.trim().slice(0,120);return`${t>0?`I received ${t} attachment${t===1?``:`s`} with this prompt.\n\n`:``}Here is a mock streaming reply for **${n}**:

- Responses stream token by token through \`ChatService.streamReply\`.
- Try a prompt containing \`code\`, \`tools\`, \`source\`, or \`error\` to exercise the other states.
- Stop a reply at any time to keep the partial message with an interrupted marker.

Ask a follow-up when you are ready.`}function codeReply(){return`Here is a small TypeScript helper:

\`\`\`ts
export function add(a: number, b: number): number {
    return a + b;
}
\`\`\`

This reply streams an unclosed fence while it is in flight; the renderer closes it for display and uses the exact text once complete.`}function buildEvents(e){let t=e.prompt,n=t.toLowerCase(),r=e.attachments?.length??0;return n.includes(`error`)?[...textDeltas(`I started working on a reply, but the mock stream `),{type:`error`,message:`The mock assistant stream failed while generating a reply.`}]:n.includes(`tools`)?[...reasoningDeltas(`I will inspect the workspace data first, then summarize the result.`),{type:`tool-start`,id:`tool-1`,name:`workspace.lookup`},{type:`tool-result`,id:`tool-1`,name:`workspace.lookup`,result:`3 matching records found`,status:`complete`},{type:`source`,id:`source-1`,title:`Workspace lookup notes`},...textDeltas(`The lookup completed and returned **3 matching records**.

Use the tool disclosure above to inspect the call details.`),{type:`done`}]:n.includes(`code`)?[...textDeltas(codeReply()),{type:`done`}]:n.includes(`source`)?[{type:`source`,id:`source-1`,title:`Mock source document`},...textDeltas(`I found one source for this prompt. It is listed below the reply for reference.`),{type:`done`}]:[...textDeltas(defaultReply(t,r)),{type:`done`}]}function buildChatStreamPlan(e){let t=buildEvents(e),n=randomInt(400,800),r=randomInt(L,R),i=Math.max(120,r-n);return{thinkDelayMs:n,chunkDelayMs:Math.min(90,Math.max(20,Math.round(i/Math.max(1,t.length)))),events:t}}var L,R;function init_mock_chat(){return(init_mock_chat=e((()=>{L=1e3,R=3e3})))()}var z;function init_chat_service(){return(init_chat_service=e((()=>{u(),be(),t(),init_concat(),ie(),init_defer(),p(),init_ignoreElements(),ee(),_(),init_mock_chat(),z=class ChatService{http=d(ge,{optional:!0});requestsState=o(0);requests=this.requestsState.asReadonly();streamReply(e){return defer(()=>{this.requestsState.update(e=>e+1);let t=buildChatStreamPlan(e),r=c(t.events).pipe(n(e=>g(t.chunkDelayMs).pipe(ye(()=>e))));return concat(g(t.thinkDelayMs).pipe(ignoreElements()),r)})}resetChat(){this.requestsState.set(0)}},z=r([fe()],z)})))()}var B;function init_core_chat_store(){return(init_core_chat_store=e((()=>{u(),t(),Fe(),init_chat_service(),init_core_chat_constants(),B=class CoreChatStore{chat=d(z);destroyRef=d(f);conversationsState=o([]);activeIdState=o(null);streamingState=o(!1);subscription=null;streamTarget=null;sequence=0;conversationSequence=0;activeId=this.activeIdState.asReadonly();streaming=this.streamingState.asReadonly();conversations=this.conversationsState.asReadonly();activeConversation=l(()=>this.conversationsState().find(e=>e.id===this.activeIdState())??null);activeMessages=l(()=>this.activeConversation()?.messages??[]);summaries=l(()=>this.conversationsState().map(e=>this.toSummary(e)));constructor(){this.destroyRef.onDestroy(()=>{this.subscription?.unsubscribe(),this.subscription=null})}streamReply(e){return this.chat.streamReply(e)}newConversation(){let e=this.activeConversation();e&&e.messages.length===0||this.createConversation(I)}selectConversation(e){e&&e!==this.activeIdState()&&(this.stop(),this.activeIdState.set(e))}send(e,t=[]){let n=e.trim();if(!n||this.streamingState())return;let r=this.activeConversation();r||=this.createConversation(this.titleFrom(n));let i=r.id,a=j.nowISO(),o={id:this.nextMessageId(),role:`user`,content:n,createdAt:a,status:`complete`,...t.length>0?{attachments:t}:{}},s={id:this.nextMessageId(),role:`assistant`,content:``,createdAt:a,status:`streaming`};this.conversationsState.update(e=>e.map(e=>e.id===i?{...e,title:e.title===`New chat`?this.titleFrom(n):e.title,updatedAt:a,messages:[...e.messages,o,s]}:e)),this.beginStream(i,s.id,{prompt:n,conversationId:i,...t.length>0?{attachments:t}:{}})}stop(){let e=this.streamTarget,t=this.subscription;this.subscription=null,this.streamTarget=null,this.streamingState.set(!1),t?.unsubscribe(),e&&this.patchMessage(e.conversationId,e.messageId,e=>e.status===`streaming`?{...e,status:`interrupted`}:e)}regenerate(e){this.rerunAssistantMessage(e)}retry(e){this.rerunAssistantMessage(e)}feedback(e,t){let n=this.activeConversation();n&&this.patchMessage(n.id,e,e=>({...e,feedback:e.feedback===t?void 0:t}))}rerunAssistantMessage(e){let t=this.activeConversation();if(!t||this.streamingState())return;let n=t.messages.findIndex(t=>t.id===e&&t.role===`assistant`);if(n<0)return;let r=[...t.messages.slice(0,n)].reverse().find(e=>e.role===`user`);if(!r)return;let i=j.nowISO(),a=t.messages.slice(0,n+1);this.conversationsState.update(n=>n.map(n=>n.id===t.id?{...n,updatedAt:i,messages:a.map(t=>t.id===e?{id:t.id,role:`assistant`,content:``,createdAt:t.createdAt,status:`streaming`}:t)}:n)),this.beginStream(t.id,e,{prompt:r.content,conversationId:t.id,...r.attachments&&r.attachments.length>0?{attachments:r.attachments}:{}})}createConversation(e){let t=j.nowISO(),n={id:`conv-${++this.conversationSequence}`,title:e,createdAt:t,updatedAt:t,messages:[]};return this.conversationsState.update(e=>[n,...e]),this.activeIdState.set(n.id),n}beginStream(e,t,n){this.streamingState.set(!0),this.streamTarget={conversationId:e,messageId:t},this.subscription=this.streamReply(n).subscribe({next:n=>this.applyEvent(e,t,n),error:()=>this.finishWithStatus(e,t,`error`,`The mock assistant stream failed.`),complete:()=>this.completeStream(e,t)})}applyEvent(e,t,n){switch(n.type){case`text-delta`:this.patchMessage(e,t,e=>({...e,content:e.content+n.delta}));break;case`reasoning-delta`:this.patchMessage(e,t,e=>({...e,reasoning:(e.reasoning??``)+n.delta}));break;case`tool-start`:this.patchMessage(e,t,e=>({...e,toolCalls:[...e.toolCalls??[],{id:n.id,name:n.name,status:`running`}]}));break;case`tool-result`:this.patchMessage(e,t,e=>{let t=e.toolCalls??[],r=t.some(e=>e.id===n.id),i=n.status??`complete`;return{...e,toolCalls:r?t.map(e=>e.id===n.id?{...e,status:i,result:n.result}:e):[...t,{id:n.id,name:n.name,status:i,result:n.result}]}});break;case`source`:this.patchMessage(e,t,e=>{let t=e.sources??[];return t.some(e=>e.id===n.id)?e:{...e,sources:[...t,{id:n.id,title:n.title,...n.url?{url:n.url}:{}}]}});break;case`done`:this.finishWithStatus(e,t,`complete`);break;case`error`:this.finishWithStatus(e,t,`error`,n.message)}}completeStream(e,t){this.findMessage(e,t)?.status===`streaming`&&this.finishWithStatus(e,t,`complete`)}finishWithStatus(e,t,n,r){let i=this.subscription;this.subscription=null,this.streamTarget=null,this.streamingState.set(!1),i?.unsubscribe(),this.patchMessage(e,t,e=>({...e,status:n,...r===void 0?{}:{error:r}}));let a=j.nowISO();this.conversationsState.update(t=>t.map(t=>t.id===e?{...t,updatedAt:a}:t))}patchMessage(e,t,n){this.conversationsState.update(r=>r.map(r=>r.id===e?{...r,messages:r.messages.map(e=>e.id===t?n(e):e)}:r))}findMessage(e,t){return this.conversationsState().find(t=>t.id===e)?.messages.find(e=>e.id===t)}toSummary(e){let t=e.messages[e.messages.length-1]?.content.replace(/\s+/g,` `).trim().slice(0,80);return{id:e.id,title:e.title,...t?{preview:t}:{},updatedAt:e.updatedAt,testId:`core-chat-conversation-${e.id}`}}nextMessageId(){return`msg-${++this.sequence}`}titleFrom(e){let t=e.replace(/\s+/g,` `).trim();return t.length<=48?t:`${t.slice(0,45)}...`}static ctorParameters=()=>[]},B=r([ve(),h(`design:paramtypes`,[])],B)})))()}var V;function init_core_chat$1(){return(init_core_chat$1=e((()=>{u(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9jb2xsYWJvcmF0aW9uL2NvcmUtY2hhdC9zcmMvYXBwL2NvcmUtY2hhdC5odG1s(),init_core_chat(),t(),Oe(),Ee(),v(),b(),k(),Ae(),Ne(),Ie(),A(),init_chat_transport(),init_core_chat_constants(),init_core_chat_store(),V=class CoreChat{fileInput=i(`fileInput`);objectUrls=new Set;attachmentSequence=0;host=m.required();store=d(B);starters=F;formatBytes=je;messages=this.store.activeMessages;summaries=this.store.summaries;hasMessages=l(()=>this.messages().length>0);draft=o(``);draftAttachments=o([]);previewed=o(null);previewOpen=o(!1);constructor(){d(f).onDestroy(()=>{for(let e of this.objectUrls)URL.revokeObjectURL(e);this.objectUrls.clear()})}onSelectConversation(e){this.store.selectConversation(e)}newConversation(){this.store.newConversation(),this.draftAttachments.set([])}send(e){e.trim()&&(this.store.send(e,this.draftAttachments()),this.draftAttachments.set([]))}sendStarter(e){this.store.send(e)}stop(){this.store.stop()}requestAttach(){this.fileInput()?.nativeElement.click()}onFiles(e){let t=e.target,n=Array.from(t.files??[]);if(n.length===0)return;let r=n.map(e=>{let t;return e.type.startsWith(`image/`)&&typeof URL.createObjectURL==`function`&&(t=URL.createObjectURL(e),this.objectUrls.add(t)),{id:`att-${++this.attachmentSequence}`,name:e.name,size:e.size,...e.type?{kind:e.type}:{},...t?{url:t}:{}}});this.draftAttachments.update(e=>[...e,...r]),t.value=``}removeAttachment(e){let t=this.draftAttachments().find(t=>t.id===e);t?.url&&(URL.revokeObjectURL(t.url),this.objectUrls.delete(t.url)),this.draftAttachments.update(t=>t.filter(t=>t.id!==e))}openPreview(e){this.previewed.set(e),this.previewOpen.set(!0)}onFeedback(e){this.store.feedback(e.messageId,e.feedback)}onRegenerate(e){this.store.regenerate(e)}onRetry(e){this.store.retry(e)}static ctorParameters=()=>[];static propDecorators={fileInput:[{type:we,args:[`fileInput`,{isSignal:!0}]}],host:[{type:s,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},V=r([re({selector:`app-core-chat`,imports:[Te,De,ke,y,x,Me,Pe,Le],providers:[B,provideWkChatTransport(B)],template:M,host:{"data-test":`core-chat-root`},styles:[N]}),h(`design:paramtypes`,[])],V)})))()}var H;function init_core_chat_metadata(){return(init_core_chat_metadata=e((()=>{H={type:`core-chat`,name:`Core Chat`,description:`Streams a conversation with a local mock assistant.`,category:`Assistant`,tags:[`core-chat`,`ai`,`chat`,`streaming`],icon:`sparkles`,iconTone:`primary`,defaultCols:8,defaultRows:10,publishes:[],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createCoreChatStoryArgs(e={}){return E(H,e)}var U,W,G;function init_core_chat_mocks(){return(init_core_chat_mocks=e((()=>{T(),init_core_chat_metadata(),{fn:U}=__STORYBOOK_MODULE_TEST__,W={desktop:{frameWidth:760,frameHeight:640},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:560}},G=U().mockName(`core-chat.host.onAction`)})))()}var K,q,J,Y,X,Z,Q,$;function init_core_chat_stories(){return(init_core_chat_stories=e((()=>{C(),T(),init_core_chat$1(),init_core_chat_metadata(),init_core_chat_mocks(),K={title:`Widgets/Core/Collaboration/Core Chat`,component:V,tags:[`autodocs`],decorators:[S({imports:[O]})],parameters:{layout:`centered`,docs:{description:{component:H.description}}},args:createCoreChatStoryArgs(),argTypes:w,render:e=>({props:{component:V,host:D(H,e,{onAction:G}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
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