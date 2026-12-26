import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,Nt as s,O as c,Ot as l,T as u,at as d,ct as f,dt as p,g as m,it as h,j as g,k as _,w as v}from"./angular-platform-T79an1Ps.js";import{n as y,t as b}from"./icon-C68eb0fk.js";import{n as x,t as S}from"./button-4QWwh3Gi.js";import{n as C,t as w}from"./icon-button-CsEZ6Tej.js";import{n as T,t as E}from"./forms-P5mKboFY.js";import{n as D,t as O}from"./overlay.service-BPwoCb22.js";import{n as k,t as A}from"./date-service-BxkwUogO.js";var j;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s=e((()=>{j=`<div class="ds-datepicker" [class.ds-datepicker--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-datepicker__label" [id]="labelId" [for]="inputId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-datepicker__required" aria-hidden="true">*</span>
            }
        </label>
    }

    <div
        #controlEl
        class="ds-datepicker__control"
        [class.ds-datepicker__control--open]="open()"
        [class.ds-datepicker__control--disabled]="isDisabled()"
    >
        <button
            #triggerEl
            type="button"
            class="ds-datepicker__trigger"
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
                class="ds-datepicker__icon"
                name="calendar"
                size="sm"
                aria-hidden="true"
            />
            <span
                class="ds-datepicker__value"
                [class.ds-datepicker__value--placeholder]="!hasSelection()"
            >
                {{ displayText() }}
            </span>
            <ds-icon
                class="ds-datepicker__chevron"
                name="chevron-down"
                size="sm"
                aria-hidden="true"
            />
        </button>

        @if (showClear()) {
            <button
                type="button"
                class="ds-datepicker__clear"
                [attr.aria-label]="clearLabel()"
                (click)="clear($event)"
            >
                <ds-icon name="x" size="sm" />
            </button>
        }
    </div>

    @if (error()) {
        <p class="ds-datepicker__message ds-datepicker__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-datepicker__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <div
        class="ds-datepicker__panel"
        role="dialog"
        [id]="panelId"
        [attr.aria-label]="dialogLabel()"
    >
        <div class="ds-datepicker__header">
            <div class="ds-datepicker__nav">
                <ds-icon-button
                    icon="chevrons-left"
                    [label]="previousYearLabel()"
                    (clicked)="moveYear(-1)"
                />
                <ds-icon-button
                    icon="chevron-left"
                    [label]="previousMonthLabel()"
                    (clicked)="moveMonth(-1)"
                />
            </div>
            <span class="ds-datepicker__month-label" aria-live="polite">
                {{ monthLabel() }}
            </span>
            <div class="ds-datepicker__nav">
                <ds-icon-button
                    icon="chevron-right"
                    [label]="nextMonthLabel()"
                    (clicked)="moveMonth(1)"
                />
                <ds-icon-button
                    icon="chevrons-right"
                    [label]="nextYearLabel()"
                    (clicked)="moveYear(1)"
                />
            </div>
        </div>

        <table class="ds-datepicker__calendar" role="grid">
            <thead>
                <tr>
                    @for (weekday of weekdays(); track weekday.short) {
                        <th scope="col" [attr.abbr]="weekday.long">
                            <abbr [attr.title]="weekday.long">{{ weekday.short }}</abbr>
                        </th>
                    }
                </tr>
            </thead>
            <tbody>
                @for (week of weeks(); track $index) {
                    <tr>
                        @for (day of week; track day.iso) {
                            <td class="ds-datepicker__cell">
                                <button
                                    type="button"
                                    class="ds-datepicker__day"
                                    [class.ds-datepicker__day--selected]="isDaySelected(day.iso)"
                                    [class.ds-datepicker__day--in-range]="isDayInRange(day.iso)"
                                    [class.ds-datepicker__day--today]="isToday(day.iso)"
                                    [class.ds-datepicker__day--other-month]="!day.inMonth"
                                    [attr.data-date]="day.iso"
                                    [attr.data-ds-overlay-focus]="dayDataFocus(day.iso)"
                                    [attr.tabindex]="dayTabIndex(day.iso)"
                                    [disabled]="isDayDisabled(day.iso)"
                                    [attr.aria-selected]="isDaySelected(day.iso) ? 'true' : null"
                                    [attr.aria-current]="isToday(day.iso) ? 'date' : null"
                                    [attr.aria-label]="longDate(day.iso)"
                                    (click)="onDayClick(day)"
                                    (focus)="onDayFocus(day.iso)"
                                    (pointerenter)="onDayHover(day.iso)"
                                    (keydown)="onDayKeydown($event, day.iso)"
                                >
                                    {{ day.day }}
                                </button>
                            </td>
                        }
                    </tr>
                }
            </tbody>
        </table>

        <div class="ds-datepicker__footer">
            <ds-button
                variant="ghost"
                [disabled]="isDisabled() || readonly()"
                (clicked)="selectToday()"
            >
                {{ todayLabel() }}
            </ds-button>
            @if (clearable() && hasSelection()) {
                <ds-button
                    variant="ghost"
                    [disabled]="isDisabled() || readonly()"
                    (clicked)="clearInternal()"
                >
                    {{ clearLabel() }}
                </ds-button>
            }
            <ds-button variant="secondary" (clicked)="onDone()">
                {{ doneLabel() }}
            </ds-button>
        </div>
    </div>
</ng-template>
`})))()}var M;function init_datepicker(){return(init_datepicker=e((()=>{M=`:host{font-family:var(--ds-font-family);display:block}.ds-datepicker{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-datepicker__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-datepicker__required{color:var(--ds-color-danger)}.ds-datepicker__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-datepicker__control{min-height:var(--ds-touch-target-min)}}.ds-datepicker__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-datepicker__control:focus-within,.ds-datepicker__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-datepicker--invalid .ds-datepicker__control{border-color:var(--ds-color-danger)}.ds-datepicker--invalid .ds-datepicker__control:focus-within,.ds-datepicker--invalid .ds-datepicker__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-datepicker__control--disabled{opacity:.55}.ds-datepicker__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-datepicker__trigger{min-height:var(--ds-touch-target-min)}}.ds-datepicker__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-datepicker__trigger:focus{outline:none}.ds-datepicker__trigger:disabled{cursor:not-allowed}.ds-datepicker__icon,.ds-datepicker__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-datepicker__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-datepicker__value--placeholder{color:var(--ds-color-text-subtle)}.ds-datepicker__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-datepicker__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-datepicker__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-datepicker__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-datepicker__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-datepicker__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-datepicker__message--error{color:var(--ds-color-danger)}.ds-datepicker__panel{box-sizing:border-box;gap:var(--ds-space-3);min-width:min(var(--ds-size-base) * 13, 100vw - var(--ds-space-5) * 2);max-width:calc(100vw - var(--ds-space-5) * 2);max-height:calc(100vh - var(--ds-space-5) * 2);flex-direction:column;display:flex}@supports (height:100dvh){.ds-datepicker__panel{max-height:calc(100dvh - var(--ds-space-5) * 2)}}.ds-datepicker__panel{padding:var(--ds-space-4);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-datepicker-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@keyframes ds-datepicker-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-datepicker__panel{animation:none}}.ds-datepicker__header{justify-content:space-between;align-items:center;gap:var(--ds-space-2);display:flex}.ds-datepicker__nav{align-items:center;gap:var(--ds-space-1);display:inline-flex}.ds-datepicker__month-label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);text-align:center;white-space:nowrap;flex:1}.ds-datepicker__calendar{border-collapse:collapse;table-layout:fixed;width:100%}.ds-datepicker__calendar th{padding:var(--ds-space-1) 0;color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);text-align:center;text-transform:uppercase}.ds-datepicker__calendar th abbr{text-decoration:none}.ds-datepicker__cell{text-align:center;padding:1px}.ds-datepicker__day{box-sizing:border-box;width:calc(var(--ds-size-base) * 1.25);height:calc(var(--ds-size-base) * 1.25);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-datepicker__day{width:100%;max-width:var(--ds-touch-target-min);aspect-ratio:1;height:auto}}.ds-datepicker__day{border-radius:var(--ds-radius-full);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:1px solid #0000;padding:0}@media (hover:hover){.ds-datepicker__day:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-datepicker__day:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px;box-shadow:var(--ds-shadow-focus)}.ds-datepicker__day:disabled{opacity:.35;cursor:not-allowed}.ds-datepicker__day--other-month{color:var(--ds-color-text-subtle)}.ds-datepicker__day--today{border-color:var(--ds-color-primary-border);font-weight:var(--ds-font-weight-semibold)}.ds-datepicker__day--in-range{border-radius:var(--ds-radius-none);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}.ds-datepicker__day--selected{border-color:var(--ds-color-primary);background:var(--ds-color-primary);color:var(--ds-color-on-primary);font-weight:var(--ds-font-weight-semibold)}@media (hover:hover){.ds-datepicker__day--selected:hover:not(:disabled){background:var(--ds-color-primary-hover)}}.ds-datepicker__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-2);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}@media (prefers-reduced-motion:reduce){.ds-datepicker__day{transition:none}}`})))()}function pad4(e){return String(e).padStart(4,`0`)}function parseIsoDateTime(e){return A.parse(e,{format:`yyyy-MM-dd`,zone:P})}function isValidIsoDate(e){if(!N.test(e))return!1;let t=parseIsoDateTime(e);return t.isValid&&A.toISODate(t)===e}function parseIsoDate(e){if(!e)return null;let t=e.trim();if(!isValidIsoDate(t))return null;let n=parseIsoDateTime(t);return{year:n.year,month:n.month-1,day:n.day}}function formatIsoDate(e,t,n){let r=parseIsoDateTime(`${pad4(e)}-01-01`),i=A.addMonths(r,t,{zone:P}),a=A.addDays(i,n-1,{zone:P});return A.toISODate(a)??``}function daysInMonth(e,t){let n=parseIsoDateTime(formatIsoDate(e,t,1));return A.daysInMonth(n,{zone:P})}function addDays(e,t){if(!parseIsoDate(e))return null;let n=parseIsoDateTime(e.trim()),r=A.addDays(n,t,{zone:P});return A.toISODate(r)}function addMonths(e,t){if(!parseIsoDate(e))return null;let n=parseIsoDateTime(e.trim()),r=A.addMonths(n,t,{zone:P});return A.toISODate(r)}function todayIso(){return A.toISODate(A.today())??``}function buildMonthGrid(e,t,n){let r=(n%7+7)%7,i=parseIsoDateTime(formatIsoDate(e,t,1));if(!i.isValid)return[];let a=(A.isoWeekday(i,{zone:P})%7-r+7)%7,o=A.addDays(i,-a,{zone:P}),s=A.addDays(o,41,{zone:P});return A.eachDay(o,s,{zone:P}).map(n=>({iso:A.toISODate(n)??``,day:n.day,inMonth:n.year===e&&n.month===t+1}))}function weekdayLabels(e,t){let n=(t%7+7)%7,r=parseIsoDateTime(`2024-01-07`),i=[];for(let t=0;t<7;t+=1){let a=(n+t)%7,o=A.addDays(r,a,{zone:P});i.push({short:A.toLocaleString(o,{weekday:`short`},{locale:e}),long:A.toLocaleString(o,{weekday:`long`},{locale:e})})}return i}function formatDisplayDate(e,t){let n=e.trim();return isValidIsoDate(n)?A.toLocaleString(parseIsoDateTime(n),{year:`numeric`,month:`short`,day:`numeric`},{locale:t}):e}function formatLongDate(e,t){let n=e.trim();return isValidIsoDate(n)?A.toLocaleString(parseIsoDateTime(n),{weekday:`long`,year:`numeric`,month:`long`,day:`numeric`},{locale:t}):e}function formatMonthYear(e,t,n){let r=parseIsoDateTime(formatIsoDate(e,t,1));return r.isValid?A.toLocaleString(r,{month:`long`,year:`numeric`},{locale:n}):``}function normalizeDateInput(e){if(typeof e==`string`){let t=parseIsoDate(e);return t?formatIsoDate(t.year,t.month,t.day):null}return e instanceof Date?A.toISODate(A.parse(e)):null}function weekdayFromIso(e){return A.isoWeekday(e,{zone:P})%7}function compareIsoDates(e,t){return A.compare(e,t)}var N,P;function init_date_utils(){return(init_date_utils=e((()=>{k(),N=/^(\d{4})-(\d{2})-(\d{2})$/,P=`UTC`})))()}var F,I;function init_datepicker$1(){return(init_datepicker$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(),init_datepicker(),v(),T(),x(),y(),C(),D(),init_date_utils(),F=0,I=class DsDatepicker{overlayService=f(O);fallbackId=`ds-datepicker-${++F}`;controlRef=_(`controlEl`);triggerRef=_(`triggerEl`);templateRef=_(`overlayTemplate`);formDisabled=p(!1);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;value=i(null);open=i(!1);mode=u(`single`);label=u(void 0);hint=u(void 0);error=u(void 0);placeholder=u(void 0);size=u(void 0);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);clearable=u(!1);name=u(void 0);id=u(void 0);ariaLabel=u(void 0);min=u(void 0);max=u(void 0);firstDayOfWeek=u(0);locale=u(void 0);closeOnSelect=u(!0);dialogLabel=u(`Choose date`);clearLabel=u(`Clear date`);todayLabel=u(`Today`);doneLabel=u(`Done`);previousYearLabel=u(`Previous year`);previousMonthLabel=u(`Previous month`);nextMonthLabel=u(`Next month`);nextYearLabel=u(`Next year`);changed=c();cleared=c();opened=c();closed=c();focused=c();blurred=c();viewMonth=p(this.initialView());focusedIso=p(null);hoveredIso=p(null);inputId=g(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=g(()=>this.disabled()||this.formDisabled());isInvalid=g(()=>!!this.error()||this.invalid());minIso=g(()=>normalizeDateInput(this.min())??null);maxIso=g(()=>normalizeDateInput(this.max())??null);firstWeekday=g(()=>{let e=Math.floor(Number(this.firstDayOfWeek()));return Number.isFinite(e)?(e%7+7)%7:0});monthLabel=g(()=>formatMonthYear(this.viewMonth().year,this.viewMonth().month,this.locale()));weekdays=g(()=>weekdayLabels(this.locale(),this.firstWeekday()));weeks=g(()=>{let e=buildMonthGrid(this.viewMonth().year,this.viewMonth().month,this.firstWeekday()),t=[];for(let n=0;n<e.length;n+=7)t.push(e.slice(n,n+7));return t});singleValue=g(()=>{if(this.mode()!==`single`)return null;let e=this.value();return typeof e==`string`?normalizeDateInput(e):null});rangeValue=g(()=>this.mode()===`range`?this.toRange(this.value())??{start:null,end:null}:{start:null,end:null});hasSelection=g(()=>{if(this.mode()===`range`){let e=this.rangeValue();return!!(e.start||e.end)}return!!this.singleValue()});previewRange=g(()=>{if(this.mode()!==`range`)return null;let e=this.rangeValue();if(e.start&&e.end)return compareIsoDates(e.start,e.end)<=0?e:{start:e.end,end:e.start};let t=this.hoveredIso();return e.start&&t?compareIsoDates(e.start,t)<=0?{start:e.start,end:t}:{start:t,end:e.start}:null});placeholderText=g(()=>this.placeholder()??(this.mode()===`range`?`Select date range`:`Select date`));displayText=g(()=>{if(this.mode()===`range`){let e=this.rangeValue();if(e.start&&e.end){let t=compareIsoDates(e.start,e.end)<=0,n=t?e.start:e.end,r=t?e.end:e.start;return`${this.formatDate(n)} - ${this.formatDate(r)}`}return e.start?`${this.formatDate(e.start)} - ...`:this.placeholderText()}let e=this.singleValue();return e?this.formatDate(e):this.placeholderText()});describedBy=g(()=>this.error()?this.errorId:this.hint()?this.hintId:null);showClear=g(()=>this.clearable()&&this.hasSelection()&&!this.isDisabled()&&!this.readonly());rovingIso=g(()=>this.focusedIso()||(this.selectionCandidate()??todayIso()));constructor(){h(()=>{let e=this.open(),t=this.templateRef(),n=this.controlRef()?.nativeElement;e&&t&&n&&!this.overlayRef?(this.prepareForOpen(),this.openOverlay(t,n)):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),f(t).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){this.mode()===`range`?this.value.set(this.toRange(e)):this.value.set(normalizeDateInput(e))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}dayTabIndex(e){return e===this.rovingIso()?0:-1}dayDataFocus(e){return e===this.rovingIso()?``:null}isDayDisabled(e){let t=this.minIso(),n=this.maxIso();return!!(t&&compareIsoDates(e,t)<0||n&&compareIsoDates(e,n)>0)}isDaySelected(e){if(this.mode()===`single`)return this.singleValue()===e;let t=this.rangeValue();return t.start===e||t.end===e}isDayInRange(e){if(this.mode()!==`range`)return!1;let t=this.previewRange();return!t||!t.start||!t.end?!1:compareIsoDates(e,t.start)>0&&compareIsoDates(e,t.end)<0}isToday(e){return e===todayIso()}longDate(e){return formatLongDate(e,this.locale())}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.closeOverlay(`trigger`):this.open.set(!0))}onTriggerKeydown(e){this.isDisabled()||e.key===`ArrowDown`&&(e.preventDefault(),this.open()||this.open.set(!0))}moveMonth(e){let t=this.viewMonth(),n=addMonths(formatIsoDate(t.year,t.month,1),e),r=n?parseIsoDate(n):null;if(!r)return;let{year:i,month:a}=r;this.viewMonth.set({year:i,month:a});let o=parseIsoDate(this.rovingIso()),s=o?Math.min(o.day,daysInMonth(i,a)):1;this.focusedIso.set(formatIsoDate(i,a,s))}moveYear(e){this.moveMonth(e*12)}onDayFocus(e){this.focusedIso.set(e)}onDayHover(e){if(this.mode()!==`range`)return;let t=this.rangeValue();t.start&&!t.end&&this.hoveredIso.set(e)}onDayClick(e){if(!(this.isDisabled()||this.readonly()||this.isDayDisabled(e.iso))){if(!e.inMonth){let t=parseIsoDate(e.iso);t&&this.viewMonth.set({year:t.year,month:t.month})}this.focusedIso.set(e.iso),this.selectIso(e.iso)}}onDayKeydown(e,t){if(!parseIsoDate(t))return;let n=weekdayFromIso(t),r=this.firstWeekday(),i;switch(e.key){case`ArrowLeft`:i=addDays(t,-1);break;case`ArrowRight`:i=addDays(t,1);break;case`ArrowUp`:i=addDays(t,-7);break;case`ArrowDown`:i=addDays(t,7);break;case`Home`:i=addDays(t,-((n-r+7)%7));break;case`End`:i=addDays(t,(r+6-n+7)%7);break;case`PageUp`:i=addMonths(t,e.shiftKey?-12:-1);break;case`PageDown`:i=addMonths(t,e.shiftKey?12:1);break;default:return}i&&(e.preventDefault(),this.isDayDisabled(i)||this.focusDate(i))}selectToday(){if(this.isDisabled()||this.readonly())return;let e=todayIso();if(this.isDayDisabled(e))return;let t=parseIsoDate(e);t&&this.viewMonth.set({year:t.year,month:t.month}),this.focusedIso.set(e),this.selectIso(e)}clearInternal(){this.isDisabled()||this.readonly()||(this.value.set(null),this.onChange(null),this.onTouched(),this.changed.emit(null),this.cleared.emit(),this.hoveredIso.set(null),this.focusedIso.set(null),this.closeOverlay(`clear`),this.triggerRef()?.nativeElement.focus())}onDone(){this.closeOverlay(`done`),this.triggerRef()?.nativeElement.focus()}clear(e){e.stopPropagation(),this.clearInternal()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}initialView(){let e=parseIsoDate(todayIso());return{year:e?.year??1970,month:e?.month??0}}selectionCandidate(){if(this.mode()===`range`){let e=this.rangeValue();return e.start??e.end??null}return this.singleValue()}prepareForOpen(){let e=this.selectionCandidate()??todayIso(),t=parseIsoDate(e);t&&this.viewMonth.set({year:t.year,month:t.month}),this.focusedIso.set(e),this.hoveredIso.set(null)}formatDate(e){return formatDisplayDate(e,this.locale())}selectIso(e){if(this.mode()===`single`){this.commit(e),this.closeOnSelect()&&(this.closeOverlay(`select`),this.triggerRef()?.nativeElement.focus());return}let t=this.rangeValue(),n;n=!t.start||t.start&&t.end?{start:e,end:null}:compareIsoDates(e,t.start)<0?{start:e,end:t.start}:{start:t.start,end:e},this.commit(n),this.hoveredIso.set(null),n.end&&this.closeOnSelect()&&(this.closeOverlay(`select`),this.triggerRef()?.nativeElement.focus())}commit(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}toRange(e){if(Array.isArray(e)){let t=normalizeDateInput(e[0]),n=normalizeDateInput(e[1]);return t||n?{start:t,end:n}:null}if(typeof e==`string`){let t=normalizeDateInput(e);return t?{start:t,end:null}:null}if(e&&typeof e==`object`&&(`start`in e||`end`in e)){let t=e,n=normalizeDateInput(t.start),r=normalizeDateInput(t.end);return n||r?{start:n,end:r}:null}return null}focusDate(e){this.focusedIso.set(e);let t=parseIsoDate(e);if(t){let e=this.viewMonth();(e.year!==t.year||e.month!==t.month)&&this.viewMonth.set({year:t.year,month:t.month})}window.setTimeout(()=>{(this.overlayRef?.element.querySelector(`[data-date="${e}"]`))?.focus()},0)}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:`bottom-start`,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!0,focusOnOpen:!0,restoreFocus:!0,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}static ctorParameters=()=>[];static propDecorators={controlRef:[{type:m,args:[`controlEl`,{isSignal:!0}]}],triggerRef:[{type:m,args:[`triggerEl`,{isSignal:!0}]}],templateRef:[{type:m,args:[`overlayTemplate`,{isSignal:!0}]}],value:[{type:r,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:o,args:[`valueChange`]}],open:[{type:r,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:o,args:[`openChange`]}],mode:[{type:r,args:[{isSignal:!0,alias:`mode`,required:!1}]}],label:[{type:r,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:r,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:r,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:r,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:r,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:r,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:r,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:r,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:r,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:r,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],min:[{type:r,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:r,args:[{isSignal:!0,alias:`max`,required:!1}]}],firstDayOfWeek:[{type:r,args:[{isSignal:!0,alias:`firstDayOfWeek`,required:!1}]}],locale:[{type:r,args:[{isSignal:!0,alias:`locale`,required:!1}]}],closeOnSelect:[{type:r,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],dialogLabel:[{type:r,args:[{isSignal:!0,alias:`dialogLabel`,required:!1}]}],clearLabel:[{type:r,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],todayLabel:[{type:r,args:[{isSignal:!0,alias:`todayLabel`,required:!1}]}],doneLabel:[{type:r,args:[{isSignal:!0,alias:`doneLabel`,required:!1}]}],previousYearLabel:[{type:r,args:[{isSignal:!0,alias:`previousYearLabel`,required:!1}]}],previousMonthLabel:[{type:r,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!1}]}],nextMonthLabel:[{type:r,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!1}]}],nextYearLabel:[{type:r,args:[{isSignal:!0,alias:`nextYearLabel`,required:!1}]}],changed:[{type:o,args:[`changed`]}],cleared:[{type:o,args:[`cleared`]}],opened:[{type:o,args:[`opened`]}],closed:[{type:o,args:[`closed`]}],focused:[{type:o,args:[`focused`]}],blurred:[{type:o,args:[`blurred`]}]}},I=l([a({selector:`ds-datepicker`,imports:[S,b,w],providers:[{provide:E,useExisting:d(()=>I),multi:!0}],template:j,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[M]}),n(`design:paramtypes`,[])],I)})))()}var L,R,z,B,V,H,U;function init_datepicker_stories(){return(init_datepicker_stories=e((()=>{init_datepicker$1(),L={title:`Pickers/Datepicker`,args:{mode:`single`,value:`2025-03-15`,open:!1,label:`Due date`,min:``,max:``,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,closeOnSelect:!0,size:`md`},argTypes:{mode:{control:`inline-radio`,options:[`single`,`range`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},value:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[I]},template:`
            <ds-datepicker
                [mode]="mode"
                [(value)]="value"
                [(open)]="open"
                [label]="label"
                [min]="min || undefined"
                [max]="max || undefined"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [error]="error"
                [closeOnSelect]="closeOnSelect"
                [size]="size"
            />
        `})},R={},z={args:{open:!0}},B={args:{mode:`range`,label:`Reporting period`,value:{start:`2025-03-10`,end:`2025-03-18`}}},V={args:{mode:`range`,label:`Reporting period`,value:{start:`2025-03-10`,end:null},open:!0}},H={args:{value:null,required:!0,error:`Choose a due date.`}},U=[`Default`,`Open`,`Range`,`RangeOpen`,`WithError`]})))()}init_datepicker_stories();export{R as Default,z as Open,B as Range,V as RangeOpen,H as WithError,U as __namedExportsOrder,L as default};