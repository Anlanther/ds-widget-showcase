import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,I as n,M as r,N as i,Pn as a,Q as o,X as s,kn as c,z as l}from"./angular-platform-BXBICozA.js";import{n as u,t as d}from"./citation-chip-BCi3hoWS.js";import{n as f,t as p}from"./date-service-NmoxZHVv.js";var m;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3NvdXJjZS1saXN0L3drLXNvdXJjZS1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3NvdXJjZS1saXN0L3drLXNvdXJjZS1saXN0Lmh0bWw=e((()=>{m=`@if (hasSources()) {
<div class="wk-source-list" role="list" [attr.aria-label]="ariaLabel()">
    @for (source of sources(); track source.id; let index = $index) {
    <div class="wk-source-list__item" role="listitem">
        <ds-citation-chip
            [attr.data-test]="'wkchat-source-' + source.id"
            [label]="source.title"
            [marker]="index + 1"
            [icon]="iconFor(source)"
            [preview]="previewFor(source)"
            [previewLabel]="source.title + ' preview'"
            [openLabel]="openLabel()"
            placement="bottom-start"
            (activated)="onSourceActivated(source)"
        />
    </div>
    }
</div>
}
`})))()}var h;function init_wk_source_list(){return(init_wk_source_list=e((()=>{h=`:host{min-width:0;display:block}.wk-source-list{gap:var(--ds-space-2);flex-wrap:wrap;margin:0;padding:0;list-style:none;display:flex}.wk-source-list__item{min-width:0;max-width:100%}`})))()}var g;function init_wk_source_list$1(){return(init_wk_source_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1raXQvY2hhdC9zcmMvbGliL3NvdXJjZS1saXN0L3drLXNvdXJjZS1saXN0Lmh0bWw(),init_wk_source_list(),r(),f(),u(),g=class WkSourceList{sources=i.required();ariaLabel=i(`Sources`);openLabel=i(`Open source`);testId=i(void 0);sourceActivated=n();hasSources=l(()=>this.sources().length>0);iconFor(e){return e.kind===`web`?`globe`:`file`}previewFor(e){let t=[];e.section&&t.push({label:`Section`,value:e.section}),e.page!==void 0&&t.push({label:`Page`,value:String(e.page)});let n=this.formatPublished(e.publishedAt);return n&&t.push({label:`Published`,value:n}),{title:e.title,kind:this.kindLabel(e),icon:this.iconFor(e),...e.snippet?{snippet:e.snippet}:{},...t.length>0?{metadata:t}:{}}}onSourceActivated(e){this.sourceActivated.emit(e)}kindLabel(e){return e.kind===`pdf`?`PDF`:e.kind===`web`?`Website`:`Source`}formatPublished(e){if(e&&p.isValid(e))return p.toLocaleDateString(e,{year:`numeric`,month:`short`,day:`numeric`})}static propDecorators={sources:[{type:s,args:[{isSignal:!0,alias:`sources`,required:!0}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],openLabel:[{type:s,args:[{isSignal:!0,alias:`openLabel`,required:!1}]}],testId:[{type:s,args:[{isSignal:!0,alias:`testId`,required:!1}]}],sourceActivated:[{type:o,args:[`sourceActivated`]}]}},g=c([t({selector:`wk-source-list`,imports:[d],template:m,host:{class:`wk-source-list-host`,"[attr.data-test]":`testId() ?? null`},styles:[h]})],g)})))()}export{init_wk_source_list$1 as n,g as t};