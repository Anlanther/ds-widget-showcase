import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,In as i,M as a,Mt as o,N as s,Q as c,Rt as l,X as u,jn as d,z as f}from"./angular-platform-DAXuvqrY.js";import{i as p,n as m}from"./forms-DipA68P9.js";var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yYWRpby9yYWRpby5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yYWRpby9yYWRpby5odG1s=e((()=>{h=`<fieldset
    class="ds-radio-group"
    [class.ds-radio-group--invalid]="isInvalid()"
    [attr.aria-invalid]="isInvalid() ? 'true' : null"
    [attr.aria-describedby]="describedBy()"
    [attr.aria-readonly]="readonly() ? 'true' : null"
    [disabled]="isDisabled()"
>
    @if (label()) {
        <legend class="ds-radio-group__legend" [id]="labelId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-radio-group__required" aria-hidden="true">*</span>
            }
        </legend>
    }

    <div
        class="ds-radio-group__options"
        [attr.data-orientation]="orientation()"
        role="radiogroup"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-labelledby]="label() ? labelId() : null"
    >
        @for (option of options(); track option.value) {
            <label
                class="ds-radio"
                [class.ds-radio--disabled]="isOptionDisabled(option)"
                [class.ds-radio--selected]="value() === option.value"
            >
                <input
                    class="ds-radio__input"
                    type="radio"
                    [name]="groupName()"
                    [value]="option.value"
                    [checked]="value() === option.value"
                    [disabled]="isOptionDisabled(option)"
                    [required]="required()"
                    [attr.aria-invalid]="isInvalid() ? 'true' : null"
                    [attr.aria-describedby]="option.description ? null : describedBy()"
                    (change)="onOptionChange($event, option)"
                    (focus)="onFocus($event)"
                    (blur)="onBlur($event)"
                />
                <span class="ds-radio__visual" aria-hidden="true">
                    <span class="ds-radio__dot"></span>
                </span>
                <span class="ds-radio__text">
                    <span class="ds-radio__label">{{ option.label }}</span>
                    @if (option.description) {
                        <span class="ds-radio__description">
                            {{ option.description }}
                        </span>
                    }
                </span>
            </label>
        }
    </div>

    @if (error()) {
        <p class="ds-radio-group__message ds-radio-group__message--error" [id]="errorId()">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-radio-group__message" [id]="hintId()">{{ hint() }}</p>
    }
</fieldset>
`})))()}var g;function init_radio(){return(init_radio=e((()=>{g=`:host{font-family:var(--ds-font-family);display:block}.ds-radio-group{gap:var(--ds-space-1);border:none;flex-direction:column;min-width:0;margin:0;padding:0;display:flex}.ds-radio-group__legend{align-items:center;gap:var(--ds-space-1);margin-bottom:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);padding:0;display:inline-flex}.ds-radio-group__required{color:var(--ds-color-danger)}.ds-radio-group__options{gap:var(--ds-space-3);flex-direction:column;min-width:0;display:flex}.ds-radio-group__options[data-orientation=horizontal]{gap:var(--ds-space-4);flex-flow:wrap}.ds-radio{align-items:flex-start;gap:var(--ds-space-2);min-width:0;display:inline-flex}@media (pointer:coarse){.ds-radio{min-height:var(--ds-touch-target-min)}}.ds-radio{cursor:pointer}.ds-radio__input{opacity:0;pointer-events:none;width:1px;height:1px;margin:0;position:absolute}.ds-radio__visual{box-sizing:border-box;width:var(--ds-icon-size-lg);height:var(--ds-icon-size-lg);margin-top:max(2px, (var(--ds-font-size-md) * var(--ds-line-height-normal) - var(--ds-icon-size-lg)) / 2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);flex:none;justify-content:center;align-items:center;display:inline-flex}.ds-radio__dot{border-radius:var(--ds-radius-full);background:var(--ds-color-primary);width:50%;height:50%;transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);transform:scale(0)}.ds-radio__input:checked+.ds-radio__visual{border-color:var(--ds-color-primary)}.ds-radio__input:checked+.ds-radio__visual .ds-radio__dot{transform:scale(1)}.ds-radio__input:focus-visible+.ds-radio__visual{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-radio--disabled{cursor:not-allowed}.ds-radio--disabled .ds-radio__visual,.ds-radio--disabled .ds-radio__text{opacity:.55}.ds-radio-group--invalid .ds-radio__visual{border-color:var(--ds-color-danger)}.ds-radio__text{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-radio__label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-normal)}.ds-radio__description,.ds-radio-group__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-radio-group__message--error{color:var(--ds-color-danger)}@media (prefers-reduced-motion:reduce){.ds-radio__dot{transition:none}}`})))()}var _,v;function init_radio$1(){return(init_radio$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9yYWRpby9yYWRpby5odG1s(),init_radio(),a(),p(),_=0,v=class DsRadioGroup{fallbackId=`ds-radio-group-${++_}`;formDisabled=l(!1);onChange=()=>void 0;onTouched=()=>void 0;options=s([]);value=t(null);label=s(void 0);hint=s(void 0);error=s(void 0);name=s(void 0);id=s(void 0);ariaLabel=s(void 0);orientation=s(`vertical`);size=s(void 0);disabled=s(!1);readonly=s(!1);required=s(!1);invalid=s(!1);changed=r();focused=r();blurred=r();groupName=f(()=>this.name()??this.id()??this.fallbackId);labelId=f(()=>`${this.id()??this.fallbackId}-label`);hintId=f(()=>`${this.fallbackId}-hint`);errorId=f(()=>`${this.fallbackId}-error`);isDisabled=f(()=>this.disabled()||this.formDisabled());isInvalid=f(()=>!!this.error()||this.invalid());describedBy=f(()=>this.error()?this.errorId():this.hint()?this.hintId():null);writeValue(e){this.value.set(e??null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}isOptionDisabled(e){return this.isDisabled()||!!e.disabled}onOptionChange(e,t){let n=e.target;this.isDisabled()||this.readonly()||t.disabled?n.checked=this.value()===t.value:(this.value.set(t.value),this.onChange(t.value),this.onTouched(),this.changed.emit(t.value))}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}static propDecorators={options:[{type:u,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:c,args:[`valueChange`]}],label:[{type:u,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:u,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:u,args:[{isSignal:!0,alias:`error`,required:!1}]}],name:[{type:u,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:u,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],orientation:[{type:u,args:[{isSignal:!0,alias:`orientation`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:u,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:u,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:u,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:u,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],changed:[{type:c,args:[`changed`]}],focused:[{type:c,args:[`focused`]}],blurred:[{type:c,args:[`blurred`]}]}},v=d([n({selector:`ds-radio-group`,providers:[{provide:m,useExisting:o(()=>v),multi:!0}],template:h,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[g]})],v)})))()}var y,b,x,S,C;function init_radio_stories(){return(init_radio_stories=e((()=>{init_radio$1(),y={title:`Forms/Radio Group`,parameters:{docs:{description:{component:"`ds-radio-group` from `@design-system/forms` renders an accessible radio group fieldset for selecting one option and implements `ControlValueAccessor`.\n\n### When to use\n\n- Use when users must choose exactly one option from a short, visible set of choices.\n\n### When not to use\n\n- Use `ds-checkbox` or `ds-chip-list` for multiple selections, and `ds-toggle` for a single immediate on/off setting.\n- Use `ds-button-toggle-group` for a local mode switch, and `ds-select` when options are long or numerous.\n\n### How to use\n\n- Set `options`, two-way `value`, `label`, `hint`, `error`, `orientation`, and form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-choices.md"}}},component:v,args:{label:`Notification frequency`,value:`weekly`,orientation:`vertical`,required:!0,disabled:!1,invalid:!1,options:[{value:`daily`,label:`Daily`},{value:`weekly`,label:`Weekly`,description:`Every Monday morning.`},{value:`monthly`,label:`Monthly`},{value:`never`,label:`Never`,disabled:!0}]},argTypes:{orientation:{control:`inline-radio`,options:[`vertical`,`horizontal`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},options:{control:`object`}}},b={},x={args:{orientation:`horizontal`}},S={args:{value:null,error:`Choose a notification frequency.`}},C=[`Default`,`Horizontal`,`WithError`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    orientation: "horizontal"
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    value: null,
    error: "Choose a notification frequency."
  }
}`,...S.parameters?.docs?.source}}}})))()}init_radio_stories();export{b as Default,x as Horizontal,S as WithError,C as __namedExportsOrder,y as default};