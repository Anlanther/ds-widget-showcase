import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,D as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,w as l}from"./angular-platform-T79an1Ps.js";import{n as u,t as d}from"./icon-C68eb0fk.js";import{n as f,t as p}from"./badge-CCmjI-_t.js";var m;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL25hdi1saXN0L25hdi1saXN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL25hdi1saXN0L25hdi1saXN0Lmh0bWw=e((()=>{m=`<nav
    class="ds-nav-list"
    [attr.aria-label]="ariaLabel()"
    [attr.data-variant]="variant()"
>
    @if (heading() && !collapsed()) {
    <div class="ds-nav-list__heading">{{ heading() }}</div>
    }
    <ul class="ds-nav-list__list">
        @for (item of items(); track item.id) {
        <li class="ds-nav-list__entry">
            <button
                type="button"
                class="ds-nav-list__item"
                [class.ds-nav-list__item--active]="item.id === activeId()"
                [attr.aria-current]="item.id === activeId() ? 'page' : null"
                [attr.data-test]="item.testId ?? null"
                [attr.aria-label]="itemAriaLabel(item)"
                [attr.title]="itemTitle(item)"
                [disabled]="item.disabled"
                (click)="select(item)"
            >
                @if (item.icon) {
                <ds-icon
                    class="ds-nav-list__icon"
                    [name]="item.icon"
                    size="md"
                />
                }
                <span class="ds-nav-list__text">
                    <span class="ds-nav-list__label">{{ item.label }}</span>
                    @if (item.description) {
                    <span class="ds-nav-list__description"
                        >{{ item.description }}</span
                    >
                    }
                </span>
                @if (item.badge !== undefined) { @if (collapsed()) {
                <span class="ds-nav-list__dot" aria-hidden="true"></span>
                } @else {
                <ds-badge size="sm" [variant]="item.badgeVariant ?? 'neutral'">
                    {{ item.badge }}
                </ds-badge>
                } }
            </button>
        </li>
        }
    </ul>
</nav>
`})))()}var h;function init_nav_list(){return(init_nav_list=e((()=>{h=`:host{font-family:var(--ds-font-family);display:block}.ds-nav-list{gap:var(--ds-space-3);flex-direction:column;min-width:0;display:flex}.ds-nav-list__heading{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase;padding-inline:var(--ds-space-2)}.ds-nav-list__list{gap:var(--ds-space-1);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.ds-nav-list__entry{min-width:0}.ds-nav-list__item{box-sizing:border-box;border-radius:var(--ds-radius-md);width:100%;color:var(--ds-color-text-muted);font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:1px solid #0000;align-items:center;display:flex}@media (prefers-reduced-motion:reduce){.ds-nav-list__item{transition:none}}.ds-nav-list__item{gap:var(--ds-space-3);min-height:calc(var(--ds-size-base) * 1.5);position:relative}@media (pointer:coarse){.ds-nav-list__item{min-height:var(--ds-touch-target-min)}}.ds-nav-list__item{padding:var(--ds-space-2) var(--ds-space-3);font-size:var(--ds-font-size-md)}.ds-nav-list__item:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}@media (hover:hover){.ds-nav-list__item:hover:not(:disabled){background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-nav-list__item:disabled{opacity:.5;cursor:not-allowed}.ds-nav-list__item--active{color:var(--ds-color-primary)}.ds-nav-list[data-variant=pill] .ds-nav-list__item--active{border-color:var(--ds-color-primary-border);background:var(--ds-color-primary-subtle)}.ds-nav-list[data-variant=plain] .ds-nav-list__item--active{border-radius:0 var(--ds-radius-md) var(--ds-radius-md) 0;box-shadow:inset 2px 0 0 var(--ds-color-primary);padding-left:calc(var(--ds-space-3) + 2px)}.ds-nav-list__icon{color:inherit;opacity:.9;flex:none}.ds-nav-list__text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-nav-list__label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-nav-list__description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-nav-list__item--active .ds-nav-list__description{color:var(--ds-color-text-muted)}.ds-nav-list__dot{top:var(--ds-space-1);right:var(--ds-space-1);width:calc(var(--ds-size-base) * .25);height:calc(var(--ds-size-base) * .25);border-radius:var(--ds-radius-full);background:var(--ds-color-primary);position:absolute}:host([data-collapsed=true]) .ds-nav-list__item{padding:var(--ds-space-2) 0;justify-content:center}:host([data-collapsed=true]) .ds-nav-list__text{display:none}`})))()}var g;function init_nav_list$1(){return(init_nav_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL25hdi1saXN0L25hdi1saXN0Lmh0bWw(),init_nav_list(),l(),f(),u(),g=class DsNavList{items=c([]);activeId=n(null);heading=c(void 0);ariaLabel=c(`Navigation`);variant=c(`pill`);collapsed=c(!1);size=c(void 0);itemSelect=o();select(e){e.disabled||(this.activeId()!==e.id&&this.activeId.set(e.id),this.itemSelect.emit(e))}itemAriaLabel(e){return this.collapsed()?e.ariaLabel??e.label:null}itemTitle(e){return this.collapsed()?e.badge===void 0?e.label:`${e.label} · ${e.badge}`:null}static propDecorators={items:[{type:t,args:[{isSignal:!0,alias:`items`,required:!1}]}],activeId:[{type:t,args:[{isSignal:!0,alias:`activeId`,required:!1}]},{type:i,args:[`activeIdChange`]}],heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],variant:[{type:t,args:[{isSignal:!0,alias:`variant`,required:!1}]}],collapsed:[{type:t,args:[{isSignal:!0,alias:`collapsed`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],itemSelect:[{type:i,args:[`itemSelect`]}]}},g=s([r({selector:`ds-nav-list`,imports:[d,p],template:m,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-collapsed]":`collapsed() ? 'true' : null`},styles:[h]})],g)})))()}export{init_nav_list$1 as n,g as t};