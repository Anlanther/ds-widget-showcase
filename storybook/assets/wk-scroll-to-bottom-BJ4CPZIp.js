import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,H as r,Nt as i,O as a,Ot as o,T as s,j as c,w as l}from"./angular-platform-T79an1Ps.js";import{n as u,t as d}from"./button-4QWwh3Gi.js";var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3Njcm9sbC10by1ib3R0b20vd2stc2Nyb2xsLXRvLWJvdHRvbS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3Njcm9sbC10by1ib3R0b20vd2stc2Nyb2xsLXRvLWJvdHRvbS5odG1s=e((()=>{f=`<div class="wk-scroll-to-bottom">
    <ds-button
        variant="secondary"
        size="sm"
        iconStart="arrow-down"
        [ariaLabel]="text()"
        (clicked)="jump()"
    >
        {{ text() }}
    </ds-button>
</div>
`})))()}var p;function init_wk_scroll_to_bottom(){return(init_wk_scroll_to_bottom=e((()=>{p=`:host{bottom:var(--ds-space-3);z-index:var(--ds-z-index-dropdown);pointer-events:none;position:absolute;left:50%;transform:translate(-50%)}.wk-scroll-to-bottom{pointer-events:auto}`})))()}var m;function init_wk_scroll_to_bottom$1(){return(init_wk_scroll_to_bottom$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3Njcm9sbC10by1ib3R0b20vd2stc2Nyb2xsLXRvLWJvdHRvbS5odG1s(),init_wk_scroll_to_bottom(),l(),u(),m=class WkScrollToBottom{label=s(`Jump to latest`);unread=s(0);testId=s(void 0);jumped=a();text=c(()=>{let e=this.unread();return e>0?`${this.label()} (${e} new)`:this.label()});jump(){this.jumped.emit()}static propDecorators={label:[{type:t,args:[{isSignal:!0,alias:`label`,required:!1}]}],unread:[{type:t,args:[{isSignal:!0,alias:`unread`,required:!1}]}],testId:[{type:t,args:[{isSignal:!0,alias:`testId`,required:!1}]}],jumped:[{type:r,args:[`jumped`]}]}},m=o([n({selector:`wk-scroll-to-bottom`,imports:[d],template:f,host:{class:`wk-scroll-to-bottom-host`,"[attr.data-test]":`testId() ?? null`},styles:[p]})],m)})))()}export{init_wk_scroll_to_bottom$1 as n,m as t};