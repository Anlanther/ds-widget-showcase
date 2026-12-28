import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,T as o,U as s,W as c,j as l,y as u}from"./angular-platform-B6_R1CBT.js";import{n as d,t as f}from"./icon-tile-CVLmwt3C.js";var p;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA=e((()=>{p=`<div class="ds-header">
    @if (icon()) {
    <ds-icon-tile
        [icon]="icon()!"
        [tone]="iconTone()"
        [scale]="iconScale()"
    />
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
    }
</div>
`})))()}var m;function init_header(){return(init_header=e((()=>{m=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-header{align-items:flex-start;gap:var(--ds-header-gap,var(--ds-space-3));min-width:0;display:flex}:host([data-align=center]) .ds-header{align-items:center}.ds-header__titles{align-items:stretch;gap:var(--ds-space-1);flex-direction:column;flex:1;min-width:0;display:flex}.ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=sm]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=md]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size=xl]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-heading-size="2xl"]) .ds-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-2xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}:host([data-subtitle-size=xs]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}:host([data-subtitle-size=md]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}:host([data-subtitle-size=lg]) .ds-header__subtitle{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-lg);line-height:var(--ds-line-height-normal)}:host([data-truncate=true]) .ds-header__heading,:host([data-truncate=true]) .ds-header__subtitle{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-header__action{align-items:center;gap:var(--ds-space-2);flex:none;margin-inline-start:auto;display:inline-flex}`})))()}var h,g;function init_header$1(){return(init_header$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2hlYWRlci9oZWFkZXIuaHRtbA(),init_header(),t(),d(),h=class DsHeaderAction{},h=n([c({selector:`[dsHeaderAction]`})],h),g=class DsHeader{action=o(h);heading=l(void 0);headingId=l(void 0);subtitle=l(void 0);subtitleId=l(void 0);level=l(2);headingSize=l(`lg`);subtitleSize=l(`sm`);icon=l(void 0);iconTone=l(`primary`);iconScale=l(`md`);gap=l(3);align=l(`start`);truncate=l(!1);size=l(void 0);hasAction=i(()=>!!this.action());gapCss=i(()=>`var(--ds-space-${this.gap()})`);static propDecorators={action:[{type:u,args:[h,{isSignal:!0}]}],heading:[{type:r,args:[{isSignal:!0,alias:`heading`,required:!1}]}],headingId:[{type:r,args:[{isSignal:!0,alias:`headingId`,required:!1}]}],subtitle:[{type:r,args:[{isSignal:!0,alias:`subtitle`,required:!1}]}],subtitleId:[{type:r,args:[{isSignal:!0,alias:`subtitleId`,required:!1}]}],level:[{type:r,args:[{isSignal:!0,alias:`level`,required:!1}]}],headingSize:[{type:r,args:[{isSignal:!0,alias:`headingSize`,required:!1}]}],subtitleSize:[{type:r,args:[{isSignal:!0,alias:`subtitleSize`,required:!1}]}],icon:[{type:r,args:[{isSignal:!0,alias:`icon`,required:!1}]}],iconTone:[{type:r,args:[{isSignal:!0,alias:`iconTone`,required:!1}]}],iconScale:[{type:r,args:[{isSignal:!0,alias:`iconScale`,required:!1}]}],gap:[{type:r,args:[{isSignal:!0,alias:`gap`,required:!1}]}],align:[{type:r,args:[{isSignal:!0,alias:`align`,required:!1}]}],truncate:[{type:r,args:[{isSignal:!0,alias:`truncate`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},g=n([s({selector:`ds-header`,imports:[f],template:p,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-heading-size]":`headingSize()`,"[attr.data-subtitle-size]":`subtitleSize()`,"[attr.data-align]":`align()`,"[attr.data-truncate]":`truncate() ? 'true' : null`,"[style.--ds-header-gap]":`gapCss()`},styles:[m]})],g)})))()}export{h as n,init_header$1 as r,g as t};