import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{D as t,G as n,K as r,M as i,N as a,Pn as o,X as s,kn as c,x as l,z as u}from"./angular-platform-BXBICozA.js";import{n as d,t as f}from"./icon-tile-DNBXznIt.js";var p;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA=e((()=>{p=`<div class="ds-header">
    @if (icon() && iconPosition() === "start") {
    <ds-icon-tile [icon]="icon()!" [tone]="iconTone()" [scale]="iconScale()" />
    } @if (heading() || subtitle()) {
    <div class="ds-header__titles">
        @if (heading()) { @switch (level()) { @case (1) {
        <h1 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h1>
        } @case (3) {
        <h3 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h3>
        } @case (4) {
        <h4 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h4>
        } @case (5) {
        <h5 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h5>
        } @case (6) {
        <h6 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h6>
        } @default {
        <h2 class="ds-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h2>
        } } } @if (subtitle()) {
        <p class="ds-header__subtitle" [attr.id]="subtitleId() ?? null">
            {{ subtitle() }}
        </p>
        }
    </div>
    } @if (hasAction()) {
    <div class="ds-header__action">
        <ng-content select="[dsHeaderAction]" />
    </div>
    } @if (icon() && iconPosition() === "end") {
    <ds-icon-tile [icon]="icon()!" [tone]="iconTone()" [scale]="iconScale()" />
    }
</div>
`})))()}var m;function init_header(){return(init_header=e((()=>{m=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-header{align-items:flex-start;gap:var(--ds-header-gap,var(--ds-space-3));min-width:0;display:flex}:host([data-align=center]) .ds-header{align-items:center}.ds-header__titles{align-items:stretch;gap:var(--ds-space-1);flex-direction:column;flex:1;min-width:0;display:flex}.ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=sm]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=md]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=xl]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size="2xl"]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-2xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}:host([data-subtitle-size=xs]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}:host([data-subtitle-size=md]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}:host([data-subtitle-size=lg]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-lg);line-height:var(--ds-line-height-normal)}:host([data-truncate=true]) .ds-header__heading,:host([data-truncate=true]) .ds-header__subtitle{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-header__action{align-items:center;gap:var(--ds-space-2);flex:none;margin-inline-start:auto;display:inline-flex}`})))()}var h,g;function init_header$1(){return(init_header$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA(),init_header(),i(),d(),h=class DsHeaderAction{},h=c([r({selector:`[dsHeaderAction]`})],h),g=class DsHeader{action=t(h);heading=a(void 0);headingId=a(void 0);subtitle=a(void 0);subtitleId=a(void 0);level=a(2);headingSize=a(`lg`);subtitleSize=a(`sm`);icon=a(void 0);iconTone=a(`primary`);iconScale=a(`md`);iconPosition=a(`start`);gap=a(3);align=a(`start`);truncate=a(!1);size=a(void 0);hasAction=u(()=>!!this.action());gapCss=u(()=>`var(--ds-space-${this.gap()})`);static propDecorators={action:[{type:l,args:[h,{isSignal:!0}]}],heading:[{type:s,args:[{isSignal:!0,alias:`heading`,required:!1}]}],headingId:[{type:s,args:[{isSignal:!0,alias:`headingId`,required:!1}]}],subtitle:[{type:s,args:[{isSignal:!0,alias:`subtitle`,required:!1}]}],subtitleId:[{type:s,args:[{isSignal:!0,alias:`subtitleId`,required:!1}]}],level:[{type:s,args:[{isSignal:!0,alias:`level`,required:!1}]}],headingSize:[{type:s,args:[{isSignal:!0,alias:`headingSize`,required:!1}]}],subtitleSize:[{type:s,args:[{isSignal:!0,alias:`subtitleSize`,required:!1}]}],icon:[{type:s,args:[{isSignal:!0,alias:`icon`,required:!1}]}],iconTone:[{type:s,args:[{isSignal:!0,alias:`iconTone`,required:!1}]}],iconScale:[{type:s,args:[{isSignal:!0,alias:`iconScale`,required:!1}]}],iconPosition:[{type:s,args:[{isSignal:!0,alias:`iconPosition`,required:!1}]}],gap:[{type:s,args:[{isSignal:!0,alias:`gap`,required:!1}]}],align:[{type:s,args:[{isSignal:!0,alias:`align`,required:!1}]}],truncate:[{type:s,args:[{isSignal:!0,alias:`truncate`,required:!1}]}],size:[{type:s,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},g=c([n({selector:`ds-header`,imports:[f],template:p,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-heading-size]":`headingSize()`,"[attr.data-subtitle-size]":`subtitleSize()`,"[attr.data-align]":`align()`,"[attr.data-icon-position]":`iconPosition()`,"[attr.data-truncate]":`truncate() ? 'true' : null`,"[style.--ds-header-gap]":`gapCss()`},styles:[m]})],g)})))()}export{h as n,init_header$1 as r,g as t};