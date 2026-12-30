import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,G as r,I as i,L as a,M as o,Mt as s,N as c,Pn as l,Q as u,Rt as d,X as f,jn as p,jt as m,kn as h,z as g}from"./angular-platform-BXBICozA.js";import{n as _,t as v}from"./icon-CqtTqNL5.js";import{i as y,n as b}from"./forms-DAuxG5vR.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC9jaGVja2JveC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC9jaGVja2JveC5odG1s=e((()=>{x=`<div class="ds-checkbox" [class.ds-checkbox--invalid]="isInvalid()">
    <label class="ds-checkbox__control" [attr.for]="checkboxId()">
        <input
            #checkboxEl
            class="ds-checkbox__input"
            type="checkbox"
            [id]="checkboxId()"
            [attr.name]="name() || null"
            [checked]="checked()"
            [disabled]="isDisabled()"
            [required]="required()"
            [attr.aria-readonly]="readonly() ? 'true' : null"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-describedby]="describedBy()"
            (change)="onChange_($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
        />
        <span
            class="ds-checkbox__box"
            [class.ds-checkbox__box--checked]="checked() && !indeterminate()"
            [class.ds-checkbox__box--indeterminate]="indeterminate()"
            aria-hidden="true"
        >
            @if (indeterminate()) {
                <span class="ds-checkbox__dash"></span>
            } @else if (checked()) {
                <ds-icon name="check" size="sm" />
            }
        </span>

        @if (label() || description()) {
            <span class="ds-checkbox__text">
                @if (label()) {
                    <span class="ds-checkbox__label">
                        {{ label() }}
                        @if (required()) {
                            <span class="ds-checkbox__required" aria-hidden="true">*</span>
                        }
                    </span>
                }
                @if (description()) {
                    <span class="ds-checkbox__description" [id]="descriptionId()">
                        {{ description() }}
                    </span>
                }
            </span>
        }
    </label>

    @if (error()) {
        <p class="ds-checkbox__message ds-checkbox__message--error" [id]="errorId()">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-checkbox__message" [id]="hintId()">{{ hint() }}</p>
    }
</div>
`})))()}var S;function init_checkbox(){return(init_checkbox=e((()=>{S=`:host{font-family:var(--ds-font-family);display:block}.ds-checkbox{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-checkbox__control{align-items:flex-start;gap:var(--ds-space-2);min-width:0;display:inline-flex}@media (pointer:coarse){.ds-checkbox__control{min-height:var(--ds-touch-target-min)}}.ds-checkbox__control{cursor:pointer}.ds-checkbox__input{opacity:0;pointer-events:none;width:1px;height:1px;margin:0;position:absolute}.ds-checkbox__box{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);margin-top:max(2px, (var(--ds-font-size-md) * var(--ds-line-height-normal) - var(--ds-icon-size-lg)) / 2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-xs);background:var(--ds-color-surface);color:var(--ds-color-on-primary);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none;justify-content:center;align-items:center;display:inline-flex}.ds-checkbox__box--checked,.ds-checkbox__box--indeterminate{border-color:var(--ds-color-primary);background:var(--ds-color-primary)}.ds-checkbox__dash{width:55%;height:max(2px, var(--ds-icon-size-sm) * .18);border-radius:var(--ds-radius-full);background:currentColor}.ds-checkbox__input:focus-visible+.ds-checkbox__box{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-checkbox__input:disabled+.ds-checkbox__box,.ds-checkbox__input:disabled~.ds-checkbox__text{opacity:.55}.ds-checkbox__input:disabled~.ds-checkbox__text{cursor:not-allowed}.ds-checkbox__control:has(.ds-checkbox__input:disabled){cursor:not-allowed}.ds-checkbox--invalid .ds-checkbox__box{border-color:var(--ds-color-danger)}.ds-checkbox--invalid .ds-checkbox__box--checked,.ds-checkbox--invalid .ds-checkbox__box--indeterminate{border-color:var(--ds-color-danger);background:var(--ds-color-danger)}.ds-checkbox__text{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-checkbox__label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-normal)}.ds-checkbox__required{color:var(--ds-color-danger)}.ds-checkbox__description,.ds-checkbox__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-checkbox__message--error{color:var(--ds-color-danger)}`})))()}var C,w;function init_checkbox$1(){return(init_checkbox$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC9jaGVja2JveC5odG1s(),init_checkbox(),o(),y(),_(),C=0,w=class DsCheckbox{inputRef=a(`checkboxEl`);fallbackId=`ds-checkbox-${++C}`;formDisabled=d(!1);formTouched=d(!1);onChange=()=>void 0;onTouched=()=>void 0;label=c(void 0);description=c(void 0);hint=c(void 0);error=c(void 0);size=c(void 0);disabled=c(!1);readonly=c(!1);required=c(!1);invalid=c(!1);name=c(void 0);id=c(void 0);ariaLabel=c(void 0);checked=n(!1);indeterminate=n(!1);changed=i();focused=i();blurred=i();checkboxId=g(()=>this.id()??this.fallbackId);descriptionId=g(()=>`${this.checkboxId()}-description`);hintId=g(()=>`${this.checkboxId()}-hint`);errorId=g(()=>`${this.checkboxId()}-error`);isDisabled=g(()=>this.disabled()||this.formDisabled());isInvalid=g(()=>!!this.error()||this.invalid());describedBy=g(()=>this.error()?this.errorId():this.hint()?this.hintId():this.description()?this.descriptionId():null);constructor(){m(()=>{let e=this.inputRef()?.nativeElement;e&&(e.indeterminate=this.indeterminate())})}writeValue(e){this.checked.set(!!e)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onChange_(e){let t=e.target;if(this.isDisabled()||this.readonly()){t.checked=this.checked();return}let n=t.checked;this.checked.set(n),this.indeterminate()&&this.indeterminate.set(!1),this.onChange(n),this.onTouched(),this.formTouched.set(!0),this.changed.emit(n)}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.formTouched.set(!0),this.blurred.emit(e)}static ctorParameters=()=>[];static propDecorators={inputRef:[{type:t,args:[`checkboxEl`,{isSignal:!0}]}],label:[{type:f,args:[{isSignal:!0,alias:`label`,required:!1}]}],description:[{type:f,args:[{isSignal:!0,alias:`description`,required:!1}]}],hint:[{type:f,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:f,args:[{isSignal:!0,alias:`error`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],name:[{type:f,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:f,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],checked:[{type:f,args:[{isSignal:!0,alias:`checked`,required:!1}]},{type:u,args:[`checkedChange`]}],indeterminate:[{type:f,args:[{isSignal:!0,alias:`indeterminate`,required:!1}]},{type:u,args:[`indeterminateChange`]}],changed:[{type:u,args:[`changed`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},w=h([r({selector:`ds-checkbox`,imports:[v],providers:[{provide:b,useExisting:s(()=>w),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[S]}),p(`design:paramtypes`,[])],w)})))()}export{init_checkbox$1 as n,w as t};