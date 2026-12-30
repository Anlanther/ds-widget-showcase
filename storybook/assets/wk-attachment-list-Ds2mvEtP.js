import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,I as n,M as r,N as i,Pn as a,Q as o,X as s,kn as c}from"./angular-platform-BXBICozA.js";import{n as l,t as u}from"./chip-H3xVmYh0.js";function formatBytes(e){if(!Number.isFinite(e)||e<0)return`0 B`;let t=e,n=0;for(;t>=1024&&n<d.length-1;)t/=1024,n+=1;return`${n===0?Math.round(t):Math.round(t*10)/10} ${d[n]}`}var d;function init_format_bytes(){return(init_format_bytes=e((()=>{d=[`B`,`KB`,`MB`,`GB`]})))()}var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA=e((()=>{f=`@if (attachments().length > 0) {
<ul class="wk-attachment-list" [attr.aria-label]="ariaLabel()">
    @for (attachment of attachments(); track attachment.id) {
    <li class="wk-attachment-list__item">
        <ds-chip
            icon="file"
            size="sm"
            [label]="labelFor(attachment)"
            [selectable]="false"
            [removable]="removable()"
            [removeLabel]="removeLabel()"
            (activated)="preview(attachment)"
            (removed)="remove(attachment.id)"
        />
    </li>
    }
</ul>
}
`})))()}var p;function init_wk_attachment_list(){return(init_wk_attachment_list=e((()=>{p=`:host{min-width:0;display:block}.wk-attachment-list{gap:var(--ds-space-2);flex-wrap:wrap;margin:0;padding:0;list-style:none;display:flex}.wk-attachment-list__item{min-width:0;max-width:100%}`})))()}var m;function init_wk_attachment_list$1(){return(init_wk_attachment_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA(),init_wk_attachment_list(),r(),l(),init_format_bytes(),m=class WkAttachmentList{attachments=i.required();removable=i(!1);ariaLabel=i(`Attachments`);removeLabel=i(`Remove attachment`);testId=i(void 0);removed=n();previewed=n();labelFor(e){return`${e.name} (${formatBytes(e.size)})`}preview(e){this.previewed.emit(e)}remove(e){this.removed.emit(e)}static propDecorators={attachments:[{type:s,args:[{isSignal:!0,alias:`attachments`,required:!0}]}],removable:[{type:s,args:[{isSignal:!0,alias:`removable`,required:!1}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],removeLabel:[{type:s,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],testId:[{type:s,args:[{isSignal:!0,alias:`testId`,required:!1}]}],removed:[{type:o,args:[`removed`]}],previewed:[{type:o,args:[`previewed`]}]}},m=c([t({selector:`wk-attachment-list`,imports:[u],template:f,host:{class:`wk-attachment-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[p]})],m)})))()}export{init_format_bytes as i,init_wk_attachment_list$1 as n,formatBytes as r,m as t};