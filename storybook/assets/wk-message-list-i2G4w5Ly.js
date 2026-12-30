import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,G as n,I as r,L as i,M as a,N as o,Pn as s,Q as c,Rt as l,T as u,X as d,jn as f,kn as p,z as m}from"./angular-platform-BXBICozA.js";import{n as h,t as g}from"./button-BrZs3S0a.js";import{n as _,t as v}from"./badge-guKIGorL.js";import{n as y,t as b}from"./avatar-HMJw67Vu.js";import{n as x,r as S,t as C}from"./banner-CEwREIbz.js";import{i as w,n as T,r as E,t as D}from"./message-bubble-DGK992Bz.js";import{n as O,t as k}from"./typing-indicator-D_1QhtIS.js";import{n as A,t as j}from"./date-service-NmoxZHVv.js";import{n as M,t as N}from"./wk-attachment-list-Ds2mvEtP.js";import{n as P,t as F}from"./divider-BwdD2WDe.js";import{n as I,t as L}from"./date.pipe-BNpr4d2t.js";import{n as R,t as z}from"./wk-markdown-sodE7X5Q.js";import{n as B,t as V}from"./wk-message-actions-DO83PekB.js";import{r as H,t as U}from"./expansion-panel-DniRiat8.js";import{n as W,t as G}from"./wk-scroll-to-bottom-BK3GaUbS.js";import{n as K,t as q}from"./wk-source-list-CdCtgKxS.js";var J;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA=e((()=>{J=`<ds-divider [label]="timestamp() | dsDate: format()" />
`})))()}var Y;function init_wk_date_divider(){return(init_wk_date_divider=e((()=>{Y=`:host{margin:var(--ds-space-2) 0;display:block}`})))()}var X;function init_wk_date_divider$1(){return(init_wk_date_divider$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2RhdGUtZGl2aWRlci93ay1kYXRlLWRpdmlkZXIuaHRtbA(),init_wk_date_divider(),a(),P(),I(),X=class WkDateDivider{timestamp=o(void 0);format=o(`DDD`);static propDecorators={timestamp:[{type:d,args:[{isSignal:!0,alias:`timestamp`,required:!1}]}],format:[{type:d,args:[{isSignal:!0,alias:`format`,required:!1}]}]}},X=p([n({selector:`wk-date-divider`,imports:[F,L],template:J,styles:[Y]})],X)})))()}var Z;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA=e((()=>{Z=`<div class="wk-message-list">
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
        @for (message of messages(); track message.id; let index = $index) { @if
        (showDateDivider(index)) {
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
                    <wk-source-list
                        ariaLabel="Sources"
                        [openLabel]="openSourceLabel()"
                        [sources]="message.sources ?? []"
                        (sourceActivated)="onSourceActivated($event)"
                    />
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
`})))()}var Q;function init_wk_message_list(){return(init_wk_message_list=e((()=>{Q=`:host{min-width:0;height:100%;min-height:0;font-family:var(--ds-font-family);display:block}.wk-message-list{flex-direction:column;min-width:0;height:100%;min-height:0;display:flex;position:relative}.wk-message-list__scroll{gap:var(--ds-space-4);min-width:0;min-height:0;padding:var(--ds-space-2);outline:none;flex-direction:column;flex:1;display:flex;overflow-y:auto}.wk-message-list__scroll:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.wk-message-list__item{min-width:0;display:flex}.wk-message-list__body{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.wk-message-list__typing{min-height:var(--ds-space-5);align-items:center;display:flex}.wk-message-list__status{display:flex}.wk-message-list__tool-result{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}.wk-message-list__empty{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:var(--ds-space-4) 0;text-align:center}.wk-message-list__sr{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}`})))()}var $;function init_wk_message_list$1(){return(init_wk_message_list$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL21lc3NhZ2UtbGlzdC93ay1tZXNzYWdlLWxpc3QuaHRtbA(),init_wk_message_list(),a(),A(),H(),y(),_(),S(),h(),w(),O(),M(),init_wk_date_divider$1(),R(),B(),W(),K(),$=class WkMessageList{scrollRef=i(`scroll`);statuses=new Map;previousCount=0;lastSignature=``;messages=o([]);assistantName=o(`Assistant`);userName=o(`You`);logLabel=o(`Conversation`);typingLabel=o(`Assistant is typing`);retryLabel=o(`Retry`);openSourceLabel=o(`Open source`);emptyLabel=o(`No messages yet`);showActions=o(!0);showDateDividers=o(!0);completionAnnouncement=o(`Assistant finished responding.`);interruptedAnnouncement=o(`Response interrupted.`);errorAnnouncement=o(`Assistant response failed.`);testId=o(void 0);feedbackSelected=r();regenerateRequested=r();retryRequested=r();attachmentPreviewed=r();sourceActivated=r();atBottom=l(!0);unread=l(0);announcement=l(``);hasStreaming=m(()=>this.messages().some(e=>e.status===`streaming`));constructor(){u(()=>{let e=this.messages();this.trackAnnouncements(e);let t=e.length,n=e[t-1],r=[t,n?.id??``,n?.content.length??0,n?.reasoning?.length??0,n?.toolCalls?.length??0,n?.sources?.length??0,n?.status??``].join(`|`);if(r===this.lastSignature)return;let i=t-this.previousCount;this.lastSignature=r,this.previousCount=t,i>0&&t>1&&!this.atBottom()&&this.unread.update(e=>e+i),this.atBottom()&&t>0&&this.scrollToEnd()})}onScroll(){let e=this.scrollRef()?.nativeElement;e&&(e.scrollHeight-e.scrollTop-e.clientHeight<=32?(this.atBottom.set(!0),this.unread.set(0)):this.atBottom.set(!1))}jumpToLatest(){this.scrollToEnd()}showDateDivider(e){if(!this.showDateDividers())return!1;let t=this.messages(),n=t[e];if(!n?.createdAt)return!1;if(e===0)return!0;let r=t[e-1];return!r?.createdAt||!j.isSameDay(r.createdAt,n.createdAt)}roleLabel(e){switch(e.role){case`user`:return this.userName();case`assistant`:return this.assistantName();case`system`:return`System`;case`tool`:return`Tool`}}status(e){return e.status??`complete`}toolTitle(e){return`Tool: ${e.name}`}toolSubtitle(e){return e.status}onFeedback(e,t){this.feedbackSelected.emit({messageId:e,feedback:t})}onRegenerate(e){this.regenerateRequested.emit(e)}onRetry(e){this.retryRequested.emit(e)}onAttachmentPreview(e){this.attachmentPreviewed.emit(e)}onSourceActivated(e){this.sourceActivated.emit(e)}scrollToEnd(){let e=this.scrollRef()?.nativeElement;e&&(e.scrollTop=e.scrollHeight,this.atBottom.set(!0),this.unread.set(0))}trackAnnouncements(e){let t=new Set;for(let n of e){t.add(n.id);let e=n.status??`complete`;this.statuses.get(n.id)===`streaming`&&e!==`streaming`&&(e===`complete`?this.announcement.set(this.completionAnnouncement()):e===`interrupted`?this.announcement.set(this.interruptedAnnouncement()):e===`error`&&this.announcement.set(this.errorAnnouncement())),this.statuses.set(n.id,e)}for(let e of this.statuses.keys())t.has(e)||this.statuses.delete(e)}static ctorParameters=()=>[];static propDecorators={scrollRef:[{type:t,args:[`scroll`,{isSignal:!0}]}],messages:[{type:d,args:[{isSignal:!0,alias:`messages`,required:!1}]}],assistantName:[{type:d,args:[{isSignal:!0,alias:`assistantName`,required:!1}]}],userName:[{type:d,args:[{isSignal:!0,alias:`userName`,required:!1}]}],logLabel:[{type:d,args:[{isSignal:!0,alias:`logLabel`,required:!1}]}],typingLabel:[{type:d,args:[{isSignal:!0,alias:`typingLabel`,required:!1}]}],retryLabel:[{type:d,args:[{isSignal:!0,alias:`retryLabel`,required:!1}]}],openSourceLabel:[{type:d,args:[{isSignal:!0,alias:`openSourceLabel`,required:!1}]}],emptyLabel:[{type:d,args:[{isSignal:!0,alias:`emptyLabel`,required:!1}]}],showActions:[{type:d,args:[{isSignal:!0,alias:`showActions`,required:!1}]}],showDateDividers:[{type:d,args:[{isSignal:!0,alias:`showDateDividers`,required:!1}]}],completionAnnouncement:[{type:d,args:[{isSignal:!0,alias:`completionAnnouncement`,required:!1}]}],interruptedAnnouncement:[{type:d,args:[{isSignal:!0,alias:`interruptedAnnouncement`,required:!1}]}],errorAnnouncement:[{type:d,args:[{isSignal:!0,alias:`errorAnnouncement`,required:!1}]}],testId:[{type:d,args:[{isSignal:!0,alias:`testId`,required:!1}]}],feedbackSelected:[{type:c,args:[`feedbackSelected`]}],regenerateRequested:[{type:c,args:[`regenerateRequested`]}],retryRequested:[{type:c,args:[`retryRequested`]}],attachmentPreviewed:[{type:c,args:[`attachmentPreviewed`]}],sourceActivated:[{type:c,args:[`sourceActivated`]}]}},$=p([n({selector:`wk-message-list`,imports:[b,v,C,x,g,U,D,T,E,k,N,X,z,V,G,q],template:Z,host:{class:`wk-message-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[Q]}),f(`design:paramtypes`,[])],$)})))()}export{init_wk_message_list$1 as n,$ as t};