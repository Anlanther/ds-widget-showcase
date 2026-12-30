import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,L as o,M as s,Mt as ee,N as c,Pn as l,Q as u,Rt as d,X as f,jn as p,jt as te,kn as m,q as h,wt as ne,z as g}from"./angular-platform-BXBICozA.js";import{n as re,t as ie}from"./icon-CqtTqNL5.js";import{n as _,t as v}from"./button-BrZs3S0a.js";import{n as ae,t as y}from"./icon-button-4glDuwj3.js";import{i as b,n as x}from"./forms-DAuxG5vR.js";import{n as S,t as oe}from"./overlay.service-CzkPoN8j.js";import{n as se,t as C}from"./date-service-NmoxZHVv.js";import{_ as ce,a as le,b as ue,c as w,d as de,f as T,g as E,h as D,i as O,l as k,m as A,n as j,o as M,p as N,r as P,s as F,t as I,u as L,v as R,x as z,y as B}from"./datepicker-calendar-DwLrg0cS.js";var V;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s=e((()=>{V=`<ds-datepicker-trigger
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
`})))()}var H;function init_datepicker(){return(init_datepicker=e((()=>{H=`:host{width:100%;max-width:min(var(--ds-size-base) * 14, 100%);font-family:var(--ds-font-family);display:block}`})))()}var U;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLWNvbnRlbnQvZGF0ZXBpY2tlci1jb250ZW50Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLWNvbnRlbnQvZGF0ZXBpY2tlci1jb250ZW50Lmh0bWw=e((()=>{U=`<ds-datepicker-panel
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
`})))()}var W;function init_datepicker_content(){return(init_datepicker_content=e((()=>{W=`:host{display:block}`})))()}var G;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXBhbmVsL2RhdGVwaWNrZXItcGFuZWwuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXBhbmVsL2RhdGVwaWNrZXItcGFuZWwuaHRtbA=e((()=>{G=`<div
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
`})))()}var K;function init_datepicker_panel(){return(init_datepicker_panel=e((()=>{K=`:host{display:block}.ds-datepicker__panel{box-sizing:border-box;gap:var(--ds-space-3);min-width:min(var(--ds-size-base) * 13, 100vw - var(--ds-space-5) * 2);max-width:min(var(--ds-size-base) * 14, 100vw - var(--ds-space-5) * 2);max-height:calc(100vh - var(--ds-space-5) * 2);flex-direction:column;display:flex}@supports (height:100dvh){.ds-datepicker__panel{max-height:calc(100dvh - var(--ds-space-5) * 2)}}.ds-datepicker__panel{padding:var(--ds-space-4);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-datepicker-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow-y:auto}@keyframes ds-datepicker-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-datepicker__panel{animation:none}}.ds-datepicker__header{justify-content:space-between;align-items:center;gap:var(--ds-space-2);display:flex}.ds-datepicker__nav{align-items:center;gap:var(--ds-space-1);display:inline-flex}.ds-datepicker__month-label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);text-align:center;white-space:nowrap;flex:1}.ds-datepicker__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-2);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}`})))()}var q;function init_datepicker_panel$1(){return(init_datepicker_panel$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXBhbmVsL2RhdGVwaWNrZXItcGFuZWwuaHRtbA(),init_datepicker_panel(),s(),_(),ae(),j(),q=class DsDatepickerPanel{panelId=c.required();dialogLabel=c.required();monthLabel=c.required();previousYearLabel=c.required();previousMonthLabel=c.required();nextMonthLabel=c.required();nextYearLabel=c.required();weeks=c.required();weekdays=c.required();mode=c.required();singleValue=c.required();rangeValue=c.required();previewRange=c(null);rovingIso=c.required();minIso=c(null);maxIso=c(null);weekStartsOn=c.required();locale=c(void 0);disabled=c(!1);readonly=c(!1);clearable=c(!1);hasSelection=c(!1);todayLabel=c.required();clearLabel=c.required();doneLabel=c.required();navigate=a();daySelected=a();dayFocused=a();dayHovered=a();dayNavigated=a();todaySelected=a();clearRequested=a();doneRequested=a();actionsDisabled=g(()=>this.disabled()||this.readonly());showClear=g(()=>this.clearable()&&this.hasSelection());move(e){this.navigate.emit(e)}onDaySelected(e){this.daySelected.emit(e)}onDayFocused(e){this.dayFocused.emit(e)}onDayHovered(e){this.dayHovered.emit(e)}onDayNavigated(e){this.dayNavigated.emit(e)}selectToday(){this.todaySelected.emit()}clear(){this.clearRequested.emit()}done(){this.doneRequested.emit()}static propDecorators={panelId:[{type:f,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],dialogLabel:[{type:f,args:[{isSignal:!0,alias:`dialogLabel`,required:!0}]}],monthLabel:[{type:f,args:[{isSignal:!0,alias:`monthLabel`,required:!0}]}],previousYearLabel:[{type:f,args:[{isSignal:!0,alias:`previousYearLabel`,required:!0}]}],previousMonthLabel:[{type:f,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!0}]}],nextMonthLabel:[{type:f,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!0}]}],nextYearLabel:[{type:f,args:[{isSignal:!0,alias:`nextYearLabel`,required:!0}]}],weeks:[{type:f,args:[{isSignal:!0,alias:`weeks`,required:!0}]}],weekdays:[{type:f,args:[{isSignal:!0,alias:`weekdays`,required:!0}]}],mode:[{type:f,args:[{isSignal:!0,alias:`mode`,required:!0}]}],singleValue:[{type:f,args:[{isSignal:!0,alias:`singleValue`,required:!0}]}],rangeValue:[{type:f,args:[{isSignal:!0,alias:`rangeValue`,required:!0}]}],previewRange:[{type:f,args:[{isSignal:!0,alias:`previewRange`,required:!1}]}],rovingIso:[{type:f,args:[{isSignal:!0,alias:`rovingIso`,required:!0}]}],minIso:[{type:f,args:[{isSignal:!0,alias:`minIso`,required:!1}]}],maxIso:[{type:f,args:[{isSignal:!0,alias:`maxIso`,required:!1}]}],weekStartsOn:[{type:f,args:[{isSignal:!0,alias:`weekStartsOn`,required:!0}]}],locale:[{type:f,args:[{isSignal:!0,alias:`locale`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],clearable:[{type:f,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],hasSelection:[{type:f,args:[{isSignal:!0,alias:`hasSelection`,required:!1}]}],todayLabel:[{type:f,args:[{isSignal:!0,alias:`todayLabel`,required:!0}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],doneLabel:[{type:f,args:[{isSignal:!0,alias:`doneLabel`,required:!0}]}],navigate:[{type:u,args:[`navigate`]}],daySelected:[{type:u,args:[`daySelected`]}],dayFocused:[{type:u,args:[`dayFocused`]}],dayHovered:[{type:u,args:[`dayHovered`]}],dayNavigated:[{type:u,args:[`dayNavigated`]}],todaySelected:[{type:u,args:[`todaySelected`]}],clearRequested:[{type:u,args:[`clearRequested`]}],doneRequested:[{type:u,args:[`doneRequested`]}]}},q=m([i({selector:`ds-datepicker-panel`,imports:[v,I,y],template:G,styles:[K]})],q)})))()}var J;function init_datepicker_content$1(){return(init_datepicker_content$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLWNvbnRlbnQvZGF0ZXBpY2tlci1jb250ZW50Lmh0bWw(),init_datepicker_content(),s(),se(),init_datepicker_panel$1(),k(),J=class DsDatepickerContent{host=r(h);panelId=c.required();dialogLabel=c.required();previousYearLabel=c.required();previousMonthLabel=c.required();nextMonthLabel=c.required();nextYearLabel=c.required();todayLabel=c.required();clearLabel=c.required();doneLabel=c.required();mode=c.required();value=c.required();minIso=c(null);maxIso=c(null);weekStartsOn=c.required();locale=c(void 0);disabled=c(!1);readonly=c(!1);clearable=c(!1);selected=a();cleared=a();doneRequested=a();singleValue=g(()=>z(this.mode(),this.value()));rangeValue=g(()=>B(this.mode(),this.value()));hasSelection=g(()=>w(this.mode(),this.singleValue(),this.rangeValue()));initialCandidate=g(()=>ue(this.mode(),this.singleValue(),this.rangeValue())??C.todayISO());viewOverride=d(null);focusOverride=d(null);viewMonth=g(()=>this.viewOverride()??T(this.initialCandidate())??L());focusedIso=g(()=>this.focusOverride()??this.initialCandidate());hoveredIso=d(null);rovingIso=this.focusedIso;monthLabel=g(()=>le(this.viewMonth().year,this.viewMonth().month,this.locale()));weekdays=g(()=>C.weekdayLabels({locale:this.locale(),weekStartsOn:this.weekStartsOn()}));weeks=g(()=>F(P(this.viewMonth().year,this.viewMonth().month,this.weekStartsOn())));previewRange=g(()=>R(this.mode(),this.rangeValue(),this.hoveredIso()));onNavigate(e){let t=N(this.viewMonth(),e,this.rovingIso());t&&(this.viewOverride.set(t.view),this.focusOverride.set(t.focusedIso))}onDayFocus(e){this.focusOverride.set(e)}onDayHover(e){if(this.mode()!==`range`)return;let t=this.rangeValue();t.start&&!t.end&&this.hoveredIso.set(e)}onDayClick(e){if(!(this.disabled()||this.readonly()||this.isDayDisabled(e.iso))){if(!e.inMonth){let t=T(e.iso);t&&this.viewOverride.set(t)}this.focusOverride.set(e.iso),this.selectIso(e.iso)}}onDayNavigate(e){this.focusOverride.set(e);let t=T(e);if(t){let e=this.viewMonth();(e.year!==t.year||e.month!==t.month)&&this.viewOverride.set(t)}window.setTimeout(()=>{this.host.nativeElement.querySelector(`[data-date="${e}"]`)?.focus()},0)}selectToday(){if(this.disabled()||this.readonly())return;let e=C.todayISO();if(this.isDayDisabled(e))return;let t=T(e);t&&this.viewOverride.set(t),this.focusOverride.set(e),this.selectIso(e)}onClear(){this.disabled()||this.readonly()||this.cleared.emit()}onDone(){this.doneRequested.emit()}isDayDisabled(e){return de(e,this.minIso(),this.maxIso())}selectIso(e){if(this.mode()===`single`){this.selected.emit(e);return}let t=A(this.rangeValue(),e);this.selected.emit(t),this.hoveredIso.set(null)}static propDecorators={panelId:[{type:f,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],dialogLabel:[{type:f,args:[{isSignal:!0,alias:`dialogLabel`,required:!0}]}],previousYearLabel:[{type:f,args:[{isSignal:!0,alias:`previousYearLabel`,required:!0}]}],previousMonthLabel:[{type:f,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!0}]}],nextMonthLabel:[{type:f,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!0}]}],nextYearLabel:[{type:f,args:[{isSignal:!0,alias:`nextYearLabel`,required:!0}]}],todayLabel:[{type:f,args:[{isSignal:!0,alias:`todayLabel`,required:!0}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],doneLabel:[{type:f,args:[{isSignal:!0,alias:`doneLabel`,required:!0}]}],mode:[{type:f,args:[{isSignal:!0,alias:`mode`,required:!0}]}],value:[{type:f,args:[{isSignal:!0,alias:`value`,required:!0}]}],minIso:[{type:f,args:[{isSignal:!0,alias:`minIso`,required:!1}]}],maxIso:[{type:f,args:[{isSignal:!0,alias:`maxIso`,required:!1}]}],weekStartsOn:[{type:f,args:[{isSignal:!0,alias:`weekStartsOn`,required:!0}]}],locale:[{type:f,args:[{isSignal:!0,alias:`locale`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],clearable:[{type:f,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],selected:[{type:u,args:[`selected`]}],cleared:[{type:u,args:[`cleared`]}],doneRequested:[{type:u,args:[`doneRequested`]}]}},J=m([i({selector:`ds-datepicker-content`,imports:[q],template:U,styles:[W]})],J)})))()}var Y;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXRyaWdnZXIvZGF0ZXBpY2tlci10cmlnZ2VyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXRyaWdnZXIvZGF0ZXBpY2tlci10cmlnZ2VyLmh0bWw=e((()=>{Y=`<div class="ds-datepicker" [class.ds-datepicker--invalid]="invalid()">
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
`})))()}var X;function init_datepicker_trigger(){return(init_datepicker_trigger=e((()=>{X=`:host{display:block}.ds-datepicker{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-datepicker__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-datepicker__required{color:var(--ds-color-danger)}.ds-datepicker__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-datepicker__control{min-height:var(--ds-touch-target-min)}}.ds-datepicker__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-datepicker__control:focus-within,.ds-datepicker__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-datepicker--invalid .ds-datepicker__control{border-color:var(--ds-color-danger)}.ds-datepicker--invalid .ds-datepicker__control:focus-within,.ds-datepicker--invalid .ds-datepicker__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-datepicker__control--disabled{opacity:.55}.ds-datepicker__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-datepicker__trigger{min-height:var(--ds-touch-target-min)}}.ds-datepicker__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-datepicker__trigger:focus{outline:none}.ds-datepicker__trigger:disabled{cursor:not-allowed}.ds-datepicker__icon,.ds-datepicker__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-datepicker__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-datepicker__value--placeholder{color:var(--ds-color-text-subtle)}.ds-datepicker__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-datepicker__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-datepicker__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-datepicker__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-datepicker__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-datepicker__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-datepicker__message--error{color:var(--ds-color-danger)}`})))()}var Z;function init_datepicker_trigger$1(){return(init_datepicker_trigger$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvY29tcG9uZW50cy9kYXRlcGlja2VyLXRyaWdnZXIvZGF0ZXBpY2tlci10cmlnZ2VyLmh0bWw(),init_datepicker_trigger(),s(),re(),Z=class DsDatepickerTrigger{controlRef=o(`controlEl`);triggerRef=o(`triggerEl`);triggerId=c.required();labelId=c.required();panelId=c.required();hintId=c.required();errorId=c.required();label=c(void 0);hint=c(void 0);error=c(void 0);name=c(void 0);ariaLabel=c(void 0);displayText=c.required();hasSelection=c.required();describedBy=c(null);open=c.required();disabled=c.required();readonly=c.required();required=c.required();invalid=c.required();showClear=c.required();clearLabel=c.required();toggled=a();openRequested=a();cleared=a();focused=a();blurred=a();anchorElement=g(()=>this.controlRef()?.nativeElement??null);focusTrigger(){this.triggerRef()?.nativeElement.focus()}onTriggerClick(){this.toggled.emit()}onTriggerKeydown(e){this.disabled()||e.key===`ArrowDown`&&(e.preventDefault(),this.openRequested.emit())}onClearClick(e){e.stopPropagation(),this.cleared.emit()}onFocus(e){this.focused.emit(e)}onBlur(e){this.blurred.emit(e)}static propDecorators={controlRef:[{type:t,args:[`controlEl`,{isSignal:!0}]}],triggerRef:[{type:t,args:[`triggerEl`,{isSignal:!0}]}],triggerId:[{type:f,args:[{isSignal:!0,alias:`triggerId`,required:!0}]}],labelId:[{type:f,args:[{isSignal:!0,alias:`labelId`,required:!0}]}],panelId:[{type:f,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],hintId:[{type:f,args:[{isSignal:!0,alias:`hintId`,required:!0}]}],errorId:[{type:f,args:[{isSignal:!0,alias:`errorId`,required:!0}]}],label:[{type:f,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:f,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:f,args:[{isSignal:!0,alias:`error`,required:!1}]}],name:[{type:f,args:[{isSignal:!0,alias:`name`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],displayText:[{type:f,args:[{isSignal:!0,alias:`displayText`,required:!0}]}],hasSelection:[{type:f,args:[{isSignal:!0,alias:`hasSelection`,required:!0}]}],describedBy:[{type:f,args:[{isSignal:!0,alias:`describedBy`,required:!1}]}],open:[{type:f,args:[{isSignal:!0,alias:`open`,required:!0}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!0}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!0}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!0}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!0}]}],showClear:[{type:f,args:[{isSignal:!0,alias:`showClear`,required:!0}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!0}]}],toggled:[{type:u,args:[`toggled`]}],openRequested:[{type:u,args:[`openRequested`]}],cleared:[{type:u,args:[`cleared`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},Z=m([i({selector:`ds-datepicker-trigger`,imports:[ie],template:Y,styles:[X]})],Z)})))()}var Q,$;function init_datepicker$1(){return(init_datepicker$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2RhdGVwaWNrZXIvZGF0ZXBpY2tlci5odG1s(),init_datepicker(),s(),b(),S(),init_datepicker_content$1(),init_datepicker_trigger$1(),k(),Q=0,$=class DsDatepicker{overlayService=r(oe);fallbackId=`ds-datepicker-${++Q}`;trigger=o(Z);templateRef=o(`overlayTemplate`);formDisabled=d(!1);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;value=n(null);open=n(!1);mode=c(`single`);label=c(void 0);hint=c(void 0);error=c(void 0);placeholder=c(void 0);size=c(void 0);disabled=c(!1);readonly=c(!1);required=c(!1);invalid=c(!1);clearable=c(!1);name=c(void 0);id=c(void 0);ariaLabel=c(void 0);min=c(void 0);max=c(void 0);firstDayOfWeek=c(0);locale=c(void 0);closeOnSelect=c(!0);dialogLabel=c(`Choose date`);clearLabel=c(`Clear date`);todayLabel=c(`Today`);doneLabel=c(`Done`);previousYearLabel=c(`Previous year`);previousMonthLabel=c(`Previous month`);nextMonthLabel=c(`Next month`);nextYearLabel=c(`Next year`);changed=a();cleared=a();opened=a();closed=a();focused=a();blurred=a();inputId=g(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=g(()=>this.disabled()||this.formDisabled());isInvalid=g(()=>!!this.error()||this.invalid());minIso=g(()=>D(this.min())??null);maxIso=g(()=>D(this.max())??null);weekStartsOn=g(()=>ce(this.firstDayOfWeek()));singleValue=g(()=>z(this.mode(),this.value()));rangeValue=g(()=>B(this.mode(),this.value()));hasSelection=g(()=>w(this.mode(),this.singleValue(),this.rangeValue()));placeholderText=g(()=>this.placeholder()??(this.mode()===`range`?`Select date range`:`Select date`));displayText=g(()=>{if(this.mode()===`range`)return M(this.rangeValue(),this.locale())||this.placeholderText();let e=this.singleValue();return e?O(e,this.locale()):this.placeholderText()});describedBy=g(()=>this.error()?this.errorId:this.hint()?this.hintId:null);showClear=g(()=>this.clearable()&&this.hasSelection()&&!this.isDisabled()&&!this.readonly());constructor(){te(()=>{let e=this.open(),t=this.templateRef(),n=this.trigger()?.anchorElement()??null;e&&t&&n&&!this.overlayRef?this.openOverlay(t,n):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),r(ne).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){this.value.set(E(e,this.mode()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.closeOverlay(`trigger`):this.open.set(!0))}onOpenRequested(){this.open()||this.open.set(!0)}onValueSelected(e){this.commit(e),(this.mode()===`single`||typeof e==`object`&&e&&e.end)&&this.closeOnSelect()&&(this.closeOverlay(`select`),this.trigger()?.focusTrigger())}clearInternal(){this.isDisabled()||this.readonly()||(this.value.set(null),this.onChange(null),this.onTouched(),this.changed.emit(null),this.cleared.emit(),this.closeOverlay(`clear`),this.trigger()?.focusTrigger())}onDone(){this.closeOverlay(`done`),this.trigger()?.focusTrigger()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}commit(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:`bottom-start`,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!0,focusOnOpen:!0,restoreFocus:!0,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}static ctorParameters=()=>[];static propDecorators={trigger:[{type:t,args:[Z,{isSignal:!0}]}],templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],value:[{type:f,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:u,args:[`valueChange`]}],open:[{type:f,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:u,args:[`openChange`]}],mode:[{type:f,args:[{isSignal:!0,alias:`mode`,required:!1}]}],label:[{type:f,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:f,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:f,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:f,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:f,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:f,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:f,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],min:[{type:f,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:f,args:[{isSignal:!0,alias:`max`,required:!1}]}],firstDayOfWeek:[{type:f,args:[{isSignal:!0,alias:`firstDayOfWeek`,required:!1}]}],locale:[{type:f,args:[{isSignal:!0,alias:`locale`,required:!1}]}],closeOnSelect:[{type:f,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],dialogLabel:[{type:f,args:[{isSignal:!0,alias:`dialogLabel`,required:!1}]}],clearLabel:[{type:f,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],todayLabel:[{type:f,args:[{isSignal:!0,alias:`todayLabel`,required:!1}]}],doneLabel:[{type:f,args:[{isSignal:!0,alias:`doneLabel`,required:!1}]}],previousYearLabel:[{type:f,args:[{isSignal:!0,alias:`previousYearLabel`,required:!1}]}],previousMonthLabel:[{type:f,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!1}]}],nextMonthLabel:[{type:f,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!1}]}],nextYearLabel:[{type:f,args:[{isSignal:!0,alias:`nextYearLabel`,required:!1}]}],changed:[{type:u,args:[`changed`]}],cleared:[{type:u,args:[`cleared`]}],opened:[{type:u,args:[`opened`]}],closed:[{type:u,args:[`closed`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},$=m([i({selector:`ds-datepicker`,imports:[J,Z],providers:[{provide:x,useExisting:ee(()=>$),multi:!0}],template:V,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[H]}),p(`design:paramtypes`,[])],$)})))()}export{init_datepicker$1 as n,$ as t};