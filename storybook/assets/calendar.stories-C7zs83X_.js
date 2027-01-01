import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{F as t,Ft as n,G as ee,I as r,In as i,M as a,Mt as o,N as s,Q as c,Rt as l,X as u,jn as d,q as f,z as p}from"./angular-platform-DAXuvqrY.js";import{n as m,t as h}from"./button-lU-jj0SM.js";import{n as g,t as _}from"./icon-button-DVknEHWm.js";import{i as v,n as y}from"./forms-DipA68P9.js";import{n as b,t as x}from"./date-service-NmoxZHVv.js";import{_ as S,a as C,b as w,c as T,d as E,f as D,g as O,h as k,i as A,l as j,m as M,n as N,o as P,p as F,r as I,s as L,t as R,u as z,v as B,x as V,y as H}from"./datepicker-calendar-Jbex2zX8.js";var U;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2NhbGVuZGFyL2NhbGVuZGFyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2NhbGVuZGFyL2NhbGVuZGFyLmh0bWw=e((()=>{U=`<div
    class="ds-calendar"
    role="group"
    [attr.aria-label]="ariaLabel()"
    [attr.aria-invalid]="invalid() ? 'true' : null"
    [attr.aria-required]="required() ? 'true' : null"
    [attr.data-disabled]="isDisabled() ? 'true' : null"
>
    <div class="ds-calendar__header">
        <div class="ds-calendar__nav">
            <ds-icon-button
                icon="chevrons-left"
                [label]="previousYearLabel()"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="onNavigate(-12)"
            />
            <ds-icon-button
                icon="chevron-left"
                [label]="previousMonthLabel()"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="onNavigate(-1)"
            />
        </div>
        <span class="ds-calendar__month" aria-live="polite">
            {{ monthLabel() }}
        </span>
        <div class="ds-calendar__nav">
            <ds-icon-button
                icon="chevron-right"
                [label]="nextMonthLabel()"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="onNavigate(1)"
            />
            <ds-icon-button
                icon="chevrons-right"
                [label]="nextYearLabel()"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="onNavigate(12)"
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
        (daySelected)="onDayClick($event)"
        (dayFocused)="onDayFocus($event)"
        (dayHovered)="onDayHover($event)"
        (dayNavigated)="onDayNavigate($event)"
    />

    <div class="ds-calendar__footer">
        <div class="ds-calendar__actions">
            <ds-button
                variant="ghost"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="selectToday()"
            >
                {{ todayLabel() }}
            </ds-button>
            @if (clearable() && hasSelection()) {
            <ds-button
                variant="ghost"
                [size]="size()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="onClear()"
            >
                {{ clearLabel() }}
            </ds-button>
            }
        </div>
        <span class="ds-calendar__selection">{{ selectionText() }}</span>
    </div>
</div>
`})))()}var W;function init_calendar(){return(init_calendar=e((()=>{W=`:host{font-family:var(--ds-font-family);display:block}.ds-calendar{box-sizing:border-box;gap:var(--ds-space-3);width:100%;padding:var(--ds-space-4);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);flex-direction:column;display:flex}.ds-calendar[data-disabled=true]{background:var(--ds-color-surface-sunken);opacity:.65}.ds-calendar__header{justify-content:space-between;align-items:center;gap:var(--ds-space-2);display:flex}.ds-calendar__nav{align-items:center;gap:var(--ds-space-1);display:inline-flex}.ds-calendar__month{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-semibold);text-align:center;white-space:nowrap;flex:1}.ds-calendar__footer{justify-content:space-between;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-2);border-top:1px solid var(--ds-color-border);flex-wrap:wrap;display:flex}.ds-calendar__actions{align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;display:inline-flex}.ds-calendar__selection{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}`})))()}var G;function init_calendar$1(){return(init_calendar$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vcGlja2Vycy9zcmMvbGliL2NhbGVuZGFyL2NhbGVuZGFyLmh0bWw(),init_calendar(),a(),v(),b(),m(),g(),N(),j(),G=class DsCalendar{host=n(f);formDisabled=l(!1);onChange=()=>void 0;onTouched=()=>void 0;value=t(null);mode=s(`single`);min=s(void 0);max=s(void 0);firstDayOfWeek=s(0);locale=s(void 0);disabled=s(!1);readonly=s(!1);required=s(!1);invalid=s(!1);clearable=s(!0);size=s(void 0);ariaLabel=s(`Calendar`);todayLabel=s(`Today`);clearLabel=s(`Clear date`);previousYearLabel=s(`Previous year`);previousMonthLabel=s(`Previous month`);nextMonthLabel=s(`Next month`);nextYearLabel=s(`Next year`);changed=r();cleared=r();isDisabled=p(()=>this.disabled()||this.formDisabled());minIso=p(()=>k(this.min())??null);maxIso=p(()=>k(this.max())??null);weekStartsOn=p(()=>S(this.firstDayOfWeek()));singleValue=p(()=>V(this.mode(),this.value()));rangeValue=p(()=>H(this.mode(),this.value()));hasSelection=p(()=>T(this.mode(),this.singleValue(),this.rangeValue()));initialCandidate=p(()=>w(this.mode(),this.singleValue(),this.rangeValue())??x.todayISO());viewOverride=l(null);focusOverride=l(null);viewMonth=p(()=>this.viewOverride()??D(this.initialCandidate())??z());focusedIso=p(()=>this.focusOverride()??this.initialCandidate());hoveredIso=l(null);rovingIso=this.focusedIso;monthLabel=p(()=>C(this.viewMonth().year,this.viewMonth().month,this.locale()));weekdays=p(()=>x.weekdayLabels({locale:this.locale(),weekStartsOn:this.weekStartsOn()}));weeks=p(()=>L(I(this.viewMonth().year,this.viewMonth().month,this.weekStartsOn())));previewRange=p(()=>B(this.mode(),this.rangeValue(),this.hoveredIso()));selectionText=p(()=>{if(this.mode()===`range`)return P(this.rangeValue(),this.locale())||`No date range selected`;let e=this.singleValue();return e?A(e,this.locale()):`No date selected`});writeValue(e){this.value.set(O(e,this.mode()))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onNavigate(e){if(this.isDisabled()||this.readonly())return;let t=F(this.viewMonth(),e,this.rovingIso());t&&(this.viewOverride.set(t.view),this.focusOverride.set(t.focusedIso))}onDayFocus(e){this.focusOverride.set(e)}onDayHover(e){if(this.mode()!==`range`)return;let t=this.rangeValue();t.start&&!t.end&&this.hoveredIso.set(e)}onDayClick(e){if(!(this.isDisabled()||this.readonly()||this.isDayDisabled(e.iso))){if(!e.inMonth){let t=D(e.iso);t&&this.viewOverride.set(t)}this.focusOverride.set(e.iso),this.selectIso(e.iso)}}onDayNavigate(e){this.focusOverride.set(e);let t=D(e);if(t){let e=this.viewMonth();(e.year!==t.year||e.month!==t.month)&&this.viewOverride.set(t)}window.setTimeout(()=>{this.host.nativeElement.querySelector(`[data-date="${e}"]`)?.focus()},0)}selectToday(){if(this.isDisabled()||this.readonly())return;let e=x.todayISO();if(this.isDayDisabled(e))return;let t=D(e);t&&this.viewOverride.set(t),this.focusOverride.set(e),this.selectIso(e)}onClear(){this.isDisabled()||this.readonly()||(this.commit(null),this.cleared.emit())}isDayDisabled(e){return E(e,this.minIso(),this.maxIso())}selectIso(e){if(this.mode()===`single`){this.commit(e);return}let t=M(this.rangeValue(),e);this.commit(t),this.hoveredIso.set(null)}commit(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:c,args:[`valueChange`]}],mode:[{type:u,args:[{isSignal:!0,alias:`mode`,required:!1}]}],min:[{type:u,args:[{isSignal:!0,alias:`min`,required:!1}]}],max:[{type:u,args:[{isSignal:!0,alias:`max`,required:!1}]}],firstDayOfWeek:[{type:u,args:[{isSignal:!0,alias:`firstDayOfWeek`,required:!1}]}],locale:[{type:u,args:[{isSignal:!0,alias:`locale`,required:!1}]}],disabled:[{type:u,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:u,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:u,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:u,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:u,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],size:[{type:u,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:u,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],todayLabel:[{type:u,args:[{isSignal:!0,alias:`todayLabel`,required:!1}]}],clearLabel:[{type:u,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],previousYearLabel:[{type:u,args:[{isSignal:!0,alias:`previousYearLabel`,required:!1}]}],previousMonthLabel:[{type:u,args:[{isSignal:!0,alias:`previousMonthLabel`,required:!1}]}],nextMonthLabel:[{type:u,args:[{isSignal:!0,alias:`nextMonthLabel`,required:!1}]}],nextYearLabel:[{type:u,args:[{isSignal:!0,alias:`nextYearLabel`,required:!1}]}],changed:[{type:c,args:[`changed`]}],cleared:[{type:c,args:[`cleared`]}]}},G=d([ee({selector:`ds-calendar`,imports:[h,R,_],providers:[{provide:y,useExisting:o(()=>G),multi:!0}],template:U,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[W]})],G)})))()}var K,q,J,Y,X,Z,Q,$;function init_calendar_stories(){return(init_calendar_stories=e((()=>{init_calendar$1(),K={title:`Pickers/Calendar`,parameters:{docs:{description:{component:"`ds-calendar` from `@design-system/pickers` is an inline calendar for single date and date range selection with keyboard navigation, min and max constraints, and Angular forms support.\n\n### When to use\n\n- Use when the calendar should remain visible inline in a page or panel rather than opening from a form field.\n\n### When not to use\n\n- Use `ds-datepicker` for a compact form field that opens the calendar dialog, and `ds-timepicker` for time selection.\n\n### How to use\n\n- Set two-way `value`, `mode`, `min`, `max`, `firstDayOfWeek`, `locale`, `clearable`, and form state inputs; listen to `changed` and `cleared`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/pickers/docs/design-system-components-pickers.md"}}},args:{mode:`single`,value:`2025-03-15`,min:``,max:``,clearable:!0,disabled:!1,readonly:!1},argTypes:{mode:{control:`inline-radio`,options:[`single`,`range`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},value:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[G]},template:`
            <ds-calendar
                [mode]="mode"
                [(value)]="value"
                [min]="min || undefined"
                [max]="max || undefined"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [size]="size"
            />
        `})},q={},J={args:{mode:`range`,value:{start:`2025-03-10`,end:`2025-03-18`}}},Y={args:{min:`2025-03-05`,max:`2025-03-25`}},X={args:{disabled:!0}},Z={args:{readonly:!0}},Q={args:{size:`sm`}},$=[`Single`,`Range`,`Bounded`,`Disabled`,`Readonly`,`Compact`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    mode: "range",
    value: {
      start: "2025-03-10",
      end: "2025-03-18"
    }
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    min: "2025-03-05",
    max: "2025-03-25"
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_calendar_stories();export{Y as Bounded,Q as Compact,X as Disabled,J as Range,Z as Readonly,q as Single,$ as __namedExportsOrder,K as default};