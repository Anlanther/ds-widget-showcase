import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,D as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,at as l,dt as u,j as d,w as f}from"./angular-platform-T79an1Ps.js";import{n as p,t as m}from"./icon-C68eb0fk.js";import{n as h,t as g}from"./forms-P5mKboFY.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9idXR0b24tdG9nZ2xlL2J1dHRvbi10b2dnbGUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9idXR0b24tdG9nZ2xlL2J1dHRvbi10b2dnbGUuaHRtbA=e((()=>{_=`<div class="ds-button-toggle" [class.ds-button-toggle--invalid]="isInvalid()">
    @if (label()) {
        <span class="ds-button-toggle__label" [id]="labelId">
            {{ label() }}
            @if (required()) {
                <span class="ds-button-toggle__required" aria-hidden="true">*</span>
            }
        </span>
    }

    <div
        class="ds-button-toggle__group"
        role="group"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-labelledby]="label() ? labelId : null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.data-orientation]="orientation()"
        [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
        @for (option of options(); track option.value) {
            <button
                type="button"
                class="ds-button-toggle__button"
                [class.ds-button-toggle__button--selected]="isSelected(option.value)"
                [disabled]="isOptionDisabled(option)"
                [attr.aria-pressed]="isSelected(option.value)"
                [attr.aria-label]="option.label ? null : (option.ariaLabel ?? null)"
                (click)="onClick(option)"
                (focus)="onFocus($event)"
                (blur)="onBlur($event)"
            >
                @if (option.icon) {
                    <ds-icon [name]="option.icon" size="sm" aria-hidden="true" />
                }
                <span class="ds-button-toggle__button-label">{{ option.label }}</span>
            </button>
        }
    </div>

    @if (error()) {
        <p class="ds-button-toggle__message ds-button-toggle__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-button-toggle__message" [id]="hintId">{{ hint() }}</p>
    }
</div>
`})))()}var v;function init_button_toggle(){return(init_button_toggle=e((()=>{v=`:host{font-family:var(--ds-font-family);display:block}.ds-button-toggle{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-button-toggle__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-button-toggle__required{color:var(--ds-color-danger)}.ds-button-toggle__group{box-sizing:border-box;width:fit-content;padding:var(--ds-space-1);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface-sunken);align-items:stretch;gap:1px;display:inline-flex}.ds-button-toggle__group[data-orientation=vertical]{flex-direction:column}.ds-button-toggle__group[data-full-width=true]{width:100%;display:flex}.ds-button-toggle--invalid .ds-button-toggle__group{border-color:var(--ds-color-danger)}.ds-button-toggle__button{box-sizing:border-box;justify-content:center;align-items:center;gap:var(--ds-space-2);min-height:calc(var(--ds-control-height) - var(--ds-space-1) * 2 - 2px);display:inline-flex}@media (pointer:coarse){.ds-button-toggle__button{min-height:var(--ds-touch-target-min)}}.ds-button-toggle__button{padding:0 var(--ds-control-padding-x);border-radius:var(--ds-radius-sm);color:var(--ds-color-text-muted);font-family:inherit;font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);white-space:nowrap;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:1px solid #0000;flex:1;line-height:1.1}@media (hover:hover){.ds-button-toggle__button:hover:not(:disabled){background:var(--ds-color-surface);color:var(--ds-color-text)}}.ds-button-toggle__button:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-button-toggle__button:disabled{opacity:.5;cursor:not-allowed}.ds-button-toggle__button--selected{border-color:var(--ds-color-primary-border);background:var(--ds-color-surface);color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold);box-shadow:var(--ds-shadow-xs)}.ds-button-toggle__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-button-toggle__message--error{color:var(--ds-color-danger)}`})))()}var y,b;function init_button_toggle$1(){return(init_button_toggle$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9idXR0b24tdG9nZ2xlL2J1dHRvbi10b2dnbGUuaHRtbA(),init_button_toggle(),f(),h(),p(),y=0,b=class DsButtonToggleGroup{fallbackId=`ds-button-toggle-${++y}`;formDisabled=u(!1);onChange=()=>void 0;onTouched=()=>void 0;options=c([]);value=n(null);selectionMode=c(`single`);label=c(void 0);hint=c(void 0);error=c(void 0);ariaLabel=c(void 0);orientation=c(`horizontal`);size=c(void 0);disabled=c(!1);readonly=c(!1);required=c(!1);invalid=c(!1);fullWidth=c(!1);changed=o();focused=o();blurred=o();labelId=`${this.fallbackId}-label`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isMultiple=d(()=>this.selectionMode()===`multiple`);isDisabled=d(()=>this.disabled()||this.formDisabled());isInvalid=d(()=>!!this.error()||this.invalid());describedBy=d(()=>this.error()?this.errorId:this.hint()?this.hintId:null);writeValue(e){Array.isArray(e)?this.value.set([...e]):typeof e==`string`?this.value.set(e):this.value.set(null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}isOptionDisabled(e){return this.isDisabled()||!!e.disabled}isSelected(e){let t=this.value();return Array.isArray(t)?t.includes(e):t===e}onClick(e){if(this.isOptionDisabled(e)||this.readonly())return;let t;if(this.isMultiple()){let n=Array.isArray(this.value())?[...this.value()]:[],r=n.indexOf(e.value);r>=0?n.splice(r,1):n.push(e.value),t=n}else t=this.value()===e.value?null:e.value;this.value.set(t),this.onChange(t),this.onTouched(),this.changed.emit(t)}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}static propDecorators={options:[{type:t,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:t,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:i,args:[`valueChange`]}],selectionMode:[{type:t,args:[{isSignal:!0,alias:`selectionMode`,required:!1}]}],label:[{type:t,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:t,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:t,args:[{isSignal:!0,alias:`error`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],orientation:[{type:t,args:[{isSignal:!0,alias:`orientation`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:t,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:t,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:t,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],fullWidth:[{type:t,args:[{isSignal:!0,alias:`fullWidth`,required:!1}]}],changed:[{type:i,args:[`changed`]}],focused:[{type:i,args:[`focused`]}],blurred:[{type:i,args:[`blurred`]}]}},b=s([r({selector:`ds-button-toggle-group`,imports:[m],providers:[{provide:g,useExisting:l(()=>b),multi:!0}],template:_,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[v]})],b)})))()}var x,S,C,w,T,E;function init_button_toggle_stories(){return(init_button_toggle_stories=e((()=>{init_button_toggle$1(),x={title:`Forms/Button Toggle`,component:b,args:{label:`Text alignment`,value:`left`,selectionMode:`single`,orientation:`horizontal`,size:`md`,disabled:!1,required:!1,invalid:!1,options:[{value:`left`,label:`Left`,icon:`chevron-left`},{value:`center`,label:`Center`},{value:`right`,label:`Right`,icon:`chevron-right`}]},argTypes:{selectionMode:{control:`inline-radio`,options:[`single`,`multiple`]},orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`},value:{control:`object`}}},S={},C={args:{orientation:`vertical`}},w={args:{label:`Formatting`,selectionMode:`multiple`,value:[`bold`],options:[{value:`bold`,label:`Bold`},{value:`italic`,label:`Italic`},{value:`underline`,label:`Underline`}]}},T={args:{value:null,error:`Pick an alignment.`}},E=[`Default`,`Vertical`,`Multiple`,`WithError`]})))()}init_button_toggle_stories();export{S as Default,w as Multiple,C as Vertical,T as WithError,E as __namedExportsOrder,x as default};