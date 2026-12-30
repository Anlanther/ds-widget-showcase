import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,M as i,N as a,Pn as o,Q as s,X as c,kn as l}from"./angular-platform-BXBICozA.js";import{n as u,t as d}from"./icon-CqtTqNL5.js";var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLmh0bWw=e((()=>{f=`<span class="ds-chip">
    <span
        class="ds-chip__main"
        [class.ds-chip__main--interactive]="interactive() && !disabled()"
        [attr.role]="interactive() ? 'button' : null"
        [attr.tabindex]="interactive() && !disabled() ? 0 : null"
        [attr.aria-pressed]="
            interactive() && selectable() ? selected() : null
        "
        [attr.aria-disabled]="disabled() ? 'true' : null"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        (click)="activate($event)"
        (keydown)="onKeydown($event)"
    >
        @if (icon()) {
            <ds-icon [name]="icon()!" size="sm" aria-hidden="true" />
        }
        @if (label()) {
            <span class="ds-chip__label">{{ label() }}</span>
        } @else {
            <ng-content />
        }
    </span>

    @if (removable()) {
        <button
            type="button"
            class="ds-chip__remove"
            [disabled]="disabled()"
            [attr.aria-label]="removeAriaLabel()"
            (click)="onRemove($event)"
        >
            <ds-icon name="x" size="xs" />
        </button>
    }
</span>
`})))()}var p;function init_chip(){return(init_chip=e((()=>{p=`:host{max-width:100%;font-family:var(--ds-font-family);display:inline-flex}.ds-chip{box-sizing:border-box;max-width:100%;min-height:calc(var(--ds-icon-size-lg) + var(--ds-space-1) * 2);align-items:center;display:inline-flex}@media (pointer:coarse){.ds-chip{min-height:var(--ds-touch-target-min)}}.ds-chip{border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);color:var(--ds-color-text);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}:host([data-variant=primary]) .ds-chip{border-color:var(--ds-color-primary-border);background:var(--ds-color-primary);color:var(--ds-color-on-primary)}:host([data-selected=true]) .ds-chip{border-color:var(--ds-color-primary-border);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}:host([data-variant=primary][data-selected=true]) .ds-chip{border-color:var(--ds-color-primary);background:var(--ds-color-primary);color:var(--ds-color-on-primary)}:host([data-disabled=true]) .ds-chip{opacity:.55}.ds-chip__main{box-sizing:border-box;align-items:center;gap:var(--ds-space-1);min-width:0;min-height:calc(var(--ds-icon-size-lg) + var(--ds-space-1) * 2 - 2px);display:inline-flex}@media (pointer:coarse){.ds-chip__main{min-height:var(--ds-touch-target-min)}}.ds-chip__main{padding:0 var(--ds-space-3);border-radius:var(--ds-radius-full) 0 0 var(--ds-radius-full);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);outline:none}.ds-chip__main:last-child{border-radius:var(--ds-radius-full)}.ds-chip__main--interactive{cursor:pointer;-webkit-user-select:none;user-select:none}@media (hover:hover){.ds-chip__main--interactive:hover{background:var(--ds-color-surface-sunken)}:host([data-selected=true]) .ds-chip__main--interactive:hover{background:var(--ds-color-primary-subtle)}}.ds-chip__main--interactive:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-chip__label{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-chip__remove{box-sizing:border-box;width:calc(var(--ds-icon-size-lg) + var(--ds-space-2));justify-content:center;align-self:stretch;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-chip__remove{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-chip__remove{border-radius:0 var(--ds-radius-full) var(--ds-radius-full) 0;color:inherit;cursor:pointer;background:0 0;border:none;flex:none;padding:0}@media (hover:hover){.ds-chip__remove:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-chip__remove:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px}.ds-chip__remove:disabled{cursor:not-allowed}`})))()}var m;function init_chip$1(){return(init_chip$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLmh0bWw(),init_chip(),i(),u(),m=class DsChip{label=a(void 0);icon=a(void 0);selected=t(!1);selectable=a(!0);interactive=a(!0);removable=a(!1);disabled=a(!1);variant=a(`default`);size=a(void 0);removeLabel=a(`Remove`);ariaLabel=a(void 0);activated=r();removed=r();activate(e){!this.disabled()&&this.interactive()&&(this.activated.emit(e),this.selectable()&&this.selected.set(!this.selected()))}onKeydown(e){this.interactive()&&!this.disabled()&&(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.activate(e))}onRemove(e){e.stopPropagation(),this.disabled()||this.removed.emit(e)}removeAriaLabel(){return this.label()?`${this.removeLabel()} ${this.label()}`:this.removeLabel()}static propDecorators={label:[{type:c,args:[{isSignal:!0,alias:`label`,required:!1}]}],icon:[{type:c,args:[{isSignal:!0,alias:`icon`,required:!1}]}],selected:[{type:c,args:[{isSignal:!0,alias:`selected`,required:!1}]},{type:s,args:[`selectedChange`]}],selectable:[{type:c,args:[{isSignal:!0,alias:`selectable`,required:!1}]}],interactive:[{type:c,args:[{isSignal:!0,alias:`interactive`,required:!1}]}],removable:[{type:c,args:[{isSignal:!0,alias:`removable`,required:!1}]}],disabled:[{type:c,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],variant:[{type:c,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:c,args:[{isSignal:!0,alias:`size`,required:!1}]}],removeLabel:[{type:c,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],ariaLabel:[{type:c,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],activated:[{type:s,args:[`activated`]}],removed:[{type:s,args:[`removed`]}]}},m=l([n({selector:`ds-chip`,imports:[d],template:f,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-variant]":`variant()`,"[attr.data-selected]":`selected() ? 'true' : null`,"[attr.data-disabled]":`disabled() ? 'true' : null`},styles:[p]})],m)})))()}export{init_chip$1 as n,m as t};