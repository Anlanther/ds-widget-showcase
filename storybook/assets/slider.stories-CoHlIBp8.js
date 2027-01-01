import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,G as n,I as r,In as i,M as a,Mt as o,N as s,Q as c,Rt as l,X as u,jn as d,z as f}from"./angular-platform-DAXuvqrY.js";import{i as p,n as m}from"./forms-DipA68P9.js";var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zbGlkZXIvc2xpZGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zbGlkZXIvc2xpZGVyLmh0bWw=e((()=>{h=`<div class="ds-slider" [class.ds-slider--invalid]="isInvalid()">
    @if (label() || showValue()) {
        <div class="ds-slider__header">
            @if (label()) {
                <label class="ds-slider__label" [id]="labelId" [for]="inputId">
                    {{ label() }}
                    @if (required()) {
                        <span class="ds-slider__required" aria-hidden="true">*</span>
                    }
                </label>
            }
            @if (showValue()) {
                <span class="ds-slider__value">{{ valueText() }}</span>
            }
        </div>
    }

    <div
        class="ds-slider__track"
        [style.--ds-slider-start]="startPercent()"
        [style.--ds-slider-end]="endPercent()"
    >
        @if (range()) {
            <input
                class="ds-slider__input ds-slider__input--range"
                type="range"
                [attr.aria-label]="startLabel()"
                [attr.aria-valuetext]="valueText()"
                [attr.aria-describedby]="describedBy()"
                [attr.aria-invalid]="isInvalid() ? 'true' : null"
                [attr.aria-readonly]="readonly() ? 'true' : null"
                [min]="min()"
                [max]="max()"
                [step]="step()"
                [value]="rangeValue()[0]"
                [disabled]="isDisabled()"
                (input)="onRangeInput(0, $event)"
                (focus)="onFocus($event)"
                (blur)="onBlur($event)"
            />
            <input
                class="ds-slider__input ds-slider__input--range"
                type="range"
                [attr.aria-label]="endLabel()"
                [attr.aria-valuetext]="valueText()"
                [attr.aria-describedby]="describedBy()"
                [attr.aria-invalid]="isInvalid() ? 'true' : null"
                [attr.aria-readonly]="readonly() ? 'true' : null"
                [min]="min()"
                [max]="max()"
                [step]="step()"
                [value]="rangeValue()[1]"
                [disabled]="isDisabled()"
                (input)="onRangeInput(1, $event)"
                (focus)="onFocus($event)"
                (blur)="onBlur($event)"
            />
        } @else {
            <input
                #singleInput
                class="ds-slider__input"
                type="range"
                [id]="inputId"
                [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
                [attr.aria-labelledby]="label() ? labelId : null"
                [attr.aria-valuetext]="valueText()"
                [attr.aria-describedby]="describedBy()"
                [attr.aria-invalid]="isInvalid() ? 'true' : null"
                [attr.aria-readonly]="readonly() ? 'true' : null"
                [min]="min()"
                [max]="max()"
                [step]="step()"
                [value]="singleValue()"
                [disabled]="isDisabled()"
                (input)="onSingleInput($event)"
                (focus)="onFocus($event)"
                (blur)="onBlur($event)"
            />
        }
    </div>

    @if (error()) {
        <p class="ds-slider__message ds-slider__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-slider__message" [id]="hintId">{{ hint() }}</p>
    }
</div>
`})))()}var g;function init_slider(){return(init_slider=e((()=>{g=`:host{font-family:var(--ds-font-family);display:block}.ds-slider{--ds-slider-active:var(--ds-color-primary);gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-slider--invalid{--ds-slider-active:var(--ds-color-danger)}.ds-slider__header{justify-content:space-between;align-items:center;gap:var(--ds-space-3);min-width:0;display:flex}.ds-slider__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-slider__required{color:var(--ds-color-danger)}.ds-slider__value{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;line-height:var(--ds-line-height-tight)}.ds-slider__track{height:var(--ds-icon-size-lg);min-width:0;position:relative}@media (pointer:coarse){.ds-slider__track{height:var(--ds-touch-target-min)}}.ds-slider__track:before{content:"";height:max(4px, var(--ds-size-base) * .22);border-radius:var(--ds-radius-full);background:linear-gradient(to right, var(--ds-color-border) 0%, var(--ds-color-border) var(--ds-slider-start,0%), var(--ds-slider-active) var(--ds-slider-start,0%), var(--ds-slider-active) var(--ds-slider-end,0%), var(--ds-color-border) var(--ds-slider-end,0%), var(--ds-color-border) 100%);pointer-events:none;position:absolute;top:50%;left:0;right:0;transform:translateY(-50%)}.ds-slider__input{box-sizing:border-box;appearance:none;cursor:pointer;background:0 0;width:100%;height:100%;margin:0;padding:0;position:absolute;inset:0}.ds-slider__input:focus{outline:none}.ds-slider__input::-webkit-slider-runnable-track{background:0 0;height:100%}.ds-slider__input::-moz-range-track{background:0 0;height:100%}.ds-slider__input::-webkit-slider-thumb{box-sizing:border-box;appearance:none;width:calc(var(--ds-size-base) * .5);height:calc(var(--ds-size-base) * .5);margin-top:calc((var(--ds-icon-size-lg) - var(--ds-size-base) * .5) / 2);border:2px solid var(--ds-slider-active);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);box-shadow:var(--ds-shadow-sm)}.ds-slider__input::-moz-range-thumb{box-sizing:border-box;width:calc(var(--ds-size-base) * .5);height:calc(var(--ds-size-base) * .5);border:2px solid var(--ds-slider-active);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);box-shadow:var(--ds-shadow-sm)}.ds-slider__input:focus-visible::-webkit-slider-thumb{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-slider__input:focus-visible::-moz-range-thumb{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-slider__input--range{pointer-events:none}.ds-slider__input--range::-webkit-slider-thumb{pointer-events:auto}.ds-slider__input--range::-moz-range-thumb{pointer-events:auto}.ds-slider__input:disabled{cursor:not-allowed;opacity:.55}@media (pointer:coarse){.ds-slider__input::-webkit-slider-runnable-track{height:var(--ds-touch-target-min)}.ds-slider__input::-moz-range-track{height:var(--ds-touch-target-min)}.ds-slider__input::-webkit-slider-thumb{width:calc(var(--ds-size-base) * .9);height:calc(var(--ds-size-base) * .9);margin-top:calc((var(--ds-touch-target-min) - var(--ds-size-base) * .9) / 2)}.ds-slider__input::-moz-range-thumb{width:calc(var(--ds-size-base) * .9);height:calc(var(--ds-size-base) * .9)}}.ds-slider__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-slider__message--error{color:var(--ds-color-danger)}`})))()}var _,v;function init_slider$1(){return(init_slider$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zbGlkZXIvc2xpZGVyLmh0bWw(),init_slider(),a(),p(),_=0,v=class DsSlider{fallbackId=`ds-slider-${++_}`;formDisabled=l(!1);onChange=()=>void 0;onTouched=()=>void 0;value=t(0);min=s(0);max=s(100);step=s(1);range=s(!1);label=s(void 0);hint=s(void 0);error=s(void 0);ariaLabel=s(void 0);startLabel=s(`Minimum`);endLabel=s(`Maximum`);showValue=s(!1);formatValue=s(void 0);size=s(void 0);disabled=s(!1);readonly=s(!1);required=s(!1);invalid=s(!1);changed=r();focused=r();blurred=r();inputId=`${this.fallbackId}-input`;labelId=`${this.fallbackId}-label`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=f(()=>this.disabled()||this.formDisabled());isInvalid=f(()=>!!this.error()||this.invalid());describedBy=f(()=>this.error()?this.errorId:this.hint()?this.hintId:null);singleValue=f(()=>{let e=this.value(),t=Array.isArray(e)?e[0]:Number(e);return this.clamp(t)});rangeValue=f(()=>{let e=this.value();if(!Array.isArray(e))return[this.normalizedMin(),this.normalizedMax()];let t=this.clamp(Number(e[0])),n=this.clamp(Number(e[1]));return t<=n?[t,n]:[n,t]});startPercent=f(()=>this.range()?`${this.toPercent(this.rangeValue()[0])}%`:`0%`);endPercent=f(()=>this.range()?`${this.toPercent(this.rangeValue()[1])}%`:`${this.toPercent(this.singleValue())}%`);valueText=f(()=>{if(this.range()){let[e,t]=this.rangeValue();return`${this.format(e)} - ${this.format(t)}`}return this.format(this.singleValue())});writeValue(e){if(Array.isArray(e)){let t=this.clamp(Number(e[0])),n=this.clamp(Number(e[1]));this.value.set(t<=n?[t,n]:[n,t])}else typeof e==`number`&&Number.isFinite(e)&&this.value.set(this.clamp(e))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onSingleInput(e){let t=e.target;if(this.isDisabled()||this.readonly()){t.value=String(this.singleValue());return}let n=this.clamp(Number(t.value));this.value.set(n),this.onChange(n),this.onTouched(),this.changed.emit(n)}onRangeInput(e,t){let n=t.target,r=this.rangeValue();if(this.isDisabled()||this.readonly()){n.value=String(r[e]);return}let i=this.clamp(Number(n.value)),a=e===0?[Math.min(i,r[1]),r[1]]:[r[0],Math.max(i,r[0])];this.value.set(a),this.onChange(a),this.onTouched(),this.changed.emit(a)}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}format(e){let t=this.formatValue();return t?t(e):String(e)}normalizedMin(){return Number.isFinite(this.min())?this.min():0}normalizedMax(){return Number.isFinite(this.max())?this.max():100}clamp(e){let t=this.normalizedMin(),n=this.normalizedMax();return Math.min(Math.max(Number.isFinite(e)?e:t,t),Math.max(t,n))}toPercent(e){let t=this.normalizedMin(),n=this.normalizedMax();return n<=t?0:Math.min(100,Math.max(0,(e-t)/(n-t)*100))}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:c,args:[`valueChange`]}],min:[{type:u,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:u,args:[{isSignal:!0,alias:`max`,required:!1}]}],step:[{type:u,args:[{isSignal:!0,alias:`step`,required:!1}]}],range:[{type:u,args:[{isSignal:!0,alias:`range`,required:!1}]}],label:[{type:u,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:u,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:u,args:[{isSignal:!0,alias:`error`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],startLabel:[{type:u,args:[{isSignal:!0,alias:`startLabel`,required:!1}]}],endLabel:[{type:u,args:[{isSignal:!0,alias:`endLabel`,required:!1}]}],showValue:[{type:u,args:[{isSignal:!0,alias:`showValue`,required:!1}]}],formatValue:[{type:u,args:[{isSignal:!0,alias:`formatValue`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:u,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:u,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:u,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:u,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],changed:[{type:c,args:[`changed`]}],focused:[{type:c,args:[`focused`]}],blurred:[{type:c,args:[`blurred`]}]}},v=d([n({selector:`ds-slider`,providers:[{provide:m,useExisting:o(()=>v),multi:!0}],template:h,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[g]})],v)})))()}var y,b,x,S,C,w;function init_slider_stories(){return(init_slider_stories=e((()=>{init_slider$1(),y={title:`Forms/Slider`,parameters:{docs:{description:{component:'`ds-slider` from `@design-system/forms` is a single-value or range slider with labels, value formatting, and Angular forms support.\n\n### When to use\n\n- Use for selecting a numeric value or range from a bounded interval where approximate adjustment is acceptable.\n\n### When not to use\n\n- Use `ds-input` with `type="number"` for precise numeric entry.\n- Use `ds-select` or `ds-radio-group` for discrete fixed options.\n\n### How to use\n\n- Set two-way `value`, `min`, `max`, `step`, `range`, `label`, `hint`, `error`, `showValue`, `formatValue`, `startLabel`, `endLabel`, and form state inputs; listen to `changed`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-controls.md'}}},component:v,args:{label:`Volume`,value:40,min:0,max:100,step:1,range:!1,showValue:!0,disabled:!1,readonly:!1,required:!1,invalid:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},value:{control:`object`}}},b={},x={args:{label:`Price range`,range:!0,value:[25,75],showValue:!0}},S={args:{label:`Budget`,value:0,invalid:!0,error:`Budget must be greater than zero.`}},C={args:{disabled:!0}},w=[`Default`,`Range`,`WithError`,`Disabled`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Price range",
    range: true,
    value: [25, 75],
    showValue: true
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Budget",
    value: 0,
    invalid: true,
    error: "Budget must be greater than zero."
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...C.parameters?.docs?.source}}}})))()}init_slider_stories();export{b as Default,C as Disabled,x as Range,S as WithError,w as __namedExportsOrder,y as default};