import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,N as o,P as s,U as c,X as l,j as u}from"./angular-platform-B6_R1CBT.js";import{n as d,t as f}from"./icon-button-DwsNiklU.js";var p;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3BhZ2luYXRvci9wYWdpbmF0b3IuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3BhZ2luYXRvci9wYWdpbmF0b3IuaHRtbA=e((()=>{p=`<nav
    class="ds-paginator"
    [attr.aria-label]="ariaLabel()"
    [attr.data-disabled]="disabled() ? 'true' : null"
>
    <div class="ds-paginator__range">
        @if (showRangeLabel()) {
        <span class="ds-paginator__range-text">{{ rangeText() }}</span>
        }
    </div>

    <div class="ds-paginator__controls">
        @if (showPageSize()) {
        <label class="ds-paginator__page-size">
            <span class="ds-paginator__page-size-label">
                {{ pageSizeLabel() }}
            </span>
            <select
                class="ds-paginator__select"
                [attr.aria-label]="pageSizeLabel()"
                [disabled]="disabled()"
                (change)="onPageSizeChange($event)"
            >
                @for (option of normalizedSizeOptions(); track option) {
                <option [value]="option" [selected]="option === pageSize()">
                    {{ option }}
                </option>
                }
            </select>
        </label>
        }

        <div class="ds-paginator__buttons">
            @if (showFirstLastButtons()) {
            <ds-icon-button
                icon="chevrons-left"
                [label]="firstLabel()"
                [disabled]="!canPrevious() || disabled()"
                (clicked)="first()"
            />
            }
            <ds-icon-button
                icon="chevron-left"
                [label]="previousLabel()"
                [disabled]="!canPrevious() || disabled()"
                (clicked)="previous()"
            />

            @for (item of pageItems(); track $index) { @if (item.ellipsis) {
            <span class="ds-paginator__ellipsis" aria-hidden="true"
                >{{ item.label }}</span
            >
            } @else {
            <button
                type="button"
                class="ds-paginator__page-button"
                [attr.aria-label]="item.ariaLabel"
                [attr.aria-current]="item.index === safePageIndex() ? 'page' : null"
                [disabled]="disabled()"
                (click)="goToPage(item.index)"
            >
                {{ item.label }}
            </button>
            } }

            <ds-icon-button
                icon="chevron-right"
                [label]="nextLabel()"
                [disabled]="!canNext() || disabled()"
                (clicked)="next()"
            />
            @if (showFirstLastButtons()) {
            <ds-icon-button
                icon="chevrons-right"
                [label]="lastLabel()"
                [disabled]="!canNext() || disabled()"
                (clicked)="last()"
            />
            }
        </div>
    </div>
</nav>
`})))()}var m;function init_paginator(){return(init_paginator=e((()=>{m=`:host{font-family:var(--ds-font-family);display:block}.ds-paginator{justify-content:space-between;align-items:center;gap:var(--ds-space-3);padding:var(--ds-space-1) 0;color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);flex-wrap:wrap;display:flex}.ds-paginator[data-disabled=true]{opacity:.55}.ds-paginator__range{min-width:0}.ds-paginator__range-text{font-variant-numeric:tabular-nums}.ds-paginator__controls{align-items:center;gap:var(--ds-space-3);flex-wrap:wrap;margin-inline-start:auto;display:flex}.ds-paginator__page-size{align-items:center;gap:var(--ds-space-2);color:var(--ds-color-text-muted);display:inline-flex}.ds-paginator__page-size-label{white-space:nowrap}.ds-paginator__select{box-sizing:border-box;height:calc(var(--ds-control-height) - var(--ds-space-1) * 2)}@media (pointer:coarse){.ds-paginator__select{min-height:var(--ds-touch-target-min)}}.ds-paginator__select{padding:0 var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-sm);background:var(--ds-color-surface);color:var(--ds-color-text);font-family:inherit;font-size:inherit;cursor:pointer}@media (pointer:coarse){.ds-paginator__select{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-paginator__select{font-size:var(--ds-form-font-size-min)}}.ds-paginator__select:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-paginator__select:disabled{cursor:not-allowed}.ds-paginator__buttons{align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;display:inline-flex}.ds-paginator__page-button{box-sizing:border-box;min-width:calc(var(--ds-control-height) - var(--ds-space-1) * 2);height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-paginator__page-button{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-paginator__page-button{padding:0 var(--ds-space-2);border-radius:var(--ds-radius-md);color:var(--ds-color-text-muted);font-family:inherit;font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:1px solid #0000}@media (hover:hover){.ds-paginator__page-button:hover:not(:disabled){background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-paginator__page-button:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-paginator__page-button:disabled{cursor:not-allowed}.ds-paginator__page-button[aria-current=page]{border-color:var(--ds-color-primary-border);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-paginator__ellipsis{min-width:var(--ds-space-5);height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);color:var(--ds-color-text-subtle);justify-content:center;align-items:center;display:inline-flex}@media (prefers-reduced-motion:reduce){.ds-paginator__page-button{transition:none}}@media (width<=520px){.ds-paginator__controls{justify-content:space-between;width:100%;margin-inline-start:0}}`})))()}var h;function init_paginator$1(){return(init_paginator$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3BhZ2luYXRvci9wYWdpbmF0b3IuaHRtbA(),init_paginator(),t(),d(),h=class DsPaginator{length=u(0);pageIndex=o(0);pageSize=o(10);pageSizeOptions=u([5,10,25,50]);showPageSize=u(!0);showRangeLabel=u(!0);showFirstLastButtons=u(!0);disabled=u(!1);size=u(void 0);ariaLabel=u(`Pagination`);pageSizeLabel=u(`Items per page`);rangeLabel=u(void 0);firstLabel=u(`First page`);previousLabel=u(`Previous page`);nextLabel=u(`Next page`);lastLabel=u(`Last page`);page=s();totalPages=i(()=>Math.max(1,Math.ceil(Math.max(0,this.length())/Math.max(1,this.pageSize()))));safePageIndex=i(()=>Math.min(Math.max(0,this.pageIndex()),this.totalPages()-1));canPrevious=i(()=>this.safePageIndex()>0);canNext=i(()=>this.safePageIndex()<this.totalPages()-1);startIndex=i(()=>this.length()===0?0:this.safePageIndex()*this.pageSize()+1);endIndex=i(()=>Math.min(this.length(),(this.safePageIndex()+1)*this.pageSize()));rangeText=i(()=>{let e=this.rangeLabel();return e===void 0?this.length()===0?`0 of 0`:`${this.startIndex()} - ${this.endIndex()} of ${this.length()}`:e});normalizedSizeOptions=i(()=>{let e=[...this.pageSizeOptions(),this.pageSize()].filter(e=>Number.isFinite(e)&&e>0).map(e=>Math.floor(e));return Array.from(new Set(e)).sort((e,t)=>e-t)});pageItems=i(()=>this.buildPageItems(this.safePageIndex(),this.totalPages()));goToPage(e){if(this.disabled())return;let t=Math.min(Math.max(0,e),this.totalPages()-1);this.setPage(t)}previous(){this.goToPage(this.safePageIndex()-1)}next(){this.goToPage(this.safePageIndex()+1)}first(){this.goToPage(0)}last(){this.goToPage(this.totalPages()-1)}onPageSizeChange(e){if(this.disabled())return;let t=e.target,n=Math.max(1,Math.floor(Number(t.value))||1),r=this.pageIndex();n!==this.pageSize()&&(this.pageSize.set(n),this.pageIndex.set(0),this.page.emit({pageIndex:0,pageSize:n,length:this.length(),previousPageIndex:r}))}setPage(e){let t=this.pageIndex();(e!==this.safePageIndex()||e!==t)&&(this.pageIndex.set(e),this.page.emit({pageIndex:e,pageSize:this.pageSize(),length:this.length(),previousPageIndex:t}))}buildPageItems(e,t){let n=this.ellipsisItem();if(t<=7)return Array.from({length:t},(e,t)=>this.pageItem(t));let r=[this.pageItem(0)],i=Math.max(1,Math.min(e-1,t-4)),a=Math.min(t-2,Math.max(e+1,4));i>1&&r.push(n);for(let e=i;e<=a;e+=1)r.push(this.pageItem(e));return a<t-2&&r.push(n),r.push(this.pageItem(t-1)),r}pageItem(e){return{index:e,label:String(e+1),ariaLabel:`Page ${e+1}`,ellipsis:!1}}ellipsisItem(){return{index:-1,label:`...`,ariaLabel:``,ellipsis:!0}}static propDecorators={length:[{type:r,args:[{isSignal:!0,alias:`length`,required:!1}]}],pageIndex:[{type:r,args:[{isSignal:!0,alias:`pageIndex`,required:!1}]},{type:l,args:[`pageIndexChange`]}],pageSize:[{type:r,args:[{isSignal:!0,alias:`pageSize`,required:!1}]},{type:l,args:[`pageSizeChange`]}],pageSizeOptions:[{type:r,args:[{isSignal:!0,alias:`pageSizeOptions`,required:!1}]}],showPageSize:[{type:r,args:[{isSignal:!0,alias:`showPageSize`,required:!1}]}],showRangeLabel:[{type:r,args:[{isSignal:!0,alias:`showRangeLabel`,required:!1}]}],showFirstLastButtons:[{type:r,args:[{isSignal:!0,alias:`showFirstLastButtons`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],pageSizeLabel:[{type:r,args:[{isSignal:!0,alias:`pageSizeLabel`,required:!1}]}],rangeLabel:[{type:r,args:[{isSignal:!0,alias:`rangeLabel`,required:!1}]}],firstLabel:[{type:r,args:[{isSignal:!0,alias:`firstLabel`,required:!1}]}],previousLabel:[{type:r,args:[{isSignal:!0,alias:`previousLabel`,required:!1}]}],nextLabel:[{type:r,args:[{isSignal:!0,alias:`nextLabel`,required:!1}]}],lastLabel:[{type:r,args:[{isSignal:!0,alias:`lastLabel`,required:!1}]}],page:[{type:l,args:[`page`]}]}},h=n([c({selector:`ds-paginator`,imports:[f],template:p,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[m]})],h)})))()}export{init_paginator$1 as n,h as t};