import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,It as i,J as a,L as o,Mn as s,N as c,P as l,U as u,X as d,j as f}from"./angular-platform-B6_R1CBT.js";import{n as p,t as m}from"./switch-indicator-DE8oPLxF.js";import{i as h,n as g}from"./forms-CK6riIpP.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw=e((()=>{_=`<div class="ds-toggle">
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
`})))()}var v;function init_toggle(){return(init_toggle=e((()=>{v=`:host{font-family:var(--ds-font-family);display:block}.ds-toggle{justify-content:space-between;align-items:center;gap:var(--ds-space-4);min-width:0;display:flex}.ds-toggle__text{gap:var(--ds-space-1);cursor:pointer;flex-direction:column;min-width:0;display:flex}@media (pointer:coarse){.ds-toggle__text{min-height:var(--ds-touch-target-min)}}.ds-toggle__label{font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);color:var(--ds-color-text)}.ds-toggle__description{font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);color:var(--ds-color-text-muted)}.ds-toggle__switch{box-sizing:border-box;border-radius:var(--ds-radius-full);background:0 0;border:none;flex:none;justify-content:center;align-items:center;padding:0;display:inline-flex}@media (pointer:coarse){.ds-toggle__switch{position:relative}.ds-toggle__switch:after{content:"";width:var(--ds-touch-target-min);height:var(--ds-touch-target-min);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}}.ds-toggle__switch{cursor:pointer}.ds-toggle__switch:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-toggle__switch:disabled{opacity:.55;cursor:not-allowed}`})))()}var y,b;function init_toggle$1(){return(init_toggle$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(),init_toggle(),t(),h(),p(),y=0,b=class DsToggle{fallbackId=`ds-toggle-${++y}`;formDisabled=i(!1);onChange=()=>void 0;onTouched=()=>void 0;label=f(void 0);description=f(void 0);size=f(void 0);disabled=f(!1);name=f(void 0);id=f(void 0);ariaLabel=f(void 0);checked=c(!1);changed=l();focused=l();blurred=l();switchId=o(()=>this.id()??this.fallbackId);labelId=o(()=>`${this.switchId()}-label`);descriptionId=o(()=>`${this.switchId()}-description`);isDisabled=o(()=>this.disabled()||this.formDisabled());writeValue(e){this.checked.set(!!e)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}toggle(){if(this.isDisabled())return;let e=!this.checked();this.checked.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}static propDecorators={label:[{type:a,args:[{isSignal:!0,alias:`label`,required:!1}]}],description:[{type:a,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:a,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],name:[{type:a,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:a,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],checked:[{type:a,args:[{isSignal:!0,alias:`checked`,required:!1}]},{type:d,args:[`checkedChange`]}],changed:[{type:d,args:[`changed`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}]}},b=r([u({selector:`ds-toggle`,providers:[{provide:g,useExisting:n(()=>b),multi:!0}],imports:[m],template:_,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[v]})],b)})))()}export{init_toggle$1 as n,b as t};