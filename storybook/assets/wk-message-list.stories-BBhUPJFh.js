import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{At as t,B as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,U as l,dt as u,g as d,j as f,k as p,v as m,w as h}from"./angular-platform-T79an1Ps.js";import{n as g,t as _}from"./wk-message-actions-BiTD7kZo.js";import{n as v,t as y}from"./button-4QWwh3Gi.js";import{n as b,t as x}from"./badge-CCmjI-_t.js";import{n as S,t as ee}from"./avatar-CK5AdiuN.js";import{n as te,r as ne,t as re}from"./banner-DmMkXdy2.js";import{i as C,n as w,r as T,t as E}from"./message-bubble-CnyIWQ5Q.js";import{n as D,t as O}from"./typing-indicator-DrIGLpKF.js";import{n as k,t as A}from"./expansion-panel-C-URg6xe.js";import{n as j,t as M}from"./chip-CdgOjrkO.js";import{n as N,t as P}from"./divider-CTOoPQgN.js";import{n as F,t as I}from"./date-service-BxkwUogO.js";import{n as L,t as ie}from"./wk-attachment-list-D57JrS5W.js";import{n as R,t as z}from"./wk-markdown-Kmytnaf6.js";import{n as B,t as V}from"./wk-scroll-to-bottom-BJ4CPZIp.js";var H;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA=e((()=>{H=`<div class="wk-message-list">
    <div
        #scroll
        class="wk-message-list__scroll"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        tabindex="0"
        [attr.aria-label]="logLabel()"
        [attr.aria-busy]="messages().length > 0 && hasStreaming() ? 'true' : null"
        (scroll)="onScroll()"
    >
        @for (message of messages(); track message.id; let index = $index) {
        @if (showDateDivider(index)) {
        <wk-date-divider [timestamp]="message.createdAt" />
        }
        <article
            class="wk-message-list__item"
            [attr.data-test]="'wkchat-message-' + message.id"
        >
            <ds-message-bubble
                [role]="message.role"
                [status]="status(message)"
                [label]="roleLabel(message)"
            >
                @if (message.role === "assistant") {
                <ds-avatar
                    dsMessageBubbleAvatar
                    [name]="assistantName()"
                    icon="sparkles"
                    tone="primary"
                    size="sm"
                />
                }

                <div class="wk-message-list__body">
                    @if (message.reasoning) {
                    <ds-expansion-panel
                        title="Reasoning"
                        icon="sparkles"
                        variant="flat"
                        size="sm"
                    >
                        <wk-markdown [content]="message.reasoning ?? ''" />
                    </ds-expansion-panel>
                    } @if (message.toolCalls && message.toolCalls.length > 0) {
                    @for (tool of message.toolCalls; track tool.id) {
                    <ds-expansion-panel
                        [title]="toolTitle(tool)"
                        [subtitle]="toolSubtitle(tool)"
                        icon="zap"
                        variant="flat"
                        size="sm"
                    >
                        <p class="wk-message-list__tool-result">
                            {{ tool.result ?? "Running..." }}
                        </p>
                    </ds-expansion-panel>
                    } } @if (message.attachments && message.attachments.length >
                    0) {
                    <wk-attachment-list
                        [attachments]="message.attachments ?? []"
                        [removable]="false"
                        (previewed)="onAttachmentPreview($event)"
                    />
                    } @if (message.content) {
                    <wk-markdown
                        [content]="message.content"
                        [streaming]="message.status === 'streaming'"
                    />
                    } @if (message.status === "streaming") {
                    <div class="wk-message-list__typing">
                        @if (!message.content) {
                        <ds-typing-indicator
                            variant="dots"
                            [label]="typingLabel()"
                        />
                        } @else {
                        <ds-typing-indicator
                            variant="caret"
                            [label]="typingLabel()"
                        />
                        }
                    </div>
                    } @if (message.status === "interrupted") {
                    <div class="wk-message-list__status">
                        <ds-badge
                            variant="warning"
                            icon="minus"
                            size="sm"
                            label="Interrupted"
                        />
                    </div>
                    } @if (message.status === "error") {
                    <ds-banner
                        tone="danger"
                        role="alert"
                        icon="alert-triangle"
                        size="sm"
                    >
                        {{ message.error ?? "The reply failed." }}
                        <ds-button
                            dsBannerAction
                            variant="secondary"
                            size="sm"
                            iconStart="refresh"
                            (clicked)="onRetry(message.id)"
                        >
                            {{ retryLabel() }}
                        </ds-button>
                    </ds-banner>
                    } @if (message.sources && message.sources.length > 0) {
                    <div
                        class="wk-message-list__sources"
                        aria-label="Sources"
                    >
                        @for (source of message.sources; track source.id) {
                        <ds-chip
                            icon="file"
                            size="sm"
                            [label]="source.title"
                            [interactive]="false"
                            [selectable]="false"
                        />
                        }
                    </div>
                    }
                </div>

                @if (showActions() && message.role === "assistant" &&
                message.status !== "streaming" && message.content) {
                <wk-message-actions
                    dsMessageBubbleActions
                    [messageId]="message.id"
                    [content]="message.content"
                    [feedback]="message.feedback"
                    [testId]="'wkchat-actions-' + message.id"
                    (feedbackSelected)="onFeedback(message.id, $event)"
                    (regenerateRequested)="onRegenerate(message.id)"
                />
                }
            </ds-message-bubble>
        </article>
        } @if (messages().length === 0) {
        <p class="wk-message-list__empty">{{ emptyLabel() }}</p>
        }
    </div>

    @if (!atBottom()) {
    <wk-scroll-to-bottom
        testId="wkchat-scroll-bottom"
        [unread]="unread()"
        (jumped)="jumpToLatest()"
    />
    }

    <span
        class="wk-message-list__sr"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        >{{ announcement() }}</span
    >
</div>
`})))()}var U;function init_wk_message_list(){return(init_wk_message_list=e((()=>{U=`:host{min-width:0;height:100%;min-height:0;font-family:var(--ds-font-family);display:block}.wk-message-list{flex-direction:column;min-width:0;height:100%;min-height:0;display:flex;position:relative}.wk-message-list__scroll{gap:var(--ds-space-4);min-width:0;min-height:0;padding:var(--ds-space-2);outline:none;flex-direction:column;flex:1;display:flex;overflow-y:auto}.wk-message-list__scroll:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.wk-message-list__item{min-width:0;display:flex}.wk-message-list__body{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.wk-message-list__typing{min-height:var(--ds-space-5);align-items:center;display:flex}.wk-message-list__status{display:flex}.wk-message-list__sources{gap:var(--ds-space-2);flex-wrap:wrap;min-width:0;display:flex}.wk-message-list__tool-result{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.wk-message-list__empty{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:var(--ds-space-4) 0;text-align:center}.wk-message-list__sr{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}`})))()}var W;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA=e((()=>{W=`<ds-divider [label]="timestamp() | dsDate: format()" />
`})))()}var G;function init_wk_date_divider(){return(init_wk_date_divider=e((()=>{G=`:host{margin:var(--ds-space-2) 0;display:block}`})))()}var K;function init_date_pipe(){return(init_date_pipe=e((()=>{a(),h(),F(),K=class DsDatePipe{transform(e,t=`DDD`,n){return e==null||e===``||!I.isValid(e)?``:I.format(e,t,n)}},K=s([l({name:`dsDate`})],K)})))()}var q;function init_wk_date_divider$1(){return(init_wk_date_divider$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA(),init_wk_date_divider(),h(),N(),init_date_pipe(),q=class WkDateDivider{timestamp=c(void 0);format=c(`DDD`);static propDecorators={timestamp:[{type:n,args:[{isSignal:!0,alias:`timestamp`,required:!1}]}],format:[{type:n,args:[{isSignal:!0,alias:`format`,required:!1}]}]}},q=s([r({selector:`wk-date-divider`,imports:[P,K],template:W,styles:[G]})],q)})))()}var J;function init_wk_message_list$1(){return(init_wk_message_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA(),init_wk_message_list(),h(),F(),k(),j(),S(),b(),ne(),v(),C(),D(),L(),init_wk_date_divider$1(),R(),g(),B(),J=class WkMessageList{scrollRef=p(`scroll`);statuses=new Map;previousCount=0;lastSignature=``;messages=c([]);assistantName=c(`Assistant`);userName=c(`You`);logLabel=c(`Conversation`);typingLabel=c(`Assistant is typing`);retryLabel=c(`Retry`);emptyLabel=c(`No messages yet`);showActions=c(!0);showDateDividers=c(!0);completionAnnouncement=c(`Assistant finished responding.`);interruptedAnnouncement=c(`Response interrupted.`);errorAnnouncement=c(`Assistant response failed.`);testId=c(void 0);feedbackSelected=o();regenerateRequested=o();retryRequested=o();attachmentPreviewed=o();atBottom=u(!0);unread=u(0);announcement=u(``);hasStreaming=f(()=>this.messages().some(e=>e.status===`streaming`));constructor(){m(()=>{let e=this.messages();this.trackAnnouncements(e);let t=e.length,n=e[t-1],r=[t,n?.id??``,n?.content.length??0,n?.reasoning?.length??0,n?.toolCalls?.length??0,n?.sources?.length??0,n?.status??``].join(`|`);if(r===this.lastSignature)return;let i=t-this.previousCount;this.lastSignature=r,this.previousCount=t,i>0&&t>1&&!this.atBottom()&&this.unread.update(e=>e+i),this.atBottom()&&t>0&&this.scrollToEnd()})}onScroll(){let e=this.scrollRef()?.nativeElement;e&&(e.scrollHeight-e.scrollTop-e.clientHeight<=32?(this.atBottom.set(!0),this.unread.set(0)):this.atBottom.set(!1))}jumpToLatest(){this.scrollToEnd()}showDateDivider(e){if(!this.showDateDividers())return!1;let t=this.messages(),n=t[e];if(!n?.createdAt)return!1;if(e===0)return!0;let r=t[e-1];return!r?.createdAt||!I.isSameDay(r.createdAt,n.createdAt)}roleLabel(e){switch(e.role){case`user`:return this.userName();case`assistant`:return this.assistantName();case`system`:return`System`;case`tool`:return`Tool`}}status(e){return e.status??`complete`}toolTitle(e){return`Tool: ${e.name}`}toolSubtitle(e){return e.status}onFeedback(e,t){this.feedbackSelected.emit({messageId:e,feedback:t})}onRegenerate(e){this.regenerateRequested.emit(e)}onRetry(e){this.retryRequested.emit(e)}onAttachmentPreview(e){this.attachmentPreviewed.emit(e)}scrollToEnd(){let e=this.scrollRef()?.nativeElement;e&&(e.scrollTop=e.scrollHeight,this.atBottom.set(!0),this.unread.set(0))}trackAnnouncements(e){let t=new Set;for(let n of e){t.add(n.id);let e=n.status??`complete`;this.statuses.get(n.id)===`streaming`&&e!==`streaming`&&(e===`complete`?this.announcement.set(this.completionAnnouncement()):e===`interrupted`?this.announcement.set(this.interruptedAnnouncement()):e===`error`&&this.announcement.set(this.errorAnnouncement())),this.statuses.set(n.id,e)}for(let e of this.statuses.keys())t.has(e)||this.statuses.delete(e)}static ctorParameters=()=>[];static propDecorators={scrollRef:[{type:d,args:[`scroll`,{isSignal:!0}]}],messages:[{type:n,args:[{isSignal:!0,alias:`messages`,required:!1}]}],assistantName:[{type:n,args:[{isSignal:!0,alias:`assistantName`,required:!1}]}],userName:[{type:n,args:[{isSignal:!0,alias:`userName`,required:!1}]}],logLabel:[{type:n,args:[{isSignal:!0,alias:`logLabel`,required:!1}]}],typingLabel:[{type:n,args:[{isSignal:!0,alias:`typingLabel`,required:!1}]}],retryLabel:[{type:n,args:[{isSignal:!0,alias:`retryLabel`,required:!1}]}],emptyLabel:[{type:n,args:[{isSignal:!0,alias:`emptyLabel`,required:!1}]}],showActions:[{type:n,args:[{isSignal:!0,alias:`showActions`,required:!1}]}],showDateDividers:[{type:n,args:[{isSignal:!0,alias:`showDateDividers`,required:!1}]}],completionAnnouncement:[{type:n,args:[{isSignal:!0,alias:`completionAnnouncement`,required:!1}]}],interruptedAnnouncement:[{type:n,args:[{isSignal:!0,alias:`interruptedAnnouncement`,required:!1}]}],errorAnnouncement:[{type:n,args:[{isSignal:!0,alias:`errorAnnouncement`,required:!1}]}],testId:[{type:n,args:[{isSignal:!0,alias:`testId`,required:!1}]}],feedbackSelected:[{type:i,args:[`feedbackSelected`]}],regenerateRequested:[{type:i,args:[`regenerateRequested`]}],retryRequested:[{type:i,args:[`retryRequested`]}],attachmentPreviewed:[{type:i,args:[`attachmentPreviewed`]}]}},J=s([r({selector:`wk-message-list`,imports:[ee,x,re,te,y,M,A,E,w,T,O,ie,q,z,_,V],template:H,host:{class:`wk-message-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[U]}),t(`design:paramtypes`,[])],J)})))()}var Y,X,Z,Q,$;function init_wk_message_list_stories(){return(init_wk_message_list_stories=e((()=>{init_wk_message_list$1(),Y={title:`Widget Kit/Chat/Message List`,component:J,args:{assistantName:`Assistant`,userName:`You`,logLabel:`Conversation`,showActions:!0,showDateDividers:!0,messages:[{id:`msg-1`,role:`user`,content:`Can you summarize the workspace?`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:"Here is a **mock summary** with a code block:\n\n```ts\nconst ready = true;\n```",createdAt:`2026-12-22T10:15:02.000Z`,status:`complete`,reasoning:`Checking the workspace records before summarizing.`,sources:[{id:`source-1`,title:`Workspace notes`}]}]},render:e=>({props:e,moduleMetadata:{imports:[J]},template:`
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
        `})},X={},Z={args:{messages:[{id:`msg-1`,role:`user`,content:`Stream a reply.`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:`Streaming a partial reply`,createdAt:`2026-12-22T10:15:02.000Z`,status:`streaming`}]}},Q={args:{messages:[{id:`msg-1`,role:`user`,content:`Trigger an error.`,createdAt:`2026-12-22T10:15:00.000Z`,status:`complete`},{id:`msg-2`,role:`assistant`,content:`I started working on a reply`,createdAt:`2026-12-22T10:15:02.000Z`,status:`error`,error:`The mock assistant stream failed.`}]}},$=[`Default`,`Streaming`,`ErrorState`]})))()}init_wk_message_list_stories();export{X as Default,Q as ErrorState,Z as Streaming,$ as __namedExportsOrder,Y as default};