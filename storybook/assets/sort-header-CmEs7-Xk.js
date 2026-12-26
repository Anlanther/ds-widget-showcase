import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,H as r,Nt as i,O as a,Ot as o,T as s,w as c}from"./angular-platform-T79an1Ps.js";import{n as l,t as u}from"./icon-C68eb0fk.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3NvcnQtaGVhZGVyL3NvcnQtaGVhZGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3NvcnQtaGVhZGVyL3NvcnQtaGVhZGVyLmh0bWw=e((()=>{d=`<button
    type="button"
    class="ds-sort-header"
    [disabled]="disabled()"
    [attr.aria-label]="ariaLabel() ?? null"
    (click)="toggle()"
>
    <span class="ds-sort-header__label">
        @if (label()) {
            {{ label() }}
        } @else {
            <ng-content />
        }
    </span>
    <span class="ds-sort-header__indicators" aria-hidden="true">
        <ds-icon
            class="ds-sort-header__arrow"
            [class.ds-sort-header__arrow--active]="direction() === 'asc'"
            name="chevron-up"
            size="xs"
        />
        <ds-icon
            class="ds-sort-header__arrow"
            [class.ds-sort-header__arrow--active]="direction() === 'desc'"
            name="chevron-down"
            size="xs"
        />
    </span>
</button>
`})))()}var f;function init_sort_header(){return(init_sort_header=e((()=>{f=`:host{font-family:var(--ds-font-family);display:inline-flex}.ds-sort-header{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2);display:inline-flex}@media (pointer:coarse){.ds-sort-header{min-height:var(--ds-touch-target-min)}}.ds-sort-header{border-radius:var(--ds-radius-xs);color:inherit;font-family:inherit;font-size:inherit;font-weight:inherit;text-align:inherit;cursor:pointer;background:0 0;border:none;padding:0}@media (hover:hover){.ds-sort-header:hover:not(:disabled){color:var(--ds-color-primary)}}.ds-sort-header:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-sort-header:disabled{opacity:.5;cursor:not-allowed}.ds-sort-header__indicators{flex-direction:column;flex:none;line-height:0;display:inline-flex}.ds-sort-header__arrow{opacity:.35;transition:opacity var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-sort-header__arrow--active{opacity:1;color:var(--ds-color-primary)}@media (prefers-reduced-motion:reduce){.ds-sort-header__arrow{transition:none}}`})))()}var p;function init_sort_header$1(){return(init_sort_header$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGF0YS9zcmMvbGliL3NvcnQtaGVhZGVyL3NvcnQtaGVhZGVyLmh0bWw(),init_sort_header(),c(),l(),p=class DsSortHeader{columnId=s.required();label=s(void 0);direction=s(null);startDirection=s(`asc`);disabled=s(!1);ariaLabel=s(void 0);size=s(void 0);sortRequest=a();toggle(){if(this.disabled())return;let e=this.direction(),t=e===null?this.startDirection():e===`asc`?`desc`:`asc`;this.sortRequest.emit(t)}static propDecorators={columnId:[{type:t,args:[{isSignal:!0,alias:`columnId`,required:!0}]}],label:[{type:t,args:[{isSignal:!0,alias:`label`,required:!1}]}],direction:[{type:t,args:[{isSignal:!0,alias:`direction`,required:!1}]}],startDirection:[{type:t,args:[{isSignal:!0,alias:`startDirection`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],sortRequest:[{type:r,args:[`sortRequest`]}]}},p=o([n({selector:`ds-sort-header`,imports:[u],template:d,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[f]})],p)})))()}export{init_sort_header$1 as n,p as t};