import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,In as o,L as s,M as c,Mt as l,N as u,Nn as d,Q as f,Rt as p,X as m,jn as h,jt as g,wt as _,z as v}from"./angular-platform-DAXuvqrY.js";import{n as y,t as b}from"./icon-Ee1NsuwR.js";import{n as x,t as S}from"./button-lU-jj0SM.js";import{i as C,n as w}from"./forms-DipA68P9.js";import{n as T,t as E}from"./overlay.service-BILAcMQu.js";import{n as D,t as O}from"./date-service-NmoxZHVv.js";var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL3RpbWVwaWNrZXIvdGltZXBpY2tlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL3RpbWVwaWNrZXIvdGltZXBpY2tlci5odG1s=e((()=>{k=`<div class="ds-timepicker" [class.ds-timepicker--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-timepicker__label" [id]="labelId" [for]="inputId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-timepicker__required" aria-hidden="true">*</span>
            }
        </label>
    }

    <div
        #controlEl
        class="ds-timepicker__control"
        [class.ds-timepicker__control--open]="open()"
        [class.ds-timepicker__control--disabled]="isDisabled()"
    >
        <button
            #triggerEl
            type="button"
            class="ds-timepicker__trigger"
            role="combobox"
            aria-haspopup="dialog"
            [id]="inputId()"
            [attr.name]="name() || null"
            [attr.aria-expanded]="open()"
            [attr.aria-controls]="open() ? panelId : null"
            [attr.aria-labelledby]="label() ? labelId : null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-readonly]="readonly() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="isDisabled()"
            (click)="onTriggerClick()"
            (keydown)="onTriggerKeydown($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
        >
            <ds-icon
                class="ds-timepicker__icon"
                name="clock"
                size="sm"
                aria-hidden="true"
            />
            <span
                class="ds-timepicker__value"
                [class.ds-timepicker__value--placeholder]="!hasValue()"
            >
                {{ displayText() }}
            </span>
            <ds-icon
                class="ds-timepicker__chevron"
                name="chevron-down"
                size="sm"
                aria-hidden="true"
            />
        </button>

        @if (showClear()) {
            <button
                type="button"
                class="ds-timepicker__clear"
                [attr.aria-label]="clearLabel()"
                (click)="clear($event)"
            >
                <ds-icon name="x" size="sm" />
            </button>
        }
    </div>

    @if (error()) {
        <p class="ds-timepicker__message ds-timepicker__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-timepicker__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <div
        class="ds-timepicker__panel"
        role="dialog"
        [id]="panelId"
        [attr.aria-label]="dialogLabel()"
    >
        <div class="ds-timepicker__fields">
            <label class="ds-timepicker__field">
                <span class="ds-timepicker__field-label">{{ hourLabel() }}</span>
                <select
                    class="ds-timepicker__select"
                    autofocus
                    [attr.aria-label]="hourLabel()"
                    [value]="hour()"
                    (change)="onHourChange($event)"
                >
                    @for (option of hourOptions; track option) {
                        <option [value]="option" [selected]="option === hour()">
                            {{ pad(option) }}
                        </option>
                    }
                </select>
            </label>

            <label class="ds-timepicker__field">
                <span class="ds-timepicker__field-label">{{ minuteLabel() }}</span>
                <select
                    class="ds-timepicker__select"
                    [attr.aria-label]="minuteLabel()"
                    [value]="minute()"
                    (change)="onMinuteChange($event)"
                >
                    @for (option of minuteOptions; track option) {
                        <option [value]="option" [selected]="option === minute()">
                            {{ pad(option) }}
                        </option>
                    }
                </select>
            </label>

            @if (showSeconds()) {
                <label class="ds-timepicker__field">
                    <span class="ds-timepicker__field-label">{{ secondLabel() }}</span>
                    <select
                        class="ds-timepicker__select"
                        [attr.aria-label]="secondLabel()"
                        [value]="second()"
                        (change)="onSecondChange($event)"
                    >
                        @for (option of secondOptions; track option) {
                            <option [value]="option" [selected]="option === second()">
                                {{ pad(option) }}
                            </option>
                        }
                    </select>
                </label>
            }
        </div>

        <div class="ds-timepicker__footer">
            <ds-button variant="ghost" (clicked)="selectNow()">
                {{ nowLabel() }}
            </ds-button>
            @if (clearable() && hasValue()) {
                <ds-button variant="ghost" (clicked)="clearInternal()">
                    {{ clearLabel() }}
                </ds-button>
            }
            <ds-button variant="secondary" (clicked)="onDone()">
                {{ doneLabel() }}
            </ds-button>
        </div>
    </div>
</ng-template>
`})))()}var A;function init_timepicker(){return(init_timepicker=e((()=>{A=`:host{font-family:var(--ds-font-family);display:block}.ds-timepicker{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-timepicker__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-timepicker__required{color:var(--ds-color-danger)}.ds-timepicker__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-timepicker__control{min-height:var(--ds-touch-target-min)}}.ds-timepicker__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-timepicker__control:focus-within,.ds-timepicker__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-timepicker--invalid .ds-timepicker__control{border-color:var(--ds-color-danger)}.ds-timepicker--invalid .ds-timepicker__control:focus-within,.ds-timepicker--invalid .ds-timepicker__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-timepicker__control--disabled{opacity:.55}.ds-timepicker__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-timepicker__trigger{min-height:var(--ds-touch-target-min)}}.ds-timepicker__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-timepicker__trigger:focus{outline:none}.ds-timepicker__trigger:disabled{cursor:not-allowed}.ds-timepicker__icon,.ds-timepicker__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-timepicker__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-timepicker__value--placeholder{color:var(--ds-color-text-subtle)}.ds-timepicker__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-timepicker__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-timepicker__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-timepicker__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-timepicker__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-timepicker__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-timepicker__message--error{color:var(--ds-color-danger)}.ds-timepicker__panel{box-sizing:border-box;gap:var(--ds-space-4);min-width:min(var(--ds-size-base) * 11, 100vw - var(--ds-space-5) * 2);max-width:calc(100vw - var(--ds-space-5) * 2);max-height:calc(100vh - var(--ds-space-5) * 2);flex-direction:column;display:flex}@supports (height:100dvh){.ds-timepicker__panel{max-height:calc(100dvh - var(--ds-space-5) * 2)}}.ds-timepicker__panel{padding:var(--ds-space-4);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-timepicker-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@keyframes ds-timepicker-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-timepicker__panel{animation:none}}.ds-timepicker__fields{align-items:flex-end;gap:var(--ds-space-3);flex-wrap:wrap;display:flex}.ds-timepicker__field{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-timepicker__field-label{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-timepicker__select{box-sizing:border-box;height:calc(var(--ds-control-height) - var(--ds-space-1) * 2)}@media (pointer:coarse){.ds-timepicker__select{min-height:var(--ds-touch-target-min)}}.ds-timepicker__select{padding:0 var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-sm);background:var(--ds-color-surface);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);font-variant-numeric:tabular-nums;cursor:pointer}@media (pointer:coarse){.ds-timepicker__select{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-timepicker__select{font-size:var(--ds-form-font-size-min)}}.ds-timepicker__select:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-timepicker__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;display:flex}`})))()}function pad2(e){return String(e).padStart(2,`0`)}function timeDateTime(e,t,n){return O.parse(`1970-01-01T${pad2(e)}:${pad2(t)}:${pad2(n)}`,{zone:`UTC`})}function parseTime(e){if(!e)return{hour:0,minute:0,second:0};let t=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(e.trim());if(!t)return{hour:0,minute:0,second:0};let n=timeDateTime(Math.min(23,Math.max(0,Number(t[1]))),Math.min(59,Math.max(0,Number(t[2]))),Math.min(59,Math.max(0,Number(t[3]??`0`))));return n.isValid?{hour:n.hour,minute:n.minute,second:n.second}:{hour:0,minute:0,second:0}}function formatTime(e,t,n,r){let i=timeDateTime(e,t,n);return i.isValid?O.format(i,r?`HH:mm:ss`:`HH:mm`):``}var j,M;function init_timepicker$1(){return(init_timepicker$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL3RpbWVwaWNrZXIvdGltZXBpY2tlci5odG1s(),init_timepicker(),c(),C(),D(),x(),y(),T(),j=0,M=class DsTimepicker{overlayService=r(E);fallbackId=`ds-timepicker-${++j}`;controlRef=s(`controlEl`);triggerRef=s(`triggerEl`);templateRef=s(`overlayTemplate`);formDisabled=p(!1);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;value=n(null);open=n(!1);label=u(void 0);hint=u(void 0);error=u(void 0);placeholder=u(`Select time`);size=u(void 0);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);clearable=u(!1);name=u(void 0);id=u(void 0);ariaLabel=u(void 0);showSeconds=u(!1);hourCycle=u(`h23`);hourLabel=u(`Hour`);minuteLabel=u(`Minute`);secondLabel=u(`Second`);dialogLabel=u(`Select time`);nowLabel=u(`Now`);doneLabel=u(`Done`);clearLabel=u(`Clear time`);changed=a();cleared=a();opened=a();closed=a();focused=a();blurred=a();hourOptions=Array.from({length:24},(e,t)=>t);minuteOptions=Array.from({length:60},(e,t)=>t);secondOptions=Array.from({length:60},(e,t)=>t);inputId=v(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=v(()=>this.disabled()||this.formDisabled());isInvalid=v(()=>!!this.error()||this.invalid());hour=v(()=>parseTime(this.value()).hour);minute=v(()=>parseTime(this.value()).minute);second=v(()=>parseTime(this.value()).second);hasValue=v(()=>!!this.value());displayText=v(()=>{let e=this.value();if(!e)return this.placeholder();let t=parseTime(e);if(this.hourCycle()===`h12`){let e=timeDateTime(t.hour,t.minute,t.second);return e.isValid?O.format(e,this.showSeconds()?`h:mm:ss a`:`h:mm a`):this.placeholder()}return formatTime(t.hour,t.minute,t.second,this.showSeconds())});describedBy=v(()=>this.error()?this.errorId:this.hint()?this.hintId:null);showClear=v(()=>this.clearable()&&this.hasValue()&&!this.isDisabled()&&!this.readonly());constructor(){g(()=>{let e=this.open(),t=this.templateRef(),n=this.controlRef()?.nativeElement;e&&t&&n&&!this.overlayRef?this.openOverlay(t,n):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),r(_).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){if(!e){this.value.set(null);return}let t=parseTime(e);this.value.set(formatTime(t.hour,t.minute,t.second,this.showSeconds()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}pad(e){return pad2(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.closeOverlay(`trigger`):this.open.set(!0))}onTriggerKeydown(e){this.isDisabled()||e.key===`ArrowDown`&&(e.preventDefault(),this.open()||this.open.set(!0))}onHourChange(e){let t=e.target;this.updateTime(Number(t.value),this.minute(),this.second())}onMinuteChange(e){let t=e.target;this.updateTime(this.hour(),Number(t.value),this.second())}onSecondChange(e){let t=e.target;this.updateTime(this.hour(),this.minute(),Number(t.value))}selectNow(){if(this.isDisabled()||this.readonly())return;let e=O.now();this.updateTime(e.hour,e.minute,e.second)}clearInternal(){this.isDisabled()||this.readonly()||(this.value.set(null),this.onChange(null),this.onTouched(),this.changed.emit(null),this.cleared.emit(),this.closeOverlay(`clear`),this.triggerRef()?.nativeElement.focus())}onDone(){this.closeOverlay(`done`),this.triggerRef()?.nativeElement.focus()}clear(e){e.stopPropagation(),this.clearInternal()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}updateTime(e,t,n){if(this.isDisabled()||this.readonly())return;let r=formatTime(Math.min(23,Math.max(0,e)),Math.min(59,Math.max(0,t)),Math.min(59,Math.max(0,n)),this.showSeconds());this.value.set(r),this.onChange(r),this.onTouched(),this.changed.emit(r)}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:`bottom-start`,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!0,focusOnOpen:!0,restoreFocus:!0,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}static ctorParameters=()=>[];static propDecorators={controlRef:[{type:t,args:[`controlEl`,{isSignal:!0}]}],triggerRef:[{type:t,args:[`triggerEl`,{isSignal:!0}]}],templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],value:[{type:m,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:f,args:[`valueChange`]}],open:[{type:m,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:f,args:[`openChange`]}],label:[{type:m,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:m,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:m,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:m,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:m,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:m,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:m,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:m,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:m,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:m,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:m,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:m,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:m,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],showSeconds:[{type:m,args:[{isSignal:!0,alias:`showSeconds`,required:!1}]}],hourCycle:[{type:m,args:[{isSignal:!0,alias:`hourCycle`,required:!1}]}],hourLabel:[{type:m,args:[{isSignal:!0,alias:`hourLabel`,required:!1}]}],minuteLabel:[{type:m,args:[{isSignal:!0,alias:`minuteLabel`,required:!1}]}],secondLabel:[{type:m,args:[{isSignal:!0,alias:`secondLabel`,required:!1}]}],dialogLabel:[{type:m,args:[{isSignal:!0,alias:`dialogLabel`,required:!1}]}],nowLabel:[{type:m,args:[{isSignal:!0,alias:`nowLabel`,required:!1}]}],doneLabel:[{type:m,args:[{isSignal:!0,alias:`doneLabel`,required:!1}]}],clearLabel:[{type:m,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],changed:[{type:f,args:[`changed`]}],cleared:[{type:f,args:[`cleared`]}],opened:[{type:f,args:[`opened`]}],closed:[{type:f,args:[`closed`]}],focused:[{type:f,args:[`focused`]}],blurred:[{type:f,args:[`blurred`]}]}},M=h([i({selector:`ds-timepicker`,imports:[S,b],providers:[{provide:w,useExisting:l(()=>M),multi:!0}],template:k,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[A]}),d(`design:paramtypes`,[])],M)})))()}var N,P,F,I,L,R;function init_timepicker_stories(){return(init_timepicker_stories=e((()=>{init_timepicker$1(),N={title:`Pickers/Timepicker`,parameters:{docs:{description:{component:"`ds-timepicker` from `@design-system/pickers` is a form field time picker with an hour, minute, and optional second selection dialog, 12 and 24 hour cycles, clear action, and Angular forms support.\n\n### When to use\n\n- Use for form fields that require choosing a time of day.\n\n### When not to use\n\n- Use `ds-datepicker` or `ds-calendar` for date selection, and `ds-input` for free-form text.\n\n### How to use\n\n- Set two-way `value` and `open`, `showSeconds`, `hourCycle`, `label`, `hint`, `error`, `placeholder`, `clearable`, `placement`, and form state inputs; configure hour, minute, second, and dialog action labels as needed.\n- Listen to `changed`, `cleared`, `opened`, `closed`, `focused`, and `blurred`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/pickers/docs/design-system-components-pickers.md"}}},args:{label:`Start time`,value:`09:30`,placeholder:`Select time`,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,showSeconds:!1,hourCycle:`h23`},argTypes:{hourCycle:{control:`inline-radio`,options:[`h23`,`h12`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e},moduleMetadata:{imports:[M]},template:`
            <ds-timepicker
                [(value)]="value"
                [label]="label"
                [placeholder]="placeholder"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [error]="error"
                [showSeconds]="showSeconds"
                [hourCycle]="hourCycle"
                [size]="size"
            />
        `})},P={},F={args:{value:`14:45`,hourCycle:`h12`}},I={args:{value:`09:30:15`,showSeconds:!0}},L={args:{value:null,required:!0,error:`Choose a start time.`}},R=[`Default`,`TwelveHour`,`WithSeconds`,`WithError`],P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  args: {
    value: "14:45",
    hourCycle: "h12"
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    value: "09:30:15",
    showSeconds: true
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  args: {
    value: null,
    required: true,
    error: "Choose a start time."
  }
}`,...L.parameters?.docs?.source}}}})))()}init_timepicker_stories();export{P as Default,F as TwelveHour,L as WithError,I as WithSeconds,R as __namedExportsOrder,N as default};