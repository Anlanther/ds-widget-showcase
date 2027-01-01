import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,I as n,In as r,M as i,N as a,Q as o,X as s,jn as c}from"./angular-platform-DAXuvqrY.js";import{n as l,t as u}from"./icon-Ee1NsuwR.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2JhZGdlL2JhZGdlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2JhZGdlL2JhZGdlLmh0bWw=e((()=>{d=`<span
  class="ds-badge"
  [attr.data-variant]="variant()"
  [attr.data-pill]="pill() ? 'true' : null"
>
  @if (dot()) {
    <span class="ds-badge__dot" aria-hidden="true"></span>
  }
  @if (icon()) {
    <ds-icon [name]="icon()!" size="xs" />
  }
  <span class="ds-badge__label">
    @if (label()) {
      {{ label() }}
    } @else {
      <ng-content />
    }
  </span>
  @if (removable()) {
    <button
      type="button"
      class="ds-badge__remove"
      [attr.aria-label]="removeLabel()"
      (click)="onRemove($event)"
    >
      <ds-icon name="x" size="xs" />
    </button>
  }
</span>
`})))()}var f;function init_badge(){return(init_badge=e((()=>{f=`:host{vertical-align:middle;font-family:var(--ds-font-family);display:inline-flex}.ds-badge{box-sizing:border-box;justify-content:center;align-items:center;gap:var(--ds-space-1);min-height:calc(var(--ds-size-base) * .75);padding:0 var(--ds-space-2);border-radius:var(--ds-radius-sm);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);white-space:nowrap;border:1px solid #0000;line-height:1;display:inline-flex}.ds-badge[data-pill=true]{border-radius:var(--ds-radius-full);padding-inline:var(--ds-space-3)}.ds-badge__label{align-items:center;gap:var(--ds-space-1);display:inline-flex}.ds-badge__label:empty{display:none}.ds-badge__dot{width:max(4px, var(--ds-size-base) * .22);height:max(4px, var(--ds-size-base) * .22);border-radius:var(--ds-radius-full);background:currentColor;flex:none}.ds-badge__remove{margin-right:calc(var(--ds-space-1) * -1);border-radius:var(--ds-radius-full);color:inherit;cursor:pointer;background:0 0;border:none;justify-content:center;align-items:center;padding:0;line-height:0;display:inline-flex}.ds-badge__remove:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}@media (hover:hover){.ds-badge__remove:hover{opacity:.75}}.ds-badge[data-variant=neutral]{background:var(--ds-color-surface-sunken);color:var(--ds-color-text-muted)}.ds-badge[data-variant=primary]{background:var(--ds-color-primary-subtle);color:var(--ds-color-primary);border-color:var(--ds-color-primary-border)}.ds-badge[data-variant=success]{background:var(--ds-color-success-subtle);color:var(--ds-color-success);border-color:var(--ds-color-success-border)}.ds-badge[data-variant=warning]{background:var(--ds-color-warning-subtle);color:var(--ds-color-warning);border-color:var(--ds-color-warning-border)}.ds-badge[data-variant=danger]{background:var(--ds-color-danger-subtle);color:var(--ds-color-danger);border-color:var(--ds-color-danger-border)}.ds-badge[data-variant=info]{background:var(--ds-color-info-subtle);color:var(--ds-color-info);border-color:var(--ds-color-info-border)}.ds-badge[data-variant=outline]{color:var(--ds-color-text-muted);border-color:var(--ds-color-border-strong);background:0 0}`})))()}var p;function init_badge$1(){return(init_badge$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2JhZGdlL2JhZGdlLmh0bWw(),init_badge(),i(),l(),p=class DsBadge{variant=a(`neutral`);size=a(void 0);icon=a(void 0);dot=a(!1);pill=a(!0);label=a(void 0);removable=a(!1);removeLabel=a(`Remove`);removed=n();onRemove(e){e.stopPropagation(),this.removed.emit(e)}static propDecorators={variant:[{type:s,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:s,args:[{isSignal:!0,alias:`size`,required:!1}]}],icon:[{type:s,args:[{isSignal:!0,alias:`icon`,required:!1}]}],dot:[{type:s,args:[{isSignal:!0,alias:`dot`,required:!1}]}],pill:[{type:s,args:[{isSignal:!0,alias:`pill`,required:!1}]}],label:[{type:s,args:[{isSignal:!0,alias:`label`,required:!1}]}],removable:[{type:s,args:[{isSignal:!0,alias:`removable`,required:!1}]}],removeLabel:[{type:s,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],removed:[{type:o,args:[`removed`]}]}},p=c([t({selector:`ds-badge`,imports:[u],template:d,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[f]})],p)})))()}export{init_badge$1 as n,p as t};