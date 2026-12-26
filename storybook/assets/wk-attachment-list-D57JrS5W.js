import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,H as r,Nt as i,O as a,Ot as o,T as s,w as c}from"./angular-platform-T79an1Ps.js";import{n as l,t as u}from"./chip-CdgOjrkO.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA=e((()=>{d=`@if (attachments().length > 0) {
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
`})))()}var f;function init_wk_attachment_list(){return(init_wk_attachment_list=e((()=>{f=`:host{min-width:0;display:block}.wk-attachment-list{gap:var(--ds-space-2);flex-wrap:wrap;margin:0;padding:0;list-style:none;display:flex}.wk-attachment-list__item{min-width:0;max-width:100%}`})))()}function formatBytes(e){if(!Number.isFinite(e)||e<0)return`0 B`;let t=e,n=0;for(;t>=1024&&n<p.length-1;)t/=1024,n+=1;return`${n===0?Math.round(t):Math.round(t*10)/10} ${p[n]}`}var p;function init_format_bytes(){return(init_format_bytes=e((()=>{p=[`B`,`KB`,`MB`,`GB`]})))()}var m;function init_wk_attachment_list$1(){return(init_wk_attachment_list$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL2F0dGFjaG1lbnQtbGlzdC93ay1hdHRhY2htZW50LWxpc3QuaHRtbA(),init_wk_attachment_list(),c(),l(),init_format_bytes(),m=class WkAttachmentList{attachments=s.required();removable=s(!1);ariaLabel=s(`Attachments`);removeLabel=s(`Remove attachment`);testId=s(void 0);removed=a();previewed=a();labelFor(e){return`${e.name} (${formatBytes(e.size)})`}preview(e){this.previewed.emit(e)}remove(e){this.removed.emit(e)}static propDecorators={attachments:[{type:t,args:[{isSignal:!0,alias:`attachments`,required:!0}]}],removable:[{type:t,args:[{isSignal:!0,alias:`removable`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],removeLabel:[{type:t,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],testId:[{type:t,args:[{isSignal:!0,alias:`testId`,required:!1}]}],removed:[{type:r,args:[`removed`]}],previewed:[{type:r,args:[`previewed`]}]}},m=o([n({selector:`wk-attachment-list`,imports:[u],template:d,host:{class:`wk-attachment-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[f]})],m)})))()}export{init_wk_attachment_list$1 as n,m as t};