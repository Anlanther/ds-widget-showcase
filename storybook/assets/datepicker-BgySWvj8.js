import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,F as i,G as a,It as o,J as s,L as c,Mn as l,N as u,Nt as d,P as f,St as p,U as m,X as h,j as g,kn as _,kt as v,x as y}from"./angular-platform-B6_R1CBT.js";import{n as b,t as x}from"./icon-CsMcCEUp.js";import{n as S,t as C}from"./button-CrxXPe9B.js";import{n as w,t as T}from"./icon-button-DwsNiklU.js";import{i as E,n as D}from"./forms-CK6riIpP.js";import{n as O,t as k}from"./overlay.service-BJKB3Tux.js";import{n as A,t as j}from"./date-service-NmoxZHVv.js";var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s=e((()=>{M=`<ds-datepicker-trigger
    [triggerId]="inputId()"
    [labelId]="labelId"
    [panelId]="panelId"
    [hintId]="hintId"
    [errorId]="errorId"
    [label]="label()"
    [hint]="hint()"
    [error]="error()"
    [name]="name()"
    [ariaLabel]="ariaLabel()"
    [displayText]="displayText()"
    [hasSelection]="hasSelection()"
    [describedBy]="describedBy()"
    [open]="open()"
    [disabled]="isDisabled()"
    [readonly]="readonly()"
    [required]="required()"
    [invalid]="isInvalid()"
    [showClear]="showClear()"
    [clearLabel]="clearLabel()"
    (toggled)="onTriggerClick()"
    (openRequested)="onOpenRequested()"
    (cleared)="clearInternal()"
    (focused)="onFocus($event)"
    (blurred)="onBlur($event)"
/>

<ng-template #overlayTemplate>
    <ds-datepicker-content
        [panelId]="panelId"
        [dialogLabel]="dialogLabel()"
        [previousYearLabel]="previousYearLabel()"
        [previousMonthLabel]="previousMonthLabel()"
        [nextMonthLabel]="nextMonthLabel()"
        [nextYearLabel]="nextYearLabel()"
        [todayLabel]="todayLabel()"
        [clearLabel]="clearLabel()"
        [doneLabel]="doneLabel()"
        [mode]="mode()"
        [value]="value()"
        [minIso]="minIso()"
        [maxIso]="maxIso()"
        [weekStartsOn]="weekStartsOn()"
        [locale]="locale()"
        [disabled]="isDisabled()"
        [readonly]="readonly()"
        [clearable]="clearable()"
        (selected)="onValueSelected($event)"
        (cleared)="clearInternal()"
        (doneRequested)="onDone()"
    />
</ng-template>
`})))()}var N;function init_datepicker(){return(init_datepicker=e((()=>{N=`:host{font-family:var(--ds-font-family);display:block}`})))()}var P;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY29udGVudC9kYXRlcGlja2VyLWNvbnRlbnQuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY29udGVudC9kYXRlcGlja2VyLWNvbnRlbnQuaHRtbA=e((()=>{P=`<ds-datepicker-panel
    [panelId]="panelId()"
    [dialogLabel]="dialogLabel()"
    [monthLabel]="monthLabel()"
    [previousYearLabel]="previousYearLabel()"
    [previousMonthLabel]="previousMonthLabel()"
    [nextMonthLabel]="nextMonthLabel()"
    [nextYearLabel]="nextYearLabel()"
    [weeks]="weeks()"
    [weekdays]="weekdays()"
    [mode]="mode()"
    [singleValue]="singleValue()"
    [rangeValue]="rangeValue()"
    [previewRange]="previewRange()"
    [rovingIso]="rovingIso()"
    [minIso]="minIso()"
    [maxIso]="maxIso()"
    [weekStartsOn]="weekStartsOn()"
    [locale]="locale()"
    [disabled]="disabled()"
    [readonly]="readonly()"
    [clearable]="clearable()"
    [hasSelection]="hasSelection()"
    [todayLabel]="todayLabel()"
    [clearLabel]="clearLabel()"
    [doneLabel]="doneLabel()"
    (navigate)="onNavigate($event)"
    (daySelected)="onDayClick($event)"
    (dayFocused)="onDayFocus($event)"
    (dayHovered)="onDayHover($event)"
    (dayNavigated)="onDayNavigate($event)"
    (todaySelected)="selectToday()"
    (clearRequested)="onClear()"
    (doneRequested)="onDone()"
/>
`})))()}var F;function init_datepicker_content(){return(init_datepicker_content=e((()=>{F=`:host{display:block}`})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItcGFuZWwvZGF0ZXBpY2tlci1wYW5lbC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItcGFuZWwvZGF0ZXBpY2tlci1wYW5lbC5odG1s=e((()=>{I=`<div
    class="ds-datepicker__panel"
    role="dialog"
    [id]="panelId()"
    [attr.aria-label]="dialogLabel()"
>
    <div class="ds-datepicker__header">
        <div class="ds-datepicker__nav">
            <ds-icon-button
                icon="chevrons-left"
                [label]="previousYearLabel()"
                (clicked)="move(-12)"
            />
            <ds-icon-button
                icon="chevron-left"
                [label]="previousMonthLabel()"
                (clicked)="move(-1)"
            />
        </div>
        <span class="ds-datepicker__month-label" aria-live="polite">
            {{ monthLabel() }}
        </span>
        <div class="ds-datepicker__nav">
            <ds-icon-button
                icon="chevron-right"
                [label]="nextMonthLabel()"
                (clicked)="move(1)"
            />
            <ds-icon-button
                icon="chevrons-right"
                [label]="nextYearLabel()"
                (clicked)="move(12)"
            />
        </div>
    </div>

    <ds-datepicker-calendar
        [weeks]="weeks()"
        [weekdays]="weekdays()"
        [mode]="mode()"
        [singleValue]="singleValue()"
        [rangeValue]="rangeValue()"
        [previewRange]="previewRange()"
        [rovingIso]="rovingIso()"
        [minIso]="minIso()"
        [maxIso]="maxIso()"
        [weekStartsOn]="weekStartsOn()"
        [locale]="locale()"
        (daySelected)="onDaySelected($event)"
        (dayFocused)="onDayFocused($event)"
        (dayHovered)="onDayHovered($event)"
        (dayNavigated)="onDayNavigated($event)"
    />

    <div class="ds-datepicker__footer">
        <ds-button
            variant="ghost"
            [disabled]="actionsDisabled()"
            (clicked)="selectToday()"
        >
            {{ todayLabel() }}
        </ds-button>
        @if (showClear()) {
        <ds-button
            variant="ghost"
            [disabled]="actionsDisabled()"
            (clicked)="clear()"
        >
            {{ clearLabel() }}
        </ds-button>
        }
        <ds-button variant="secondary" (clicked)="done()">
            {{ doneLabel() }}
        </ds-button>
    </div>
</div>
`})))()}var L;function init_datepicker_panel(){return(init_datepicker_panel=e((()=>{L=`:host{display:block}.ds-datepicker__panel{box-sizing:border-box;gap:var(--ds-space-3);min-width:min(var(--ds-size-base) * 13, 100vw - var(--ds-space-5) * 2);max-width:calc(100vw - var(--ds-space-5) * 2);max-height:calc(100vh - var(--ds-space-5) * 2);flex-direction:column;display:flex}@supports (height:100dvh){.ds-datepicker__panel{max-height:calc(100dvh - var(--ds-space-5) * 2)}}.ds-datepicker__panel{padding:var(--ds-space-4);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-datepicker-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@keyframes ds-datepicker-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-datepicker__panel{animation:none}}.ds-datepicker__header{justify-content:space-between;align-items:center;gap:var(--ds-space-2);display:flex}.ds-datepicker__nav{align-items:center;gap:var(--ds-space-1);display:inline-flex}.ds-datepicker__month-label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);text-align:center;white-space:nowrap;flex:1}.ds-datepicker__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-2);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}`})))()}var R;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY2FsZW5kYXIvZGF0ZXBpY2tlci1jYWxlbmRhci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY2FsZW5kYXIvZGF0ZXBpY2tlci1jYWxlbmRhci5odG1s=e((()=>{R=`<table class="ds-datepicker__calendar" role="grid">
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
`})))()}var z;function init_datepicker_calendar(){return(init_datepicker_calendar=e((()=>{z=`:host{display:block}.ds-datepicker__calendar{border-collapse:collapse;table-layout:fixed;width:100%}.ds-datepicker__calendar th{padding:var(--ds-space-1) 0;color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-semibold);text-align:center;text-transform:uppercase}.ds-datepicker__calendar th abbr{text-decoration:none}.ds-datepicker__cell{text-align:center;padding:1px}.ds-datepicker__day{box-sizing:border-box;width:calc(var(--ds-size-base) * 1.25);height:calc(var(--ds-size-base) * 1.25);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-datepicker__day{width:100%;max-width:var(--ds-touch-target-min);aspect-ratio:1;height:auto}}.ds-datepicker__day{border-radius:var(--ds-radius-full);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;cursor:pointer;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;border:1px solid #0000;padding:0}@media (hover:hover){.ds-datepicker__day:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-datepicker__day:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px;box-shadow:var(--ds-shadow-focus)}.ds-datepicker__day:disabled{opacity:.35;cursor:not-allowed}.ds-datepicker__day--other-month{color:var(--ds-color-text-subtle)}.ds-datepicker__day--today{border-color:var(--ds-color-primary-border);font-weight:var(--ds-font-weight-semibold)}.ds-datepicker__day--in-range{border-radius:var(--ds-radius-none);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}.ds-datepicker__day--selected{border-color:var(--ds-color-primary);background:var(--ds-color-primary);color:var(--ds-color-on-primary);font-weight:var(--ds-font-weight-semibold)}@media (hover:hover){.ds-datepicker__day--selected:hover:not(:disabled){background:var(--ds-color-primary-hover)}}@media (prefers-reduced-motion:reduce){.ds-datepicker__day{transition:none}}`})))()}function isoFromDate(e){return j.toISODate(e,{zone:B})}function orderRange(e,t){return j.compare(e,t)<=0?{start:e,end:t}:{start:t,end:e}}function normalizeWeekStartsOn(e){let t=Math.floor(Number(e)),n=Number.isFinite(t)?(t%7+7)%7:0;return n===0?7:n}function initialMonthView(){let e=j.today();return e.isValid?{year:e.year,month:e.month}:{year:1970,month:1}}function monthViewForIso(e){if(!e)return null;let t=j.parseISODate(e,{zone:B});return t.isValid?{year:t.year,month:t.month}:null}function buildCalendarDays(e,t,n){return j.monthGrid(j.fromParts(e,t,1,{zone:B}),{zone:B,weekStartsOn:n}).map(({date:e,inMonth:t})=>({iso:j.toISODate(e,{zone:B})??``,day:e.day,inMonth:t}))}function groupCalendarWeeks(e){let t=[];for(let n=0;n<e.length;n+=7)t.push(e.slice(n,n+7));return t}function normalizeDateInput(e){if(typeof e==`string`){let t=j.parseISODate(e,{zone:B});return t.isValid?j.toISODate(t,{zone:B}):null}return e instanceof Date?j.toISODate(j.parse(e)):null}function normalizeDateRange(e){if(Array.isArray(e)){let t=normalizeDateInput(e[0]),n=normalizeDateInput(e[1]);return t||n?{start:t,end:n}:null}if(typeof e==`string`){let t=normalizeDateInput(e);return t?{start:t,end:null}:null}if(e&&typeof e==`object`&&(`start`in e||`end`in e)){let t=e,n=normalizeDateInput(t.start),r=normalizeDateInput(t.end);return n||r?{start:n,end:r}:null}return null}function normalizeDatepickerValue(e,t){return t===`range`?normalizeDateRange(e):normalizeDateInput(e)}function singleDateValue(e,t){return e===`single`&&typeof t==`string`?normalizeDateInput(t):null}function rangeDateValue(e,t){return e===`range`?normalizeDateRange(t)??{start:null,end:null}:{start:null,end:null}}function hasDateSelection(e,t,n){return e===`range`?!!(n.start||n.end):!!t}function previewDateRange(e,t,n){return e===`range`?t.start&&t.end?orderRange(t.start,t.end):t.start&&n?orderRange(t.start,n):null:null}function formatDisplayDate(e,t){let n=j.parseISODate(e,{zone:B});return n.isValid?j.toLocaleString(n,{year:`numeric`,month:`short`,day:`numeric`},{locale:t}):e}function formatLongDate(e,t){let n=j.parseISODate(e,{zone:B});return n.isValid?j.toLocaleString(n,{weekday:`long`,year:`numeric`,month:`long`,day:`numeric`},{locale:t}):e}function formatMonthYear(e,t,n){let r=j.fromParts(e,t,1,{zone:B});return r.isValid?j.toLocaleString(r,{month:`long`,year:`numeric`},{locale:n}):``}function formatRangeDisplay(e,t){if(e.start&&e.end){let n=orderRange(e.start,e.end);return`${formatDisplayDate(n.start,t)} - ${formatDisplayDate(n.end,t)}`}return e.start?`${formatDisplayDate(e.start,t)} - ...`:``}function selectionCandidate(e,t,n){return e===`range`?n.start??n.end??null:t}function isDateDisabled(e,t,n){return!!(t&&j.compare(e,t)<0||n&&j.compare(e,n)>0)}function isDateSelected(e,t,n,r){return e===`single`?t===r:n.start===r||n.end===r}function isDateInPreviewRange(e,t){return!e?.start||!e.end?!1:j.compare(t,e.start)>0&&j.compare(t,e.end)<0}function resolveDateNavigationTarget(e,t,n){let r=j.parseISODate(t,{zone:B});if(!r.isValid)return null;let i={zone:B,weekStartsOn:n};switch(e.key){case`ArrowLeft`:return isoFromDate(j.addDays(r,-1,{zone:B}));case`ArrowRight`:return isoFromDate(j.addDays(r,1,{zone:B}));case`ArrowUp`:return isoFromDate(j.addDays(r,-7,{zone:B}));case`ArrowDown`:return isoFromDate(j.addDays(r,7,{zone:B}));case`Home`:return isoFromDate(j.startOfWeek(r,i));case`End`:return isoFromDate(j.endOfWeek(r,i));case`PageUp`:return isoFromDate(j.addMonths(r,e.shiftKey?-12:-1,{zone:B}));case`PageDown`:return isoFromDate(j.addMonths(r,e.shiftKey?12:1,{zone:B}));default:return null}}function nextRangeSelection(e,t){return!e.start||e.start&&e.end?{start:t,end:null}:j.compare(t,e.start)<0?{start:t,end:e.start}:{start:e.start,end:t}}function navigateMonth(e,t,n){let r=j.fromParts(e.year,e.month,1,{zone:B}),i=j.addMonths(r,t,{zone:B});if(!i.isValid)return null;let a=j.parseISODate(n,{zone:B}),o=a.isValid?Math.min(a.day,j.daysInMonth(i,{zone:B})):1;return{view:{year:i.year,month:i.month},focusedIso:j.toISODate(j.fromParts(i.year,i.month,o,{zone:B}),{zone:B})??``}}var B;function init_datepicker_utils(){return(init_datepicker_utils=e((()=>{A(),B=`UTC`})))()}var V;function init_datepicker_calendar$1(){return(init_datepicker_calendar$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY2FsZW5kYXIvZGF0ZXBpY2tlci1jYWxlbmRhci5odG1s(),init_datepicker_calendar(),t(),A(),init_datepicker_utils(),V=class DsDatepickerCalendar{weeks=g.required();weekdays=g.required();mode=g.required();singleValue=g.required();rangeValue=g.required();previewRange=g(null);rovingIso=g.required();minIso=g(null);maxIso=g(null);weekStartsOn=g.required();locale=g(void 0);daySelected=f();dayFocused=f();dayHovered=f();dayNavigated=f();dayTabIndex(e){return e===this.rovingIso()?0:-1}dayDataFocus(e){return e===this.rovingIso()?``:null}isDayDisabled(e){return isDateDisabled(e,this.minIso(),this.maxIso())}isDaySelected(e){return isDateSelected(this.mode(),this.singleValue(),this.rangeValue(),e)}isDayInRange(e){return isDateInPreviewRange(this.previewRange(),e)}isToday(e){return e===j.todayISO()}longDate(e){return formatLongDate(e,this.locale())}onDayClick(e){this.daySelected.emit(e)}onDayFocus(e){this.dayFocused.emit(e)}onDayHover(e){this.dayHovered.emit(e)}onDayKeydown(e,t){let n=resolveDateNavigationTarget(e,t,this.weekStartsOn());n&&(e.preventDefault(),this.isDayDisabled(n)||this.dayNavigated.emit(n))}static propDecorators={weeks:[{type:s,args:[{isSignal:!0,alias:`weeks`,required:!0}]}],weekdays:[{type:s,args:[{isSignal:!0,alias:`weekdays`,required:!0}]}],mode:[{type:s,args:[{isSignal:!0,alias:`mode`,required:!0}]}],singleValue:[{type:s,args:[{isSignal:!0,alias:`singleValue`,required:!0}]}],rangeValue:[{type:s,args:[{isSignal:!0,alias:`rangeValue`,required:!0}]}],previewRange:[{type:s,args:[{isSignal:!0,alias:`previewRange`,required:!1}]}],rovingIso:[{type:s,args:[{isSignal:!0,alias:`rovingIso`,required:!0}]}],minIso:[{type:s,args:[{isSignal:!0,alias:`minIso`,required:!1}]}],maxIso:[{type:s,args:[{isSignal:!0,alias:`maxIso`,required:!1}]}],weekStartsOn:[{type:s,args:[{isSignal:!0,alias:`weekStartsOn`,required:!0}]}],locale:[{type:s,args:[{isSignal:!0,alias:`locale`,required:!1}]}],daySelected:[{type:h,args:[`daySelected`]}],dayFocused:[{type:h,args:[`dayFocused`]}],dayHovered:[{type:h,args:[`dayHovered`]}],dayNavigated:[{type:h,args:[`dayNavigated`]}]}},V=r([m({selector:`ds-datepicker-calendar`,template:R,styles:[z]})],V)})))()}var H;function init_datepicker_panel$1(){return(init_datepicker_panel$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItcGFuZWwvZGF0ZXBpY2tlci1wYW5lbC5odG1s(),init_datepicker_panel(),t(),S(),w(),init_datepicker_calendar$1(),H=class DsDatepickerPanel{panelId=g.required();dialogLabel=g.required();monthLabel=g.required();previousYearLabel=g.required();previousMonthLabel=g.required();nextMonthLabel=g.required();nextYearLabel=g.required();weeks=g.required();weekdays=g.required();mode=g.required();singleValue=g.required();rangeValue=g.required();previewRange=g(null);rovingIso=g.required();minIso=g(null);maxIso=g(null);weekStartsOn=g.required();locale=g(void 0);disabled=g(!1);readonly=g(!1);clearable=g(!1);hasSelection=g(!1);todayLabel=g.required();clearLabel=g.required();doneLabel=g.required();navigate=f();daySelected=f();dayFocused=f();dayHovered=f();dayNavigated=f();todaySelected=f();clearRequested=f();doneRequested=f();actionsDisabled=c(()=>this.disabled()||this.readonly());showClear=c(()=>this.clearable()&&this.hasSelection());move(e){this.navigate.emit(e)}onDaySelected(e){this.daySelected.emit(e)}onDayFocused(e){this.dayFocused.emit(e)}onDayHovered(e){this.dayHovered.emit(e)}onDayNavigated(e){this.dayNavigated.emit(e)}selectToday(){this.todaySelected.emit()}clear(){this.clearRequested.emit()}done(){this.doneRequested.emit()}static propDecorators={panelId:[{type:s,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],dialogLabel:[{type:s,args:[{isSignal:!0,alias:`dialogLabel`,required:!0}]}],monthLabel:[{type:s,args:[{isSignal:!0,alias:`monthLabel`,required:!0}]}],previousYearLabel:[{type:s,args:[{isSignal:!0,alias:`previousYearLabel`,required:!0}]}],previousMonthLabel:[{type:s,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!0}]}],nextMonthLabel:[{type:s,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!0}]}],nextYearLabel:[{type:s,args:[{isSignal:!0,alias:`nextYearLabel`,required:!0}]}],weeks:[{type:s,args:[{isSignal:!0,alias:`weeks`,required:!0}]}],weekdays:[{type:s,args:[{isSignal:!0,alias:`weekdays`,required:!0}]}],mode:[{type:s,args:[{isSignal:!0,alias:`mode`,required:!0}]}],singleValue:[{type:s,args:[{isSignal:!0,alias:`singleValue`,required:!0}]}],rangeValue:[{type:s,args:[{isSignal:!0,alias:`rangeValue`,required:!0}]}],previewRange:[{type:s,args:[{isSignal:!0,alias:`previewRange`,required:!1}]}],rovingIso:[{type:s,args:[{isSignal:!0,alias:`rovingIso`,required:!0}]}],minIso:[{type:s,args:[{isSignal:!0,alias:`minIso`,required:!1}]}],maxIso:[{type:s,args:[{isSignal:!0,alias:`maxIso`,required:!1}]}],weekStartsOn:[{type:s,args:[{isSignal:!0,alias:`weekStartsOn`,required:!0}]}],locale:[{type:s,args:[{isSignal:!0,alias:`locale`,required:!1}]}],disabled:[{type:s,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:s,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],clearable:[{type:s,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],hasSelection:[{type:s,args:[{isSignal:!0,alias:`hasSelection`,required:!1}]}],todayLabel:[{type:s,args:[{isSignal:!0,alias:`todayLabel`,required:!0}]}],clearLabel:[{type:s,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],doneLabel:[{type:s,args:[{isSignal:!0,alias:`doneLabel`,required:!0}]}],navigate:[{type:h,args:[`navigate`]}],daySelected:[{type:h,args:[`daySelected`]}],dayFocused:[{type:h,args:[`dayFocused`]}],dayHovered:[{type:h,args:[`dayHovered`]}],dayNavigated:[{type:h,args:[`dayNavigated`]}],todaySelected:[{type:h,args:[`todaySelected`]}],clearRequested:[{type:h,args:[`clearRequested`]}],doneRequested:[{type:h,args:[`doneRequested`]}]}},H=r([m({selector:`ds-datepicker-panel`,imports:[C,V,T],template:I,styles:[L]})],H)})))()}var U;function init_datepicker_content$1(){return(init_datepicker_content$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItY29udGVudC9kYXRlcGlja2VyLWNvbnRlbnQuaHRtbA(),init_datepicker_content(),t(),A(),init_datepicker_panel$1(),init_datepicker_utils(),U=class DsDatepickerContent{host=d(a);panelId=g.required();dialogLabel=g.required();previousYearLabel=g.required();previousMonthLabel=g.required();nextMonthLabel=g.required();nextYearLabel=g.required();todayLabel=g.required();clearLabel=g.required();doneLabel=g.required();mode=g.required();value=g.required();minIso=g(null);maxIso=g(null);weekStartsOn=g.required();locale=g(void 0);disabled=g(!1);readonly=g(!1);clearable=g(!1);selected=f();cleared=f();doneRequested=f();singleValue=c(()=>singleDateValue(this.mode(),this.value()));rangeValue=c(()=>rangeDateValue(this.mode(),this.value()));hasSelection=c(()=>hasDateSelection(this.mode(),this.singleValue(),this.rangeValue()));initialCandidate=c(()=>selectionCandidate(this.mode(),this.singleValue(),this.rangeValue())??j.todayISO());viewOverride=o(null);focusOverride=o(null);viewMonth=c(()=>this.viewOverride()??monthViewForIso(this.initialCandidate())??initialMonthView());focusedIso=c(()=>this.focusOverride()??this.initialCandidate());hoveredIso=o(null);rovingIso=this.focusedIso;monthLabel=c(()=>formatMonthYear(this.viewMonth().year,this.viewMonth().month,this.locale()));weekdays=c(()=>j.weekdayLabels({locale:this.locale(),weekStartsOn:this.weekStartsOn()}));weeks=c(()=>groupCalendarWeeks(buildCalendarDays(this.viewMonth().year,this.viewMonth().month,this.weekStartsOn())));previewRange=c(()=>previewDateRange(this.mode(),this.rangeValue(),this.hoveredIso()));onNavigate(e){let t=navigateMonth(this.viewMonth(),e,this.rovingIso());t&&(this.viewOverride.set(t.view),this.focusOverride.set(t.focusedIso))}onDayFocus(e){this.focusOverride.set(e)}onDayHover(e){if(this.mode()!==`range`)return;let t=this.rangeValue();t.start&&!t.end&&this.hoveredIso.set(e)}onDayClick(e){if(!(this.disabled()||this.readonly()||this.isDayDisabled(e.iso))){if(!e.inMonth){let t=monthViewForIso(e.iso);t&&this.viewOverride.set(t)}this.focusOverride.set(e.iso),this.selectIso(e.iso)}}onDayNavigate(e){this.focusOverride.set(e);let t=monthViewForIso(e);if(t){let e=this.viewMonth();(e.year!==t.year||e.month!==t.month)&&this.viewOverride.set(t)}window.setTimeout(()=>{this.host.nativeElement.querySelector(`[data-date="${e}"]`)?.focus()},0)}selectToday(){if(this.disabled()||this.readonly())return;let e=j.todayISO();if(this.isDayDisabled(e))return;let t=monthViewForIso(e);t&&this.viewOverride.set(t),this.focusOverride.set(e),this.selectIso(e)}onClear(){this.disabled()||this.readonly()||this.cleared.emit()}onDone(){this.doneRequested.emit()}isDayDisabled(e){return isDateDisabled(e,this.minIso(),this.maxIso())}selectIso(e){if(this.mode()===`single`){this.selected.emit(e);return}let t=nextRangeSelection(this.rangeValue(),e);this.selected.emit(t),this.hoveredIso.set(null)}static propDecorators={panelId:[{type:s,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],dialogLabel:[{type:s,args:[{isSignal:!0,alias:`dialogLabel`,required:!0}]}],previousYearLabel:[{type:s,args:[{isSignal:!0,alias:`previousYearLabel`,required:!0}]}],previousMonthLabel:[{type:s,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!0}]}],nextMonthLabel:[{type:s,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!0}]}],nextYearLabel:[{type:s,args:[{isSignal:!0,alias:`nextYearLabel`,required:!0}]}],todayLabel:[{type:s,args:[{isSignal:!0,alias:`todayLabel`,required:!0}]}],clearLabel:[{type:s,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],doneLabel:[{type:s,args:[{isSignal:!0,alias:`doneLabel`,required:!0}]}],mode:[{type:s,args:[{isSignal:!0,alias:`mode`,required:!0}]}],value:[{type:s,args:[{isSignal:!0,alias:`value`,required:!0}]}],minIso:[{type:s,args:[{isSignal:!0,alias:`minIso`,required:!1}]}],maxIso:[{type:s,args:[{isSignal:!0,alias:`maxIso`,required:!1}]}],weekStartsOn:[{type:s,args:[{isSignal:!0,alias:`weekStartsOn`,required:!0}]}],locale:[{type:s,args:[{isSignal:!0,alias:`locale`,required:!1}]}],disabled:[{type:s,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:s,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],clearable:[{type:s,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],selected:[{type:h,args:[`selected`]}],cleared:[{type:h,args:[`cleared`]}],doneRequested:[{type:h,args:[`doneRequested`]}]}},U=r([m({selector:`ds-datepicker-content`,imports:[H],template:P,styles:[F]})],U)})))()}var W;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItdHJpZ2dlci9kYXRlcGlja2VyLXRyaWdnZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItdHJpZ2dlci9kYXRlcGlja2VyLXRyaWdnZXIuaHRtbA=e((()=>{W=`<div class="ds-datepicker" [class.ds-datepicker--invalid]="invalid()">
    @if (label()) {
    <label class="ds-datepicker__label" [id]="labelId()" [for]="triggerId()">
        {{ label() }} @if (required()) {
        <span class="ds-datepicker__required" aria-hidden="true">*</span>
        }
    </label>
    }

    <div
        #controlEl
        class="ds-datepicker__control"
        [class.ds-datepicker__control--open]="open()"
        [class.ds-datepicker__control--disabled]="disabled()"
    >
        <button
            #triggerEl
            type="button"
            class="ds-datepicker__trigger"
            role="combobox"
            aria-haspopup="dialog"
            [id]="triggerId()"
            [attr.name]="name() || null"
            [attr.aria-expanded]="open()"
            [attr.aria-controls]="open() ? panelId() : null"
            [attr.aria-labelledby]="label() ? labelId() : null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-readonly]="readonly() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="disabled()"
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
            (click)="onClearClick($event)"
        >
            <ds-icon name="x" size="sm" />
        </button>
        }
    </div>

    @if (error()) {
    <p
        class="ds-datepicker__message ds-datepicker__message--error"
        [id]="errorId()"
    >
        {{ error() }}
    </p>
    } @else if (hint()) {
    <p class="ds-datepicker__message" [id]="hintId()">{{ hint() }}</p>
    }
</div>
`})))()}var G;function init_datepicker_trigger(){return(init_datepicker_trigger=e((()=>{G=`:host{display:block}.ds-datepicker{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-datepicker__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-datepicker__required{color:var(--ds-color-danger)}.ds-datepicker__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-datepicker__control{min-height:var(--ds-touch-target-min)}}.ds-datepicker__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-datepicker__control:focus-within,.ds-datepicker__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-datepicker--invalid .ds-datepicker__control{border-color:var(--ds-color-danger)}.ds-datepicker--invalid .ds-datepicker__control:focus-within,.ds-datepicker--invalid .ds-datepicker__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-datepicker__control--disabled{opacity:.55}.ds-datepicker__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-datepicker__trigger{min-height:var(--ds-touch-target-min)}}.ds-datepicker__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-datepicker__trigger:focus{outline:none}.ds-datepicker__trigger:disabled{cursor:not-allowed}.ds-datepicker__icon,.ds-datepicker__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-datepicker__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-datepicker__value--placeholder{color:var(--ds-color-text-subtle)}.ds-datepicker__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-datepicker__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-datepicker__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-datepicker__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-datepicker__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-datepicker__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-datepicker__message--error{color:var(--ds-color-danger)}`})))()}var K;function init_datepicker_trigger$1(){return(init_datepicker_trigger$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50L2RhdGVwaWNrZXItdHJpZ2dlci9kYXRlcGlja2VyLXRyaWdnZXIuaHRtbA(),init_datepicker_trigger(),t(),b(),K=class DsDatepickerTrigger{controlRef=i(`controlEl`);triggerRef=i(`triggerEl`);triggerId=g.required();labelId=g.required();panelId=g.required();hintId=g.required();errorId=g.required();label=g(void 0);hint=g(void 0);error=g(void 0);name=g(void 0);ariaLabel=g(void 0);displayText=g.required();hasSelection=g.required();describedBy=g(null);open=g.required();disabled=g.required();readonly=g.required();required=g.required();invalid=g.required();showClear=g.required();clearLabel=g.required();toggled=f();openRequested=f();cleared=f();focused=f();blurred=f();anchorElement=c(()=>this.controlRef()?.nativeElement??null);focusTrigger(){this.triggerRef()?.nativeElement.focus()}onTriggerClick(){this.toggled.emit()}onTriggerKeydown(e){this.disabled()||e.key===`ArrowDown`&&(e.preventDefault(),this.openRequested.emit())}onClearClick(e){e.stopPropagation(),this.cleared.emit()}onFocus(e){this.focused.emit(e)}onBlur(e){this.blurred.emit(e)}static propDecorators={controlRef:[{type:y,args:[`controlEl`,{isSignal:!0}]}],triggerRef:[{type:y,args:[`triggerEl`,{isSignal:!0}]}],triggerId:[{type:s,args:[{isSignal:!0,alias:`triggerId`,required:!0}]}],labelId:[{type:s,args:[{isSignal:!0,alias:`labelId`,required:!0}]}],panelId:[{type:s,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],hintId:[{type:s,args:[{isSignal:!0,alias:`hintId`,required:!0}]}],errorId:[{type:s,args:[{isSignal:!0,alias:`errorId`,required:!0}]}],label:[{type:s,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:s,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:s,args:[{isSignal:!0,alias:`error`,required:!1}]}],name:[{type:s,args:[{isSignal:!0,alias:`name`,required:!1}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],displayText:[{type:s,args:[{isSignal:!0,alias:`displayText`,required:!0}]}],hasSelection:[{type:s,args:[{isSignal:!0,alias:`hasSelection`,required:!0}]}],describedBy:[{type:s,args:[{isSignal:!0,alias:`describedBy`,required:!1}]}],open:[{type:s,args:[{isSignal:!0,alias:`open`,required:!0}]}],disabled:[{type:s,args:[{isSignal:!0,alias:`disabled`,required:!0}]}],readonly:[{type:s,args:[{isSignal:!0,alias:`readonly`,required:!0}]}],required:[{type:s,args:[{isSignal:!0,alias:`required`,required:!0}]}],invalid:[{type:s,args:[{isSignal:!0,alias:`invalid`,required:!0}]}],showClear:[{type:s,args:[{isSignal:!0,alias:`showClear`,required:!0}]}],clearLabel:[{type:s,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],toggled:[{type:h,args:[`toggled`]}],openRequested:[{type:h,args:[`openRequested`]}],cleared:[{type:h,args:[`cleared`]}],focused:[{type:h,args:[`focused`]}],blurred:[{type:h,args:[`blurred`]}]}},K=r([m({selector:`ds-datepicker-trigger`,imports:[x],template:W,styles:[G]})],K)})))()}var q,J;function init_datepicker$1(){return(init_datepicker$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(),init_datepicker(),t(),E(),O(),init_datepicker_content$1(),init_datepicker_trigger$1(),init_datepicker_utils(),q=0,J=class DsDatepicker{overlayService=d(k);fallbackId=`ds-datepicker-${++q}`;trigger=i(K);templateRef=i(`overlayTemplate`);formDisabled=o(!1);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;value=u(null);open=u(!1);mode=g(`single`);label=g(void 0);hint=g(void 0);error=g(void 0);placeholder=g(void 0);size=g(void 0);disabled=g(!1);readonly=g(!1);required=g(!1);invalid=g(!1);clearable=g(!1);name=g(void 0);id=g(void 0);ariaLabel=g(void 0);min=g(void 0);max=g(void 0);firstDayOfWeek=g(0);locale=g(void 0);closeOnSelect=g(!0);dialogLabel=g(`Choose date`);clearLabel=g(`Clear date`);todayLabel=g(`Today`);doneLabel=g(`Done`);previousYearLabel=g(`Previous year`);previousMonthLabel=g(`Previous month`);nextMonthLabel=g(`Next month`);nextYearLabel=g(`Next year`);changed=f();cleared=f();opened=f();closed=f();focused=f();blurred=f();inputId=c(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=c(()=>this.disabled()||this.formDisabled());isInvalid=c(()=>!!this.error()||this.invalid());minIso=c(()=>normalizeDateInput(this.min())??null);maxIso=c(()=>normalizeDateInput(this.max())??null);weekStartsOn=c(()=>normalizeWeekStartsOn(this.firstDayOfWeek()));singleValue=c(()=>singleDateValue(this.mode(),this.value()));rangeValue=c(()=>rangeDateValue(this.mode(),this.value()));hasSelection=c(()=>hasDateSelection(this.mode(),this.singleValue(),this.rangeValue()));placeholderText=c(()=>this.placeholder()??(this.mode()===`range`?`Select date range`:`Select date`));displayText=c(()=>{if(this.mode()===`range`)return formatRangeDisplay(this.rangeValue(),this.locale())||this.placeholderText();let e=this.singleValue();return e?formatDisplayDate(e,this.locale()):this.placeholderText()});describedBy=c(()=>this.error()?this.errorId:this.hint()?this.hintId:null);showClear=c(()=>this.clearable()&&this.hasSelection()&&!this.isDisabled()&&!this.readonly());constructor(){v(()=>{let e=this.open(),t=this.templateRef(),n=this.trigger()?.anchorElement()??null;e&&t&&n&&!this.overlayRef?this.openOverlay(t,n):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),d(p).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){this.value.set(normalizeDatepickerValue(e,this.mode()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.closeOverlay(`trigger`):this.open.set(!0))}onOpenRequested(){this.open()||this.open.set(!0)}onValueSelected(e){this.commit(e),(this.mode()===`single`||typeof e==`object`&&e&&e.end)&&this.closeOnSelect()&&(this.closeOverlay(`select`),this.trigger()?.focusTrigger())}clearInternal(){this.isDisabled()||this.readonly()||(this.value.set(null),this.onChange(null),this.onTouched(),this.changed.emit(null),this.cleared.emit(),this.closeOverlay(`clear`),this.trigger()?.focusTrigger())}onDone(){this.closeOverlay(`done`),this.trigger()?.focusTrigger()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}commit(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:`bottom-start`,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!0,focusOnOpen:!0,restoreFocus:!0,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}static ctorParameters=()=>[];static propDecorators={trigger:[{type:y,args:[K,{isSignal:!0}]}],templateRef:[{type:y,args:[`overlayTemplate`,{isSignal:!0}]}],value:[{type:s,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:h,args:[`valueChange`]}],open:[{type:s,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:h,args:[`openChange`]}],mode:[{type:s,args:[{isSignal:!0,alias:`mode`,required:!1}]}],label:[{type:s,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:s,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:s,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:s,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:s,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:s,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:s,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:s,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:s,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:s,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:s,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:s,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:s,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],min:[{type:s,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:s,args:[{isSignal:!0,alias:`max`,required:!1}]}],firstDayOfWeek:[{type:s,args:[{isSignal:!0,alias:`firstDayOfWeek`,required:!1}]}],locale:[{type:s,args:[{isSignal:!0,alias:`locale`,required:!1}]}],closeOnSelect:[{type:s,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],dialogLabel:[{type:s,args:[{isSignal:!0,alias:`dialogLabel`,required:!1}]}],clearLabel:[{type:s,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],todayLabel:[{type:s,args:[{isSignal:!0,alias:`todayLabel`,required:!1}]}],doneLabel:[{type:s,args:[{isSignal:!0,alias:`doneLabel`,required:!1}]}],previousYearLabel:[{type:s,args:[{isSignal:!0,alias:`previousYearLabel`,required:!1}]}],previousMonthLabel:[{type:s,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!1}]}],nextMonthLabel:[{type:s,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!1}]}],nextYearLabel:[{type:s,args:[{isSignal:!0,alias:`nextYearLabel`,required:!1}]}],changed:[{type:h,args:[`changed`]}],cleared:[{type:h,args:[`cleared`]}],opened:[{type:h,args:[`opened`]}],closed:[{type:h,args:[`closed`]}],focused:[{type:h,args:[`focused`]}],blurred:[{type:h,args:[`blurred`]}]}},J=r([m({selector:`ds-datepicker`,imports:[U,K],providers:[{provide:D,useExisting:n(()=>J),multi:!0}],template:M,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[N]}),_(`design:paramtypes`,[])],J)})))()}export{init_datepicker$1 as n,J as t};