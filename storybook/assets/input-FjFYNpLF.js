import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,D as n,F as r,H as i,Nt as a,O as o,Ot as s,T as c,at as l,dt as u,g as d,j as f,k as p,w as m}from"./angular-platform-T79an1Ps.js";import{n as h,t as g}from"./icon-C68eb0fk.js";import{n as _,t as v}from"./forms-P5mKboFY.js";var y;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9pbnB1dC9pbnB1dC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9pbnB1dC9pbnB1dC5odG1s=e((()=>{y=`<div class="ds-input" [class.ds-input--error]="!!error()">
    @if (label()) {
        <label class="ds-input__label" [for]="inputId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-input__required" aria-hidden="true"
                    >*</span
                >
            }
        </label>
    }

    <div class="ds-input__control">
        @if (prefixIcon()) {
            <ds-icon
                class="ds-input__icon"
                [name]="prefixIcon()!"
                size="sm"
                aria-hidden="true"
            />
        }

        <input
            #inputEl
            class="ds-input__field"
            [id]="inputId()"
            [attr.type]="type()"
            [value]="value()"
            [attr.name]="name() || null"
            [attr.placeholder]="placeholder() || null"
            [attr.autocomplete]="autocomplete() || null"
            [attr.maxlength]="maxlength() ?? null"
            [attr.minlength]="minlength() ?? null"
            [attr.min]="min() ?? null"
            [attr.max]="max() ?? null"
            [attr.step]="step() ?? null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-invalid]="error() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="isDisabled()"
            [readOnly]="readonly()"
            [required]="required()"
            (input)="onInput($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
            (keydown.enter)="onEnter($event)"
        />

        @if (clearable() && value() && !isDisabled() && !readonly()) {
            <button
                type="button"
                class="ds-input__clear"
                aria-label="Clear input"
                (click)="clear()"
            >
                <ds-icon name="x" size="sm" />
            </button>
        }

        @if (suffixIcon()) {
            <ds-icon
                class="ds-input__icon"
                [name]="suffixIcon()!"
                size="sm"
                aria-hidden="true"
            />
        }
    </div>

    @if (error()) {
        <p
            class="ds-input__message ds-input__message--error"
            [id]="errorId()"
        >
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-input__message" [id]="hintId()">{{ hint() }}</p>
    }
</div>
`})))()}var b;function init_input(){return(init_input=e((()=>{b=`:host{font-family:var(--ds-font-family);display:block}.ds-input{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-input__label{align-items:center;gap:var(--ds-space-1);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);color:var(--ds-color-text);display:inline-flex}.ds-input__required{color:var(--ds-color-danger)}.ds-input__control{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-input__control{min-height:var(--ds-touch-target-min)}}.ds-input__control{padding:0 var(--ds-control-padding-x);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-input__control:focus-within{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-input--error .ds-input__control{border-color:var(--ds-color-danger)}.ds-input--error .ds-input__control:focus-within{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-input__field{box-sizing:border-box;min-width:0;height:calc(var(--ds-control-height) - 2px);flex:1}@media (pointer:coarse){.ds-input__field{min-height:var(--ds-touch-target-min)}}.ds-input__field{color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);background:0 0;border:none;outline:none;padding:0;line-height:1.2}@media (pointer:coarse){.ds-input__field{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-input__field{font-size:var(--ds-form-font-size-min)}}.ds-input__field::placeholder{color:var(--ds-color-text-subtle);opacity:1}.ds-input__field:disabled{cursor:not-allowed;color:var(--ds-color-text-subtle);-webkit-text-fill-color:var(--ds-color-text-subtle);opacity:1}.ds-input__icon{color:var(--ds-color-text-subtle);flex:none}.ds-input__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 2px);height:calc(var(--ds-control-height) - 2px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-input__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-input__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;padding:0}@media (hover:hover){.ds-input__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-input__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-input__message{font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);color:var(--ds-color-text-muted);margin:0}.ds-input__message--error{color:var(--ds-color-danger)}`})))()}var x,S;function init_input$1(){return(init_input$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9pbnB1dC9pbnB1dC5odG1s(),init_input(),m(),_(),h(),x=0,S=class DsInput{inputRef=p(`inputEl`);fallbackId=`ds-input-${++x}`;formDisabled=u(!1);onChange=()=>void 0;onTouched=()=>void 0;label=c(void 0);hint=c(void 0);error=c(void 0);placeholder=c(void 0);type=c(`text`);name=c(void 0);id=c(void 0);autocomplete=c(void 0);size=c(void 0);disabled=c(!1);readonly=c(!1);required=c(!1);clearable=c(!1);prefixIcon=c(void 0);suffixIcon=c(void 0);ariaLabel=c(void 0);maxlength=c(void 0);minlength=c(void 0);min=c(void 0);max=c(void 0);step=c(void 0);value=n(``);cleared=o();submitted=o();focused=o();blurred=o();inputId=f(()=>this.id()??this.fallbackId);hintId=f(()=>`${this.inputId()}-hint`);errorId=f(()=>`${this.inputId()}-error`);isDisabled=f(()=>this.disabled()||this.formDisabled());describedBy=f(()=>this.error()?this.errorId():this.hint()?this.hintId():null);writeValue(e){this.value.set(e??``)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onInput(e){let t=e.target;this.value.set(t.value),this.onChange(t.value)}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}onEnter(e){e.preventDefault(),this.submitted.emit(this.value())}clear(){this.isDisabled()||this.readonly()||(this.value.set(``),this.onChange(``),this.onTouched(),this.cleared.emit(),this.inputRef()?.nativeElement.focus())}static propDecorators={inputRef:[{type:d,args:[`inputEl`,{isSignal:!0}]}],label:[{type:t,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:t,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:t,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:t,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],type:[{type:t,args:[{isSignal:!0,alias:`type`,required:!1}]}],name:[{type:t,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:t,args:[{isSignal:!0,alias:`id`,required:!1}]}],autocomplete:[{type:t,args:[{isSignal:!0,alias:`autocomplete`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:t,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:t,args:[{isSignal:!0,alias:`required`,required:!1}]}],clearable:[{type:t,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],prefixIcon:[{type:t,args:[{isSignal:!0,alias:`prefixIcon`,required:!1}]}],suffixIcon:[{type:t,args:[{isSignal:!0,alias:`suffixIcon`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],maxlength:[{type:t,args:[{isSignal:!0,alias:`maxlength`,required:!1}]}],minlength:[{type:t,args:[{isSignal:!0,alias:`minlength`,required:!1}]}],min:[{type:t,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:t,args:[{isSignal:!0,alias:`max`,required:!1}]}],step:[{type:t,args:[{isSignal:!0,alias:`step`,required:!1}]}],value:[{type:t,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:i,args:[`valueChange`]}],cleared:[{type:i,args:[`cleared`]}],submitted:[{type:i,args:[`submitted`]}],focused:[{type:i,args:[`focused`]}],blurred:[{type:i,args:[`blurred`]}]}},S=s([r({selector:`ds-input`,imports:[g],providers:[{provide:v,useExisting:l(()=>S),multi:!0}],template:y,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[b]})],S)})))()}export{init_input$1 as n,S as t};