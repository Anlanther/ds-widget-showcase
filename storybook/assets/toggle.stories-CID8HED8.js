import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,D as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,at as l,dt as u,j as d,w as f}from"./angular-platform-T79an1Ps.js";import{n as p,t as m}from"./forms-P5mKboFY.js";var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw=e((()=>{h=`<div class="ds-toggle">
    <label class="ds-toggle__text" [attr.for]="switchId()">
        @if (label()) {
            <span class="ds-toggle__label" [id]="labelId()">{{
                label()
            }}</span>
        }
        @if (description()) {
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
        <span class="ds-toggle__thumb"></span>
    </button>
</div>
`})))()}var g;function init_toggle(){return(init_toggle=e((()=>{g=`:host{font-family:var(--ds-font-family);display:block}.ds-toggle{justify-content:space-between;align-items:center;gap:var(--ds-space-4);min-width:0;display:flex}.ds-toggle__text{gap:var(--ds-space-1);cursor:pointer;flex-direction:column;min-width:0;display:flex}@media (pointer:coarse){.ds-toggle__text{min-height:var(--ds-touch-target-min)}}.ds-toggle__label{font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);color:var(--ds-color-text)}.ds-toggle__description{font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);color:var(--ds-color-text-muted)}.ds-toggle__switch{box-sizing:border-box;width:calc(var(--ds-size-base) * 1.75);height:calc(var(--ds-size-base) * .95);border-radius:var(--ds-radius-full);background:var(--ds-color-border-strong);border:1px solid #0000;flex:none;align-items:center;padding:2px;display:inline-flex;position:relative}@media (pointer:coarse){.ds-toggle__switch{position:relative}.ds-toggle__switch:after{content:"";width:var(--ds-touch-target-min);height:var(--ds-touch-target-min);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}}.ds-toggle__switch{cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-toggle__switch[aria-checked=true]{background:var(--ds-color-primary)}.ds-toggle__switch:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-toggle__switch:disabled{opacity:.55;cursor:not-allowed}.ds-toggle__thumb{width:calc(var(--ds-size-base) * .65);height:calc(var(--ds-size-base) * .65);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);box-shadow:var(--ds-shadow-sm);transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);display:block}.ds-toggle__switch[aria-checked=true] .ds-toggle__thumb{transform:translateX(calc(var(--ds-size-base) * 1.1 - 4px))}`})))()}var _,v;function init_toggle$1(){return(init_toggle$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi90b2dnbGUvdG9nZ2xlLmh0bWw(),init_toggle(),f(),p(),_=0,v=class DsToggle{fallbackId=`ds-toggle-${++_}`;formDisabled=u(!1);onChange=()=>void 0;onTouched=()=>void 0;label=c(void 0);description=c(void 0);size=c(void 0);disabled=c(!1);name=c(void 0);id=c(void 0);ariaLabel=c(void 0);checked=n(!1);changed=o();focused=o();blurred=o();switchId=d(()=>this.id()??this.fallbackId);labelId=d(()=>`${this.switchId()}-label`);descriptionId=d(()=>`${this.switchId()}-description`);isDisabled=d(()=>this.disabled()||this.formDisabled());writeValue(e){this.checked.set(!!e)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}toggle(){if(this.isDisabled())return;let e=!this.checked();this.checked.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}static propDecorators={label:[{type:t,args:[{isSignal:!0,alias:`label`,required:!1}]}],description:[{type:t,args:[{isSignal:!0,alias:`description`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],name:[{type:t,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:t,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],checked:[{type:t,args:[{isSignal:!0,alias:`checked`,required:!1}]},{type:i,args:[`checkedChange`]}],changed:[{type:i,args:[`changed`]}],focused:[{type:i,args:[`focused`]}],blurred:[{type:i,args:[`blurred`]}]}},v=s([r({selector:`ds-toggle`,providers:[{provide:m,useExisting:l(()=>v),multi:!0}],template:h,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[g]})],v)})))()}var y,b,x,S,C,w;function init_toggle_stories(){return(init_toggle_stories=e((()=>{init_toggle$1(),y={title:`Forms/Toggle`,component:v,args:{label:`Email notifications`,description:`Receive a digest when someone mentions you.`,checked:!1,size:`md`,disabled:!1},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}}},b={},x={args:{checked:!0}},S={args:{checked:!0,disabled:!0}},C={args:{label:`Compact mode`,description:void 0}},w=[`Default`,`Checked`,`Disabled`,`LabelOnly`]})))()}init_toggle_stories();export{x as Checked,b as Default,S as Disabled,C as LabelOnly,w as __namedExportsOrder,y as default};