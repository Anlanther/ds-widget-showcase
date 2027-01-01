import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,Ft as n,G as r,I as i,In as a,M as o,N as s,Nn as c,Ot as l,Q as u,R as d,T as f,X as p,jn as m,ot as h,w as g}from"./angular-platform-DAXuvqrY.js";import{n as _,t as v}from"./icon-Ee1NsuwR.js";import{n as y,t as b}from"./badge-CG0G2UW7.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYnMvdGFicy5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYnMvdGFicy5odG1s=e((()=>{x=`<div
    class="ds-tabs"
    role="tablist"
    [attr.aria-label]="ariaLabel()"
    [attr.data-variant]="variant()"
>
    @for (tab of tabs(); track tab.id; let i = $index) { @if (isGroupStart(i)) {
    <span
        class="ds-tabs__divider"
        role="presentation"
        aria-hidden="true"
    ></span>
    }
    <div
        class="ds-tab"
        role="presentation"
        [class.ds-tab--active]="tab.id === activeId()"
        [class.ds-tab--disabled]="tab.disabled"
        [class.ds-tab--closable]="tab.closable"
    >
        <button
            #tabButton
            type="button"
            class="ds-tab__select"
            role="tab"
            [disabled]="tab.disabled"
            [attr.data-test]="tab.testId ?? null"
            [attr.aria-selected]="tab.id === activeId()"
            [attr.tabindex]="tab.id === activeId() ? 0 : -1"
            (click)="select(tab)"
            (keydown)="onKeydown($event, i)"
        >
            @if (tab.icon) {
            <ds-icon [name]="tab.icon" size="sm" />
            }
            <span class="ds-tab__label">{{ tab.label }}</span>
            @if (tab.badge !== undefined) {
            <ds-badge size="sm" [variant]="tab.badgeVariant ?? 'neutral'">
                {{ tab.badge }}
            </ds-badge>
            }
        </button>
        @if (tab.closable) {
        <button
            type="button"
            class="ds-tab__close"
            [attr.aria-label]="closeAriaLabel(tab)"
            (click)="requestClose(tab, i)"
        >
            <ds-icon name="x" size="xs" />
        </button>
        }
    </div>
    }
</div>
`})))()}var S;function init_tabs(){return(init_tabs=e((()=>{S=`:host{max-width:100%;font-family:var(--ds-font-family);display:block}.ds-tabs{align-items:center;gap:var(--ds-space-1);scrollbar-width:none;min-width:0;display:flex;overflow-x:auto}.ds-tabs::-webkit-scrollbar{display:none}:host([data-stretch=true]) .ds-tabs{width:100%}.ds-tabs__divider{width:1px;height:var(--ds-icon-size-lg);margin-inline:var(--ds-space-1);border-radius:var(--ds-radius-full);background:var(--ds-color-border-strong);flex:none;align-self:center}.ds-tab{box-sizing:border-box;min-height:calc(var(--ds-size-base) * 1.75);flex:none;align-items:center;display:inline-flex;position:relative}@media (pointer:coarse){.ds-tab{min-height:var(--ds-touch-target-min)}}.ds-tab{border-radius:var(--ds-radius-md);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);border:1px solid #0000;line-height:1.1}:host([data-stretch=true]) .ds-tab{flex:1}@media (hover:hover){.ds-tab:hover:not(.ds-tab--disabled){background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-tab--disabled{opacity:.5}.ds-tab--active{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-tab__select{box-sizing:border-box;justify-content:center;align-items:center;gap:var(--ds-space-2);min-height:calc(var(--ds-size-base) * 1.75);flex:1;display:inline-flex}@media (pointer:coarse){.ds-tab__select{min-height:var(--ds-touch-target-min)}}.ds-tab__select{padding:var(--ds-space-2) var(--ds-control-padding-x);border-radius:inherit;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:none}.ds-tab--closable .ds-tab__select{padding-right:var(--ds-space-1)}.ds-tab__select:disabled{cursor:not-allowed}.ds-tab__select:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-tab__label{line-height:1.1}.ds-tab__close{box-sizing:border-box;width:calc(var(--ds-size-base) * 1.25);height:calc(var(--ds-size-base) * 1.25);flex:none;justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-tab__close{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-tab__close{margin-right:var(--ds-space-1);border-radius:var(--ds-radius-full);color:var(--ds-color-text-subtle);cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:none;padding:0}@media (hover:hover){.ds-tab__close:hover{background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-tab__close:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-tabs[data-variant=line] .ds-tab{border-radius:var(--ds-radius-none)}.ds-tabs[data-variant=line] .ds-tab:after{content:"";left:var(--ds-space-2);right:var(--ds-space-2);height:max(2px, var(--ds-size-base) * .085);border-radius:var(--ds-radius-full);background:var(--ds-color-primary);opacity:0;transition:opacity var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);position:absolute;bottom:0;transform:scaleX(.6)}.ds-tabs[data-variant=line] .ds-tab--active:after{opacity:1;transform:scaleX(1)}.ds-tabs[data-variant=pill] .ds-tab{border-radius:var(--ds-radius-full)}.ds-tabs[data-variant=pill] .ds-tab--active{background:var(--ds-color-primary-subtle);border-color:var(--ds-color-primary-border)}`})))()}var C;function init_tabs$1(){return(init_tabs$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3RhYnMvdGFicy5odG1s(),init_tabs(),o(),y(),_(),C=class DsTabs{injector=n(l);tabButtons=d(`tabButton`);pendingFocusId=null;tabs=s([]);activeId=t(null);variant=s(`line`);size=s(void 0);ariaLabel=s(`Tabs`);closeLabel=s(`Close`);stretch=s(!1);tabChange=i();tabClose=i();constructor(){f(()=>{let e=this.activeId();if(!e)return;let t=this.tabs().findIndex(t=>t.id===e);this.tabButtons()[t]?.nativeElement.scrollIntoView({block:`nearest`,inline:`nearest`})})}select(e){e.disabled||this.activeId()!==e.id&&(this.activeId.set(e.id),this.tabChange.emit(e))}requestClose(e,t){if(!e.closable)return;let n=this.tabs().filter(t=>t.id!==e.id),r=n[Math.min(t,n.length-1)];this.pendingFocusId=r?.id??null,this.tabClose.emit(e),h(()=>this.focusPendingTab(),{injector:this.injector})}closeAriaLabel(e){return`${this.closeLabel()} ${e.label}`}isGroupStart(e){if(e<=0)return!1;let t=this.tabs();return t[e-1]?.group!==t[e]?.group}onKeydown(e,t){let n=this.tabs(),r=n.map((e,t)=>e.disabled?-1:t).filter(e=>e>=0);if(r.length===0)return;let i;switch(e.key){case`ArrowRight`:case`ArrowDown`:i=this.relativeIndex(r,t,1);break;case`ArrowLeft`:case`ArrowUp`:i=this.relativeIndex(r,t,-1);break;case`Home`:i=r[0];break;case`End`:i=r[r.length-1];break;default:return}e.preventDefault();let a=n[i];this.select(a),this.tabButtons()[i]?.nativeElement.focus()}relativeIndex(e,t,n){let r=e.indexOf(t);return e[((r>=0?r:0)+n+e.length)%e.length]}focusPendingTab(){let e=this.pendingFocusId;if(this.pendingFocusId=null,!e)return;let t=this.tabs().findIndex(t=>t.id===e);t>=0&&this.tabButtons()[t]?.nativeElement.focus()}static ctorParameters=()=>[];static propDecorators={tabButtons:[{type:g,args:[`tabButton`,{isSignal:!0}]}],tabs:[{type:p,args:[{isSignal:!0,alias:`tabs`,required:!1}]}],activeId:[{type:p,args:[{isSignal:!0,alias:`activeId`,required:!1}]},{type:u,args:[`activeIdChange`]}],variant:[{type:p,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:p,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],closeLabel:[{type:p,args:[{isSignal:!0,alias:`closeLabel`,required:!1}]}],stretch:[{type:p,args:[{isSignal:!0,alias:`stretch`,required:!1}]}],tabChange:[{type:u,args:[`tabChange`]}],tabClose:[{type:u,args:[`tabClose`]}]}},C=m([r({selector:`ds-tabs`,imports:[v,b],template:x,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-stretch]":`stretch() ? "true" : null`},styles:[S]}),c(`design:paramtypes`,[])],C)})))()}export{init_tabs$1 as n,C as t};