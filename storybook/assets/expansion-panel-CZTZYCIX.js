import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{D as t,Dt as n,F as r,Ft as i,G as a,I as o,In as s,K as c,M as l,N as u,Q as d,X as f,jn as p,x as m}from"./angular-platform-DAXuvqrY.js";import{n as h,t as g}from"./icon-Ee1NsuwR.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2V4cGFuc2lvbi1wYW5lbC9leHBhbnNpb24tcGFuZWwuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2V4cGFuc2lvbi1wYW5lbC9leHBhbnNpb24tcGFuZWwuaHRtbA=e((()=>{_=`<section
    class="ds-expansion-panel"
    [attr.data-variant]="variant()"
    [attr.data-expanded]="expanded() ? 'true' : null"
    [attr.data-disabled]="disabled() ? 'true' : null"
>
    <div class="ds-expansion-panel__header">
        <button
            type="button"
            class="ds-expansion-panel__trigger"
            [id]="triggerId"
            [attr.aria-expanded]="expanded()"
            [attr.aria-controls]="contentId"
            [disabled]="disabled()"
            (click)="toggle()"
        >
            @if (icon()) {
                <ds-icon
                    class="ds-expansion-panel__icon"
                    [name]="icon()!"
                    size="sm"
                    aria-hidden="true"
                />
            }
            <span class="ds-expansion-panel__titles">
                <span class="ds-expansion-panel__title">{{ title() }}</span>
                @if (subtitle()) {
                    <span class="ds-expansion-panel__subtitle">
                        {{ subtitle() }}
                    </span>
                }
            </span>
            @if (!hideToggle()) {
                <ds-icon
                    class="ds-expansion-panel__chevron"
                    [class.ds-expansion-panel__chevron--expanded]="expanded()"
                    name="chevron-down"
                    size="sm"
                    aria-hidden="true"
                />
            }
        </button>

        @if (headerAction()) {
            <div class="ds-expansion-panel__action">
                <ng-content select="[dsExpansionPanelAction]" />
            </div>
        }
    </div>

    <div
        class="ds-expansion-panel__content"
        role="region"
        [id]="contentId"
        [attr.aria-labelledby]="triggerId"
        [hidden]="!expanded()"
    >
        <div class="ds-expansion-panel__body">
            <ng-content />
        </div>
    </div>
</section>
`})))()}var v;function init_expansion_panel(){return(init_expansion_panel=e((()=>{v=`:host{font-family:var(--ds-font-family);display:block}.ds-expansion-panel{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);overflow:hidden}.ds-expansion-panel[data-variant=flat]{box-shadow:none;background:0 0;border-color:#0000}.ds-expansion-panel[data-variant=outlined]{border-color:var(--ds-color-border-strong);box-shadow:none}.ds-expansion-panel[data-expanded=true]{border-color:var(--ds-color-primary-border)}.ds-expansion-panel[data-variant=flat][data-expanded=true]{border-color:#0000}.ds-expansion-panel__header{align-items:center;min-width:0;display:flex}.ds-expansion-panel__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-width:0;min-height:calc(var(--ds-control-height) + var(--ds-space-3) * 2);flex:1;display:flex}@media (pointer:coarse){.ds-expansion-panel__trigger{min-height:var(--ds-touch-target-min)}}.ds-expansion-panel__trigger{padding:var(--ds-space-3) var(--ds-space-4);color:inherit;text-align:left;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:none;font-family:inherit}@media (hover:hover){.ds-expansion-panel__trigger:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-expansion-panel__trigger:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-expansion-panel__trigger:disabled{cursor:not-allowed}.ds-expansion-panel[data-disabled=true]{opacity:.55}.ds-expansion-panel__icon{color:var(--ds-color-text-muted);flex:none}.ds-expansion-panel__titles{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-expansion-panel__title{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);line-height:var(--ds-line-height-tight)}.ds-expansion-panel__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-expansion-panel__chevron{color:var(--ds-color-text-subtle);transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none}.ds-expansion-panel__chevron--expanded{transform:rotate(180deg)}.ds-expansion-panel__action{flex:none;align-items:center;padding-inline-end:var(--ds-space-3);display:inline-flex}.ds-expansion-panel__content{border-top:1px solid var(--ds-color-border)}.ds-expansion-panel__content[hidden]{display:none}.ds-expansion-panel__body{padding:var(--ds-space-4);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}@media (prefers-reduced-motion:reduce){.ds-expansion-panel__trigger,.ds-expansion-panel__chevron{transition:none}}`})))()}var y;function init_accordion_token(){return(init_accordion_token=e((()=>{l(),y=new n(`DS_ACCORDION`)})))()}var b,x,S;function init_expansion_panel$1(){return(init_expansion_panel$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2V4cGFuc2lvbi1wYW5lbC9leHBhbnNpb24tcGFuZWwuaHRtbA(),init_expansion_panel(),l(),h(),init_accordion_token(),b=class DsExpansionPanelAction{},b=p([c({selector:`[dsExpansionPanelAction]`})],b),x=0,S=class DsExpansionPanel{accordion=i(y,{optional:!0});fallbackId=`ds-expansion-panel-${++x}`;title=u.required();subtitle=u(void 0);icon=u(void 0);expanded=r(!1);disabled=u(!1);hideToggle=u(!1);variant=u(`default`);size=u(void 0);opened=o();closed=o();toggled=o();triggerId=`${this.fallbackId}-trigger`;contentId=`${this.fallbackId}-content`;headerAction=t(b);toggle(){this.disabled()||this.setExpanded(!this.expanded())}expand(){this.disabled()||this.setExpanded(!0)}collapse(){this.setExpanded(!1)}setExpanded(e){this.expanded()!==e&&(this.expanded.set(e),e?(this.accordion?.onPanelExpanded(this),this.opened.emit()):this.closed.emit(),this.toggled.emit(e))}static propDecorators={title:[{type:f,args:[{isSignal:!0,alias:`title`,required:!0}]}],subtitle:[{type:f,args:[{isSignal:!0,alias:`subtitle`,required:!1}]}],icon:[{type:f,args:[{isSignal:!0,alias:`icon`,required:!1}]}],expanded:[{type:f,args:[{isSignal:!0,alias:`expanded`,required:!1}]},{type:d,args:[`expandedChange`]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],hideToggle:[{type:f,args:[{isSignal:!0,alias:`hideToggle`,required:!1}]}],variant:[{type:f,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],opened:[{type:d,args:[`opened`]}],closed:[{type:d,args:[`closed`]}],toggled:[{type:d,args:[`toggled`]}],headerAction:[{type:m,args:[b,{isSignal:!0}]}]}},S=p([a({selector:`ds-expansion-panel`,imports:[g],template:_,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[v]})],S)})))()}export{init_accordion_token as a,y as i,b as n,init_expansion_panel$1 as r,S as t};