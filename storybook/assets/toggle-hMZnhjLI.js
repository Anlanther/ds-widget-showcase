import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,In as i,M as a,Mt as o,N as s,Q as c,Rt as l,X as u,jn as d,z as f}from"./angular-platform-DAXuvqrY.js";import{n as p,t as m}from"./switch-indicator-mD3l_quf.js";import{i as h,n as g}from"./forms-DipA68P9.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw=e((()=>{_=`<div class="ds-toggle">
    <label class="ds-toggle__text" [attr.for]="switchId()">
        @if (label()) {
        <span class="ds-toggle__label" [id]="labelId()">{{ label() }}</span>
        } @if (description()) {
        <span class="ds-toggle__description" [id]="descriptionId()">
            {{ description() }}
        </span>
        }
    </label>

    <button
        type="button"
        class="ds-toggle__switch"
        role="switch"
        [id]="switchId()"
        [attr.aria-checked]="checked()"
        [attr.aria-labelledby]="label() ? labelId() : null"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-describedby]="description() ? descriptionId() : null"
        [disabled]="isDisabled()"
        (click)="toggle()"
        (focus)="focused.emit($event)"
        (blur)="blurred.emit($event)"
    >
        <ds-switch-indicator [checked]="checked()" />
    </button>
</div>
`})))()}var v;function init_toggle(){return(init_toggle=e((()=>{v=`:host{font-family:var(--ds-font-family);display:block}.ds-toggle{justify-content:space-between;align-items:center;gap:var(--ds-space-4);min-width:0;display:flex}.ds-toggle__text{gap:var(--ds-space-1);cursor:pointer;flex-direction:column;min-width:0;display:flex}@media (pointer:coarse){.ds-toggle__text{min-height:var(--ds-touch-target-min)}}.ds-toggle__label{font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);color:var(--ds-color-text)}.ds-toggle__description{font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);color:var(--ds-color-text-muted)}.ds-toggle__switch{box-sizing:border-box;border-radius:var(--ds-radius-full);background:0 0;border:none;flex:none;justify-content:center;align-items:center;padding:0;display:inline-flex}@media (pointer:coarse){.ds-toggle__switch{position:relative}.ds-toggle__switch:after{content:"";width:var(--ds-touch-target-min);height:var(--ds-touch-target-min);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}}.ds-toggle__switch{cursor:pointer}.ds-toggle__switch:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-toggle__switch:disabled{opacity:.55;cursor:not-allowed}`})))()}var y,b;function init_toggle$1(){return(init_toggle$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(),init_toggle(),a(),h(),p(),y=0,b=class DsToggle{fallbackId=`ds-toggle-${++y}`;formDisabled=l(!1);onChange=()=>void 0;onTouched=()=>void 0;label=s(void 0);description=s(void 0);size=s(void 0);disabled=s(!1);name=s(void 0);id=s(void 0);ariaLabel=s(void 0);checked=t(!1);changed=r();focused=r();blurred=r();switchId=f(()=>this.id()??this.fallbackId);labelId=f(()=>`${this.switchId()}-label`);descriptionId=f(()=>`${this.switchId()}-description`);isDisabled=f(()=>this.disabled()||this.formDisabled());writeValue(e){this.checked.set(!!e)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}toggle(){if(this.isDisabled())return;let e=!this.checked();this.checked.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}static propDecorators={label:[{type:u,args:[{isSignal:!0,alias:`label`,required:!1}]}],description:[{type:u,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:u,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],name:[{type:u,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:u,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],checked:[{type:u,args:[{isSignal:!0,alias:`checked`,required:!1}]},{type:c,args:[`checkedChange`]}],changed:[{type:c,args:[`changed`]}],focused:[{type:c,args:[`focused`]}],blurred:[{type:c,args:[`blurred`]}]}},b=d([n({selector:`ds-toggle`,providers:[{provide:g,useExisting:o(()=>b),multi:!0}],imports:[m],template:_,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[v]})],b)})))()}export{init_toggle$1 as n,b as t};