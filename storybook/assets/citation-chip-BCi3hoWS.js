import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,Ft as n,G as r,I as i,L as a,M as o,N as s,Pn as c,Q as l,X as u,g as d,jn as f,jt as p,kn as m,p as h,z as g}from"./angular-platform-BXBICozA.js";import{n as _,t as v}from"./media-query.service-CQ_hyD4p.js";import{n as y,t as b}from"./icon-CqtTqNL5.js";import{n as x,t as S}from"./button-BrZs3S0a.js";import{n as C,r as w,t as T}from"./definition-list-C_6X5JJV.js";import{n as E,t as D}from"./hover-card-Dc7jRnO1.js";var O;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9jaXRhdGlvbi1jaGlwL2NpdGF0aW9uLWNoaXAuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9jaXRhdGlvbi1jaGlwL2NpdGF0aW9uLWNoaXAuaHRtbA=e((()=>{O=`<button
    type="button"
    class="ds-citation-chip"
    [disabled]="disabled()"
    [attr.aria-label]="resolvedAriaLabel()"
    [dsHoverCard]="hoverCardTemplate"
    [dsHoverCardContext]="previewContext()"
    [dsHoverCardDisabled]="disabled() || !hasPreview()"
    [dsHoverCardPlacement]="placement()"
    [dsHoverCardShowDelay]="showDelay()"
    [dsHoverCardHideDelay]="hideDelay()"
    [dsHoverCardLinger]="linger()"
    [dsHoverCardLabel]="resolvedPreviewLabel()"
    [dsHoverCardWidth]="previewWidth()"
    [dsHoverCardMaxHeight]="previewMaxHeight()"
    (click)="onTriggerClick($event)"
>
    @if (markerText()) {
    <span class="ds-citation-chip__marker">{{ markerText() }}</span>
    } @if (icon()) {
    <ds-icon
        class="ds-citation-chip__icon"
        [name]="icon()!"
        size="sm"
        aria-hidden="true"
    />
    }
    <span class="ds-citation-chip__label">{{ label() }}</span>
</button>

<ng-template #hoverCardTemplate>
    @if (previewTemplate(); as customTemplate) {
    <ng-container
        [ngTemplateOutlet]="customTemplate"
        [ngTemplateOutletContext]="previewContext()"
    />
    } @else {
    <div class="ds-citation-chip__preview">
        <header class="ds-citation-chip__preview-header">
            @if (previewIcon(); as iconName) {
            <ds-icon
                class="ds-citation-chip__preview-icon"
                [name]="iconName"
                size="md"
                aria-hidden="true"
            />
            }
            <div class="ds-citation-chip__preview-titles">
                @if (previewKind(); as kind) {
                <span class="ds-citation-chip__kind">{{ kind }}</span>
                }
                <h2 class="ds-citation-chip__preview-title">
                    {{ previewTitle() }}
                </h2>
            </div>
        </header>

        @if (previewText(); as text) {
        <p class="ds-citation-chip__snippet">{{ text }}</p>
        } @if (previewMetadata().length > 0) {
        <ds-definition-list size="sm">
            @for (item of previewMetadata(); track item) {
            <ng-template dsDefinitionItem [label]="item.label">
                {{ item.value }}
            </ng-template>
            }
        </ds-definition-list>
        } @if (coarsePointer()) {
        <footer class="ds-citation-chip__preview-footer">
            <ds-button size="sm" (clicked)="onOpenFromPreview($event)">
                {{ openLabel() }}
            </ds-button>
        </footer>
        }
    </div>
    }
</ng-template>
`})))()}var k;function init_citation_chip(){return(init_citation_chip=e((()=>{k=`:host{max-width:100%;font-family:var(--ds-font-family);display:inline-flex}.ds-citation-chip{color:inherit;font:inherit;text-align:inherit;cursor:pointer;align-items:center;gap:var(--ds-space-1);max-width:100%;min-height:calc(var(--ds-icon-size-sm) + var(--ds-space-2) * 2);padding:0;padding:0 var(--ds-space-3);background:0 0;border:0;margin:0;display:inline-flex}@media (pointer:coarse){.ds-citation-chip{min-height:var(--ds-touch-target-min)}}.ds-citation-chip{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-citation-chip{transition:none}}@media (hover:hover){.ds-citation-chip:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-citation-chip:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-citation-chip:disabled{opacity:.55;cursor:not-allowed}.ds-citation-chip__marker{min-width:calc(var(--ds-size-base) * .75);padding:0 var(--ds-space-1);border-radius:var(--ds-radius-sm);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);flex:none;justify-content:center;align-items:center;line-height:1.2;display:inline-flex}.ds-citation-chip__icon{flex:none}.ds-citation-chip__label{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-citation-chip__preview{gap:var(--ds-space-3);flex-direction:column;min-width:0;display:flex}.ds-citation-chip__preview-header{align-items:flex-start;gap:var(--ds-space-2);min-width:0;display:flex}.ds-citation-chip__preview-icon{margin-top:var(--ds-space-1);color:var(--ds-color-text-muted);flex:none}.ds-citation-chip__preview-titles{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-citation-chip__kind{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.ds-citation-chip__preview-title{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);overflow-wrap:anywhere;margin:0}.ds-citation-chip__snippet{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;white-space:pre-line;margin:0}.ds-citation-chip__preview-footer{justify-content:flex-end;gap:var(--ds-space-2);padding-top:var(--ds-space-3);border-top:1px solid var(--ds-color-border);display:flex}`})))()}var A;function init_citation_chip$1(){return(init_citation_chip$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vb3ZlcmxheXMvc3JjL2xpYi9jaXRhdGlvbi1jaGlwL2NpdGF0aW9uLWNoaXAuaHRtbA(),init_citation_chip(),h(),o(),x(),w(),y(),_(),E(),A=class DsCitationChip{mediaQueries=n(v);hoverCard=a(D);coarsePointer=this.mediaQueries.matches(`(pointer: coarse)`);label=s.required();marker=s(void 0);icon=s(void 0);size=s(void 0);disabled=s(!1);ariaLabel=s(void 0);preview=s(void 0);previewTemplate=s(void 0);placement=s(`bottom-start`);showDelay=s(200);hideDelay=s(120);linger=s(!1);previewWidth=s(void 0);previewMaxHeight=s(void 0);previewLabel=s(void 0);openLabel=s(`Open`);activated=i();hasPreview=g(()=>!!(this.preview()||this.previewTemplate()));markerText=g(()=>{let e=this.marker();return e==null?``:`${e}`.trim()});previewContext=g(()=>({$implicit:this.preview()}));resolvedAriaLabel=g(()=>{if(this.ariaLabel())return this.ariaLabel();let e=this.markerText();return e?`Citation ${e}: ${this.label()}`:this.label()});resolvedPreviewLabel=g(()=>this.previewLabel()??`${this.label()} preview`);previewIcon=g(()=>this.preview()?.icon??this.icon());previewTitle=g(()=>this.preview()?.title??this.label());previewKind=g(()=>this.preview()?.kind);previewText=g(()=>this.preview()?.snippet??this.preview()?.description);previewMetadata=g(()=>this.preview()?.metadata??[]);constructor(){p(()=>{this.disabled()&&this.hoverCard()?.closePreview(`disabled`)})}onTriggerClick(e){this.disabled()||(this.coarsePointer()&&this.hasPreview()&&!this.hoverCard()?.isOpen()?this.hoverCard()?.openPreview(!0):(this.hoverCard()?.closePreview(`action`),this.activated.emit(e)))}onOpenFromPreview(e){this.hoverCard()?.closePreview(`action`),this.activated.emit(e)}static ctorParameters=()=>[];static propDecorators={hoverCard:[{type:t,args:[D,{isSignal:!0}]}],label:[{type:u,args:[{isSignal:!0,alias:`label`,required:!0}]}],marker:[{type:u,args:[{isSignal:!0,alias:`marker`,required:!1}]}],icon:[{type:u,args:[{isSignal:!0,alias:`icon`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:u,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],preview:[{type:u,args:[{isSignal:!0,alias:`preview`,required:!1}]}],previewTemplate:[{type:u,args:[{isSignal:!0,alias:`previewTemplate`,required:!1}]}],placement:[{type:u,args:[{isSignal:!0,alias:`placement`,required:!1}]}],showDelay:[{type:u,args:[{isSignal:!0,alias:`showDelay`,required:!1}]}],hideDelay:[{type:u,args:[{isSignal:!0,alias:`hideDelay`,required:!1}]}],linger:[{type:u,args:[{isSignal:!0,alias:`linger`,required:!1}]}],previewWidth:[{type:u,args:[{isSignal:!0,alias:`previewWidth`,required:!1}]}],previewMaxHeight:[{type:u,args:[{isSignal:!0,alias:`previewMaxHeight`,required:!1}]}],previewLabel:[{type:u,args:[{isSignal:!0,alias:`previewLabel`,required:!1}]}],openLabel:[{type:u,args:[{isSignal:!0,alias:`openLabel`,required:!1}]}],activated:[{type:l,args:[`activated`]}]}},A=m([r({selector:`ds-citation-chip`,imports:[d,S,T,C,b,D],template:O,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[k]}),f(`design:paramtypes`,[])],A)})))()}export{init_citation_chip$1 as n,A as t};